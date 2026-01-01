/**
 * Type definitions for the ML visualization platform
 */

export interface DataPoint {
  features: number[];
  target: number;
}

export interface Dataset {
  name: string;
  X: number[][];
  y: number[];
}

export interface TrainingConfig {
  model_type: 'linear_regression' | 'logistic_regression' | 'kmeans' | 'decision_tree';
  dataset_name: string;
  epochs: number;
  learning_rate?: number;
  n_clusters?: number;
  max_depth?: number;
}

export interface TrainingState {
  epoch?: number;
  model_type?: string;
  weights?: number[];
  bias?: number;
  gradients?: {
    weights: number[];
    bias: number;
  };
  loss?: number;
  predictions?: number[];
  centroids?: number[][];
  labels?: number[];
  inertia?: number;
  centroid_shift?: number;
  tree?: any;
  depth?: number;
  decision_boundary?: {
    weights: number[];
    bias: number;
  };
  status?: string;
  error?: string;
}

export interface ModelInfo {
  type: string;
  name: string;
  description: string;
  parameters: string[];
}
