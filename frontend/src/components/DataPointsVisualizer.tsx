/**
 * Real-time scatter plot visualization for data points
 */
import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DataPointsVisualizerProps {
  data: { X: number[][]; y: number[] };
  predictions?: number[];
  labels?: number[];
  centroids?: number[][];
}

const DataPointsVisualizer: React.FC<DataPointsVisualizerProps> = ({
  data,
  predictions,
  labels,
  centroids,
}) => {
  if (!data || !data.X || data.X.length === 0) {
    return <div className="text-gray-400">No data to display</div>;
  }

  // Prepare data for 2D visualization
  const chartData = data.X.map((point, idx) => {
    const base = {
      x: point[0],
      y: point.length > 1 ? point[1] : data.y[idx],
      target: data.y[idx],
      predicted: predictions ? predictions[idx] : null,
      cluster: labels ? labels[idx] : null,
    };
    return base;
  });

  // Prepare centroids if available
  const centroidData = centroids
    ? centroids.map((centroid, idx) => ({
        x: centroid[0],
        y: centroid.length > 1 ? centroid[1] : 0,
        cluster: idx,
      }))
    : [];

  // Color palette for clusters
  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#a78bfa', '#fb923c'];

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis type="number" dataKey="x" name="Feature 1" stroke="#9ca3af" />
          <YAxis type="number" dataKey="y" name="Feature 2" stroke="#9ca3af" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '6px',
            }}
            labelStyle={{ color: '#f3f4f6' }}
          />
          <Legend />

          {labels === undefined ? (
            <Scatter
              name="Data Points"
              data={chartData}
              fill="#8884d8"
              shape="circle"
            />
          ) : (
            // Render different colors for different clusters
            Array.from(new Set(labels)).map((cluster) => (
              <Scatter
                key={cluster}
                name={`Cluster ${cluster}`}
                data={chartData.filter((d) => d.cluster === cluster)}
                fill={colors[cluster % colors.length]}
                shape="circle"
              />
            ))
          )}

          {centroidData.length > 0 &&
            centroidData.map((centroid, idx) => (
              <Scatter
                key={`centroid-${idx}`}
                name={`Centroid ${idx}`}
                data={[centroid]}
                fill={colors[idx % colors.length]}
                shape="star"
                size={200}
              />
            ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DataPointsVisualizer;
