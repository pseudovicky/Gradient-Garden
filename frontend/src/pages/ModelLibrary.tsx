import React from 'react';

const models = [
  {
    name: 'Linear Regression',
    description: 'Predicts continuous values using linear relationships between features.',
    key: 'linear_regression',
    icon: '📈',
    visualizations: ['Loss Curve', 'Gradient Descent Path', 'Prediction Line'],
  },
  {
    name: 'Logistic Regression',
    description: 'Binary classification using sigmoid activation and cross-entropy loss.',
    key: 'logistic_regression',
    icon: '🎯',
    visualizations: ['Decision Boundary', 'Loss Curve', 'ROC Curve'],
  },
  {
    name: 'K-Means Clustering',
    description: 'Unsupervised clustering by minimizing within-cluster variance.',
    key: 'kmeans',
    icon: '🎨',
    visualizations: ['Cluster Evolution', 'Centroid Movement', 'Inertia Plot'],
  },
  {
    name: 'Decision Tree',
    description: 'Recursive partitioning for classification and regression tasks.',
    key: 'decision_tree',
    icon: '🌳',
    visualizations: ['Tree Structure', 'Split Decisions', 'Feature Importance'],
  },
];

const ModelLibrary: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Model Library</h1>
        <p className="text-gray-400 mt-1">
          Explore different machine learning algorithms with interactive visualizations
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {models.map((model) => (
          <ModelCard key={model.key} model={model} />
        ))}
      </div>

      {/* Future Additions */}
      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <h2 className="text-xl font-bold text-white mb-4">Coming Soon</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ComingSoonCard name="Neural Networks" icon="🧠" />
          <ComingSoonCard name="Random Forest" icon="🌲" />
          <ComingSoonCard name="SVM" icon="⚡" />
          <ComingSoonCard name="PCA" icon="📊" />
          <ComingSoonCard name="CNN" icon="🖼️" />
          <ComingSoonCard name="RNN" icon="🔄" />
          <ComingSoonCard name="Transformers" icon="🤖" />
          <ComingSoonCard name="GAN" icon="🎭" />
        </div>
      </div>
    </div>
  );
};

interface ModelCardProps {
  model: {
    name: string;
    description: string;
    icon: string;
    visualizations: string[];
  };
}

const ModelCard: React.FC<ModelCardProps> = ({ model }) => (
  <div className="bg-gray-800 rounded-lg p-6 shadow-xl hover:shadow-2xl transition-shadow">
    <div className="flex items-center space-x-3 mb-3">
      <span className="text-4xl">{model.icon}</span>
      <h3 className="text-xl font-bold text-white">{model.name}</h3>
    </div>
    <p className="text-gray-400 mb-4">{model.description}</p>
    <div>
      <h4 className="text-sm font-semibold text-gray-300 mb-2">Visualizations:</h4>
      <div className="flex flex-wrap gap-2">
        {model.visualizations.map((viz) => (
          <span
            key={viz}
            className="bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-xs"
          >
            {viz}
          </span>
        ))}
      </div>
    </div>
  </div>
);

interface ComingSoonCardProps {
  name: string;
  icon: string;
}

const ComingSoonCard: React.FC<ComingSoonCardProps> = ({ name, icon }) => (
  <div className="bg-gray-700 rounded-lg p-4 text-center opacity-60">
    <div className="text-3xl mb-2">{icon}</div>
    <p className="text-gray-300 text-sm font-semibold">{name}</p>
  </div>
);

export default ModelLibrary;
