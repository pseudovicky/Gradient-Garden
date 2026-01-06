import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { TrainingSession, ModelConfig } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await apiService.getSessions();
      setSessions(data);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartTraining = async (config: ModelConfig) => {
    try {
      const session = await apiService.startTraining(config);
      navigate(`/train/${session.id}`);
    } catch (error) {
      console.error('Failed to start training:', error);
      alert('Failed to start training. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">
            Visualize machine learning training in real-time
          </p>
        </div>
        <button
          onClick={() => setShowNewSessionModal(true)}
          className="bg-gradient-to-r from-gradient-start to-gradient-end text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
        >
          + New Training Session
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Sessions"
          value={sessions.length}
          icon="📊"
        />
        <StatCard
          title="Active Training"
          value={sessions.filter((s) => s.status === 'training').length}
          icon="⚡"
        />
        <StatCard
          title="Completed"
          value={sessions.filter((s) => s.status === 'completed').length}
          icon="✅"
        />
        <StatCard
          title="Failed"
          value={sessions.filter((s) => s.status === 'failed').length}
          icon="❌"
        />
      </div>

      {/* Recent Sessions */}
      <div className="bg-gray-800 rounded-lg shadow-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Training Sessions</h2>
        
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            No training sessions yet. Start a new one!
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.slice(0, 10).map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onClick={() => navigate(`/train/${session.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* New Session Modal */}
      {showNewSessionModal && (
        <NewSessionModal
          onClose={() => setShowNewSessionModal(false)}
          onSubmit={handleStartTraining}
        />
      )}
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: number;
  icon: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon }) => (
  <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-400 text-sm">{title}</p>
        <p className="text-3xl font-bold text-white mt-1">{value}</p>
      </div>
      <div className="text-4xl">{icon}</div>
    </div>
  </div>
);

interface SessionCardProps {
  session: TrainingSession;
  onClick: () => void;
}

const SessionCard: React.FC<SessionCardProps> = ({ session, onClick }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'training':
        return 'bg-blue-500';
      case 'completed':
        return 'bg-green-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getModelName = (type: string) => {
    const names: Record<string, string> = {
      linear_regression: 'Linear Regression',
      logistic_regression: 'Logistic Regression',
      kmeans: 'K-Means Clustering',
      decision_tree: 'Decision Tree',
    };
    return names[type] || type;
  };

  return (
    <div
      onClick={onClick}
      className="bg-gray-700 rounded-lg p-4 cursor-pointer hover:bg-gray-600 transition-colors"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <span className={`w-3 h-3 rounded-full ${getStatusColor(session.status)}`}></span>
            <h3 className="text-lg font-semibold text-white">
              {getModelName(session.model_type)}
            </h3>
          </div>
          <p className="text-gray-400 text-sm mt-1">
            Created {new Date(session.created_at).toLocaleString()}
          </p>
        </div>
        <div className="text-right">
          <p className="text-gray-400 text-sm">Progress</p>
          <p className="text-white font-semibold">
            {session.current_epoch} / {session.total_epochs}
          </p>
        </div>
      </div>
    </div>
  );
};

interface NewSessionModalProps {
  onClose: () => void;
  onSubmit: (config: ModelConfig) => void;
}

const NewSessionModal: React.FC<NewSessionModalProps> = ({ onClose, onSubmit }) => {
  const [modelType, setModelType] = useState<ModelConfig['model_type']>('linear_regression');
  const [nSamples, setNSamples] = useState(200);
  const [nFeatures, setNFeatures] = useState(2);
  const [learningRate, setLearningRate] = useState(0.01);
  const [nEpochs, setNEpochs] = useState(100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const config: ModelConfig = {
      model_type: modelType,
      hyperparameters: {
        learning_rate: learningRate,
        n_epochs: nEpochs,
      },
      dataset_config: {
        n_samples: nSamples,
        n_features: nFeatures,
        type: modelType === 'kmeans' ? 'clustering' : 
              modelType === 'logistic_regression' ? 'classification' : 'regression',
      },
    };

    onSubmit(config);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold text-white mb-6">New Training Session</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-300 mb-2">Model Type</label>
            <select
              value={modelType}
              onChange={(e) => setModelType(e.target.value as ModelConfig['model_type'])}
              className="w-full bg-gray-700 text-white rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="linear_regression">Linear Regression</option>
              <option value="logistic_regression">Logistic Regression</option>
              <option value="kmeans">K-Means Clustering</option>
              <option value="decision_tree">Decision Tree</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-300 mb-2">Samples: {nSamples}</label>
            <input
              type="range"
              min="50"
              max="500"
              value={nSamples}
              onChange={(e) => setNSamples(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-gray-300 mb-2">Features: {nFeatures}</label>
            <input
              type="range"
              min="2"
              max="10"
              value={nFeatures}
              onChange={(e) => setNFeatures(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-gray-300 mb-2">Learning Rate: {learningRate}</label>
            <input
              type="range"
              min="0.001"
              max="0.1"
              step="0.001"
              value={learningRate}
              onChange={(e) => setLearningRate(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-gray-300 mb-2">Epochs: {nEpochs}</label>
            <input
              type="range"
              min="10"
              max="500"
              value={nEpochs}
              onChange={(e) => setNEpochs(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-gradient-start to-gradient-end text-white px-4 py-2 rounded hover:opacity-90 transition-opacity"
            >
              Start Training
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Dashboard;
