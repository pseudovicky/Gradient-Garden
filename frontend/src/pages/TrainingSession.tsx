import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { apiService } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';
import { TrainingSession as TrainingSessionType, TrainingUpdate } from '../types';
import ScatterPlot from '../components/visualizations/ScatterPlot';
import LossCurve from '../components/visualizations/LossCurve';
import GradientFlow from '../components/visualizations/GradientFlow';

const TrainingSession: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<TrainingSessionType | null>(null);
  const [lossHistory, setLossHistory] = useState<Array<{ epoch: number; loss: number }>>([]);
  const [currentMetrics, setCurrentMetrics] = useState<Record<string, number>>({});
  const [currentWeights, setCurrentWeights] = useState<any>(null);
  const [currentGradients, setCurrentGradients] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Load initial session data
  useEffect(() => {
    if (sessionId) {
      loadSession();
    }
  }, [sessionId]);

  const loadSession = async () => {
    try {
      const data = await apiService.getSession(Number(sessionId));
      setSession(data);
      
      // Load existing steps
      const steps = await apiService.getSessionSteps(Number(sessionId));
      if (steps.length > 0) {
        const history = steps.map((step: any) => ({
          epoch: step.epoch,
          loss: step.loss,
        }));
        setLossHistory(history);
        
        const latestStep = steps[steps.length - 1];
        setCurrentMetrics(latestStep.metrics);
        setCurrentWeights(latestStep.weights);
        setCurrentGradients(latestStep.gradients);
      }
    } catch (error) {
      console.error('Failed to load session:', error);
    } finally {
      setLoading(false);
    }
  };

  // WebSocket connection for real-time updates
  const { isConnected } = useWebSocket(sessionId ? Number(sessionId) : null, {
    onMessage: (data: any) => {
      if (data.type === 'epoch_complete') {
        handleEpochUpdate(data.data);
      } else if (data.type === 'training_complete') {
        handleTrainingComplete(data.data);
      }
    },
  });

  const handleEpochUpdate = (update: TrainingUpdate) => {
    // Update loss history
    if (update.epoch !== undefined && update.loss !== undefined) {
      setLossHistory((prev) => [...prev, { epoch: update.epoch!, loss: update.loss! }]);
    }

    // Update current metrics
    if (update.metrics) {
      setCurrentMetrics(update.metrics);
    }

    // Update weights and gradients
    if (update.weights) {
      setCurrentWeights(update.weights);
    }
    if (update.gradients) {
      setCurrentGradients(update.gradients);
    }

    // Update session progress
    if (session && update.epoch !== undefined) {
      setSession({
        ...session,
        current_epoch: update.epoch + 1,
      });
    }
  };

  const handleTrainingComplete = (data: any) => {
    if (session) {
      setSession({
        ...session,
        status: 'completed',
        final_metrics: data.final_metrics,
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white text-xl">Loading session...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white text-xl">Session not found</div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-gray-500',
      training: 'bg-blue-500 animate-pulse',
      completed: 'bg-green-500',
      failed: 'bg-red-500',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${colors[status]}`}>
        {status.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold text-white">
            {session.model_type.replace('_', ' ').toUpperCase()}
          </h1>
          {getStatusBadge(session.status)}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard label="Epoch" value={`${session.current_epoch} / ${session.total_epochs}`} />
          <MetricCard
            label="Progress"
            value={`${Math.round((session.current_epoch / session.total_epochs) * 100)}%`}
          />
          <MetricCard
            label="Connection"
            value={isConnected ? '🟢 Connected' : '🔴 Disconnected'}
          />
          <MetricCard
            label="Current Loss"
            value={lossHistory.length > 0 ? lossHistory[lossHistory.length - 1].loss.toFixed(4) : 'N/A'}
          />
        </div>
      </div>

      {/* Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Loss Curve */}
        {lossHistory.length > 0 && (
          <LossCurve lossHistory={lossHistory} width={550} height={300} />
        )}

        {/* Gradient Flow */}
        {currentGradients && Object.keys(currentGradients).length > 0 && (
          <GradientFlow
            gradients={Object.entries(currentGradients).map(([name, values]) => ({
              name,
              values: Array.isArray(values) ? values.flat() : [values],
            }))}
            width={550}
            height={300}
          />
        )}
      </div>

      {/* Metrics */}
      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <h2 className="text-xl font-bold text-white mb-4">Current Metrics</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(currentMetrics).map(([key, value]) => (
            <MetricCard key={key} label={key.toUpperCase()} value={value.toFixed(4)} />
          ))}
        </div>
      </div>

      {/* Hyperparameters */}
      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <h2 className="text-xl font-bold text-white mb-4">Configuration</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-gray-400 font-semibold mb-2">Hyperparameters</h3>
            <pre className="bg-gray-900 p-4 rounded text-gray-300 text-sm overflow-auto">
              {JSON.stringify(session.hyperparameters, null, 2)}
            </pre>
          </div>
          <div>
            <h3 className="text-gray-400 font-semibold mb-2">Dataset Config</h3>
            <pre className="bg-gray-900 p-4 rounded text-gray-300 text-sm overflow-auto">
              {JSON.stringify(session.dataset_config, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MetricCardProps {
  label: string;
  value: string | number;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value }) => (
  <div className="bg-gray-700 rounded-lg p-4">
    <p className="text-gray-400 text-sm">{label}</p>
    <p className="text-white text-2xl font-bold mt-1">{value}</p>
  </div>
);

export default TrainingSession;
