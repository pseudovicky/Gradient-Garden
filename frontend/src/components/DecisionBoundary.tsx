/**
 * Decision boundary visualization for classification models
 */
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart } from 'recharts';

interface DecisionBoundaryProps {
  data: { X: number[][]; y: number[] };
  weights?: number[];
  bias?: number;
}

const DecisionBoundary: React.FC<DecisionBoundaryProps> = ({ data, weights, bias }) => {
  const boundaryData = useMemo(() => {
    if (!weights || weights.length !== 2 || bias === undefined) {
      return null;
    }

    // For 2D: w1*x1 + w2*x2 + b = 0
    // Solve for x2: x2 = -(w1*x1 + b) / w2
    const [w1, w2] = weights;

    if (Math.abs(w2) < 1e-10) {
      return null; // Vertical line, handle separately if needed
    }

    // Get x range from data
    const xValues = data.X.map((point) => point[0]);
    const xMin = Math.min(...xValues) - 1;
    const xMax = Math.max(...xValues) + 1;

    const points = [];
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const x1 = xMin + (i / steps) * (xMax - xMin);
      const x2 = -(w1 * x1 + bias) / w2;
      points.push({ x: x1, y: x2 });
    }

    return points;
  }, [weights, bias, data]);

  // Prepare scatter data
  const scatterData = data.X.map((point, idx) => ({
    x: point[0],
    y: point.length > 1 ? point[1] : data.y[idx],
    class: data.y[idx],
  }));

  const class0 = scatterData.filter((d) => d.class === 0);
  const class1 = scatterData.filter((d) => d.class === 1);

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis type="number" dataKey="x" name="Feature 1" stroke="#9ca3af" />
          <YAxis type="number" dataKey="y" name="Feature 2" stroke="#9ca3af" />
          
          <Scatter name="Class 0" data={class0} fill="#8884d8" />
          <Scatter name="Class 1" data={class1} fill="#82ca9d" />
          
          {boundaryData && (
            <Line
              type="monotone"
              dataKey="y"
              data={boundaryData}
              stroke="#ff7c7c"
              strokeWidth={2}
              dot={false}
              name="Decision Boundary"
            />
          )}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DecisionBoundary;
