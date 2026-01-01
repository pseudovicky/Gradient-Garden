/**
 * Gradient visualization showing parameter updates
 */
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface GradientVisualizerProps {
  gradients?: {
    weights: number[];
    bias: number;
  };
  weights?: number[];
  bias?: number;
}

const GradientVisualizer: React.FC<GradientVisualizerProps> = ({ gradients, weights, bias }) => {
  if (!gradients || !weights) {
    return <div className="text-gray-400">No gradient data</div>;
  }

  const chartData = weights.map((weight, idx) => ({
    param: `w${idx}`,
    value: weight,
    gradient: gradients.weights[idx],
  }));

  // Add bias
  chartData.push({
    param: 'bias',
    value: bias || 0,
    gradient: gradients.bias,
  });

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="param" stroke="#9ca3af" />
          <YAxis stroke="#9ca3af" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '6px',
            }}
            labelStyle={{ color: '#f3f4f6' }}
          />
          <Legend />
          <Bar dataKey="value" fill="#8884d8" name="Parameter Value" />
          <Bar dataKey="gradient" fill="#82ca9d" name="Gradient" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GradientVisualizer;
