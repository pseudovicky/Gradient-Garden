"""
Utility functions for generating synthetic datasets
"""

import numpy as np
from typing import Tuple, Dict, Any
from sklearn.datasets import make_regression, make_classification, make_blobs


def generate_dataset(config: Dict[str, Any]) -> Tuple[np.ndarray, np.ndarray]:
    """
    Generate synthetic dataset based on configuration
    
    Args:
        config: Dictionary with dataset parameters
            - n_samples: Number of samples
            - n_features: Number of features
            - noise: Noise level (for regression)
            - n_clusters: Number of clusters (for classification/clustering)
            - random_state: Random seed
    
    Returns:
        X, y: Features and labels
    """
    n_samples = config.get('n_samples', 100)
    n_features = config.get('n_features', 2)
    noise = config.get('noise', 0.1)
    n_clusters = config.get('n_clusters', 2)
    random_state = config.get('random_state', 42)
    dataset_type = config.get('type', 'regression')
    
    if dataset_type == 'regression':
        X, y = make_regression(
            n_samples=n_samples,
            n_features=n_features,
            noise=noise * 10,
            random_state=random_state
        )
        y = y.reshape(-1, 1)
    
    elif dataset_type == 'classification':
        X, y = make_classification(
            n_samples=n_samples,
            n_features=n_features,
            n_informative=max(2, n_features // 2),
            n_redundant=0,
            n_clusters_per_class=1,
            random_state=random_state
        )
        y = y.reshape(-1, 1)
    
    elif dataset_type == 'clustering':
        X, y = make_blobs(
            n_samples=n_samples,
            n_features=n_features,
            centers=n_clusters,
            random_state=random_state
        )
        y = y.reshape(-1, 1)
    
    else:
        raise ValueError(f"Unknown dataset type: {dataset_type}")
    
    return X, y


def normalize_features(X: np.ndarray) -> np.ndarray:
    """Normalize features to zero mean and unit variance"""
    mean = np.mean(X, axis=0)
    std = np.std(X, axis=0) + 1e-8
    return (X - mean) / std


def train_test_split(X: np.ndarray, y: np.ndarray, test_size: float = 0.2, 
                     random_state: int = 42) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Split data into train and test sets"""
    np.random.seed(random_state)
    n_samples = X.shape[0]
    n_test = int(n_samples * test_size)
    
    indices = np.random.permutation(n_samples)
    test_indices = indices[:n_test]
    train_indices = indices[n_test:]
    
    return X[train_indices], X[test_indices], y[train_indices], y[test_indices]
