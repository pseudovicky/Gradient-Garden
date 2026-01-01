/**
 * Loss curve visualization showing training progress
 */
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface LossCurveProps {
  history: Array<{ epoch: number; loss?: number; inertia?: number }>;
}

const LossCurve: React.FC<LossCurveProps> = ({ history }) => {
  if (!history || history.length === 0) {
    return <div className="text-gray-400">No training history</div>;
  }

  // Determine metric name (loss or inertia)
  const metricName = history[0].loss !== undefined ? 'loss' : 'inertia';
  const metricKey = metricName as 'loss' | 'inertia';

  const chartData = history.map((state, idx) => ({
    epoch: state.epoch !== undefined ? state.epoch : idx,
    [metricName]: state[metricKey],
  }));

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="epoch"
            stroke="#9ca3af"
            label={{ value: 'Epoch', position: 'insideBottom', offset: -10, fill: '#9ca3af' }}
          />
          <YAxis
            stroke="#9ca3af"
            label={{ value: metricName.charAt(0).toUpperCase() + metricName.slice(1), angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '6px',
            }}
            labelStyle={{ color: '#f3f4f6' }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey={metricName}
            stroke="#8884d8"
            strokeWidth={2}
            dot={false}
            name={metricName.charAt(0).toUpperCase() + metricName.slice(1)}
            animationDuration={0}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LossCurve;
