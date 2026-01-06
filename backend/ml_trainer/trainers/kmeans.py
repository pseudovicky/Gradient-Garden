"""
K-Means clustering trainer with step-by-step visualization.
"""

import numpy as np
from typing import Dict, Any, Optional
from .base import BaseTrainer


class KMeansTrainer(BaseTrainer):
    """K-Means clustering with step-by-step centroid updates"""
    
    def __init__(self, hyperparameters: Dict[str, Any]):
        super().__init__(hyperparameters)
        self.n_clusters = hyperparameters.get('n_clusters', 3)
        self.centroids = None
        self.labels = None
    
    def initialize_weights(self, X: np.ndarray) -> None:
        """Initialize centroids randomly from data points"""
        n_samples = X.shape[0]
        random_indices = np.random.choice(n_samples, self.n_clusters, replace=False)
        self.centroids = X[random_indices].copy()
        self.weights = {'centroids': self.centroids}
    
    def forward(self, X: np.ndarray) -> np.ndarray:
        """Assign points to nearest centroid"""
        distances = self._compute_distances(X, self.centroids)
        self.labels = np.argmin(distances, axis=1)
        return self.labels.reshape(-1, 1)
    
    def _compute_distances(self, X: np.ndarray, centroids: np.ndarray) -> np.ndarray:
        """Compute Euclidean distances from points to centroids"""
        distances = np.zeros((X.shape[0], self.n_clusters))
        for i, centroid in enumerate(centroids):
            distances[:, i] = np.linalg.norm(X - centroid, axis=1)
        return distances
    
    def compute_loss(self, y_true: np.ndarray, y_pred: np.ndarray) -> float:
        """Compute inertia (sum of squared distances to centroids)"""
        # y_true is X in this case (unsupervised)
        inertia = 0
        for i in range(self.n_clusters):
            cluster_points = y_true[self.labels == i]
            if len(cluster_points) > 0:
                centroid = self.centroids[i]
                inertia += np.sum((cluster_points - centroid) ** 2)
        return float(inertia)
    
    def compute_gradients(self, X: np.ndarray, y: np.ndarray, y_pred: np.ndarray) -> Dict[str, np.ndarray]:
        """Update centroids (no traditional gradients in k-means)"""
        new_centroids = np.zeros_like(self.centroids)
        
        for i in range(self.n_clusters):
            cluster_points = X[self.labels == i]
            if len(cluster_points) > 0:
                new_centroids[i] = np.mean(cluster_points, axis=0)
            else:
                # Keep old centroid if cluster is empty
                new_centroids[i] = self.centroids[i]
        
        # Return centroid updates as "gradients"
        return {
            'centroid_updates': new_centroids - self.centroids
        }
    
    def update_weights(self, gradients: Dict[str, np.ndarray], learning_rate: float) -> None:
        """Update centroids directly (learning_rate not used)"""
        self.centroids += gradients['centroid_updates']
        self.weights['centroids'] = self.centroids
    
    def train_step(self, X: np.ndarray, y: Optional[np.ndarray], learning_rate: float) -> Dict[str, Any]:
        """K-means training step (y is not used, X is used for both)"""
        # Assign points to clusters
        self.labels = self.forward(X).flatten()
        
        # Compute inertia
        loss = self.compute_loss(X, self.labels)
        
        # Update centroids
        gradients = self.compute_gradients(X, X, self.labels)
        self.update_weights(gradients, learning_rate)
        
        # Prepare step data
        step_data = {
            'loss': float(loss),
            'weights': self._serialize_weights(),
            'gradients': self._serialize_gradients(gradients),
            'predictions': self._serialize_cluster_assignments(),
            'metrics': self.compute_metrics(X, self.labels)
        }
        
        self.history.append(step_data)
        return step_data
    
    def _serialize_cluster_assignments(self) -> Dict[str, Any]:
        """Serialize cluster assignments"""
        return {
            'labels': self.labels.tolist(),
            'n_clusters': self.n_clusters
        }
    
    def compute_metrics(self, X: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
        """Compute clustering metrics"""
        # Silhouette coefficient approximation
        inertia = 0
        for i in range(self.n_clusters):
            cluster_points = X[self.labels == i]
            if len(cluster_points) > 0:
                centroid = self.centroids[i]
                inertia += np.sum((cluster_points - centroid) ** 2)
        
        # Cluster sizes
        cluster_sizes = [np.sum(self.labels == i) for i in range(self.n_clusters)]
        
        return {
            'inertia': float(inertia),
            'avg_cluster_size': float(np.mean(cluster_sizes)),
            'min_cluster_size': int(np.min(cluster_sizes)),
            'max_cluster_size': int(np.max(cluster_sizes))
        }
