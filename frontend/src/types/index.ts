export interface TrainingSession {
  id: number;
  model_type: string;
  status: 'pending' | 'training' | 'completed' | 'failed';
  hyperparameters: Record<string, any>;
  dataset_config: Record<string, any>;
  created_at: string;
  updated_at: string;
  total_epochs: number;
  current_epoch: number;
  final_metrics?: Record<string, number>;
}

export interface TrainingStep {
  id: number;
  epoch: number;
  loss: number;
  metrics: Record<string, number>;
  weights: Record<string, any>;
  gradients: Record<string, any>;
  predictions: Record<string, any>;
  timestamp: string;
}

export interface TrainingUpdate {
  type: 'epoch_complete' | 'training_complete' | 'training_error';
  session_id: number;
  epoch?: number;
  total_epochs?: number;
  loss?: number;
  metrics?: Record<string, number>;
  weights?: Record<string, any>;
  gradients?: Record<string, any>;
  predictions?: Record<string, any>;
  final_metrics?: Record<string, number>;
  error?: string;
}

export interface ModelConfig {
  model_type: 'linear_regression' | 'logistic_regression' | 'kmeans' | 'decision_tree';
  hyperparameters: {
    learning_rate?: number;
    n_epochs?: number;
    regularization?: number;
    n_clusters?: number;
    max_depth?: number;
    min_samples_split?: number;
  };
  dataset_config: {
    n_samples: number;
    n_features: number;
    noise?: number;
    n_clusters?: number;
    type?: 'regression' | 'classification' | 'clustering';
    random_state?: number;
  };
}
