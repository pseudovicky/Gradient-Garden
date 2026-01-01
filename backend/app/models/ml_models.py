"""
Machine learning models with step-by-step training capabilities.
Each model streams weights, gradients, loss, and predictions per epoch.
"""
import numpy as np
from typing import List, Dict, Any, Optional, Tuple
import json


class LinearRegressionModel:
    """Linear Regression with gradient descent visualization."""
    
    def __init__(self, learning_rate: float = 0.01):
        self.learning_rate = learning_rate
        self.weights = None
        self.bias = None
        self.history = []
        
    def initialize(self, n_features: int):
        """Initialize weights and bias."""
        self.weights = np.random.randn(n_features) * 0.01
        self.bias = 0.0
        self.history = []
        
    def predict(self, X: np.ndarray) -> np.ndarray:
        """Make predictions."""
        return np.dot(X, self.weights) + self.bias
    
    def compute_loss(self, X: np.ndarray, y: np.ndarray) -> float:
        """Compute mean squared error loss."""
        predictions = self.predict(X)
        return np.mean((predictions - y) ** 2)
    
    def train_step(self, X: np.ndarray, y: np.ndarray) -> Dict[str, Any]:
        """Perform one gradient descent step and return state."""
        n_samples = X.shape[0]
        
        # Forward pass
        predictions = self.predict(X)
        
        # Compute loss
        loss = np.mean((predictions - y) ** 2)
        
        # Compute gradients
        d_predictions = 2 * (predictions - y) / n_samples
        d_weights = np.dot(X.T, d_predictions)
        d_bias = np.sum(d_predictions)
        
        # Update parameters
        self.weights -= self.learning_rate * d_weights
        self.bias -= self.learning_rate * d_bias
        
        # Store state
        state = {
            "weights": self.weights.tolist(),
            "bias": float(self.bias),
            "gradients": {
                "weights": d_weights.tolist(),
                "bias": float(d_bias)
            },
            "loss": float(loss),
            "predictions": predictions.tolist()
        }
        
        self.history.append(state)
        return state


class LogisticRegressionModel:
    """Logistic Regression with gradient descent visualization."""
    
    def __init__(self, learning_rate: float = 0.01):
        self.learning_rate = learning_rate
        self.weights = None
        self.bias = None
        self.history = []
        
    def initialize(self, n_features: int):
        """Initialize weights and bias."""
        self.weights = np.random.randn(n_features) * 0.01
        self.bias = 0.0
        self.history = []
        
    def sigmoid(self, z: np.ndarray) -> np.ndarray:
        """Sigmoid activation function."""
        return 1 / (1 + np.exp(-np.clip(z, -500, 500)))
    
    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Predict probabilities."""
        linear_output = np.dot(X, self.weights) + self.bias
        return self.sigmoid(linear_output)
    
    def predict(self, X: np.ndarray) -> np.ndarray:
        """Make binary predictions."""
        return (self.predict_proba(X) >= 0.5).astype(int)
    
    def compute_loss(self, X: np.ndarray, y: np.ndarray) -> float:
        """Compute binary cross-entropy loss."""
        probabilities = self.predict_proba(X)
        probabilities = np.clip(probabilities, 1e-15, 1 - 1e-15)
        return -np.mean(y * np.log(probabilities) + (1 - y) * np.log(1 - probabilities))
    
    def train_step(self, X: np.ndarray, y: np.ndarray) -> Dict[str, Any]:
        """Perform one gradient descent step and return state."""
        n_samples = X.shape[0]
        
        # Forward pass
        probabilities = self.predict_proba(X)
        
        # Compute loss
        loss = self.compute_loss(X, y)
        
        # Compute gradients
        d_probabilities = (probabilities - y) / n_samples
        d_weights = np.dot(X.T, d_probabilities)
        d_bias = np.sum(d_probabilities)
        
        # Update parameters
        self.weights -= self.learning_rate * d_weights
        self.bias -= self.learning_rate * d_bias
        
        # Store state
        state = {
            "weights": self.weights.tolist(),
            "bias": float(self.bias),
            "gradients": {
                "weights": d_weights.tolist(),
                "bias": float(d_bias)
            },
            "loss": float(loss),
            "predictions": probabilities.tolist(),
            "decision_boundary": self._get_decision_boundary()
        }
        
        self.history.append(state)
        return state
    
    def _get_decision_boundary(self) -> Dict[str, Any]:
        """Get decision boundary parameters for 2D visualization."""
        if len(self.weights) == 2:
            return {
                "weights": self.weights.tolist(),
                "bias": float(self.bias)
            }
        return {}


class KMeansModel:
    """K-Means clustering with step-by-step visualization."""
    
    def __init__(self, n_clusters: int = 3, max_iters: int = 100):
        self.n_clusters = n_clusters
        self.max_iters = max_iters
        self.centroids = None
        self.labels = None
        self.history = []
        
    def initialize(self, X: np.ndarray):
        """Initialize centroids randomly from data points."""
        n_samples = X.shape[0]
        random_indices = np.random.choice(n_samples, self.n_clusters, replace=False)
        self.centroids = X[random_indices].copy()
        self.history = []
        
    def assign_clusters(self, X: np.ndarray) -> np.ndarray:
        """Assign each point to nearest centroid."""
        distances = np.sqrt(((X[:, np.newaxis] - self.centroids) ** 2).sum(axis=2))
        return np.argmin(distances, axis=1)
    
    def update_centroids(self, X: np.ndarray, labels: np.ndarray):
        """Update centroids as mean of assigned points."""
        new_centroids = np.zeros_like(self.centroids)
        for k in range(self.n_clusters):
            cluster_points = X[labels == k]
            if len(cluster_points) > 0:
                new_centroids[k] = cluster_points.mean(axis=0)
            else:
                new_centroids[k] = self.centroids[k]
        return new_centroids
    
    def compute_inertia(self, X: np.ndarray, labels: np.ndarray) -> float:
        """Compute within-cluster sum of squares."""
        inertia = 0.0
        for k in range(self.n_clusters):
            cluster_points = X[labels == k]
            if len(cluster_points) > 0:
                inertia += ((cluster_points - self.centroids[k]) ** 2).sum()
        return float(inertia)
    
    def train_step(self, X: np.ndarray) -> Dict[str, Any]:
        """Perform one K-Means iteration and return state."""
        # Assign clusters
        labels = self.assign_clusters(X)
        
        # Compute inertia
        inertia = self.compute_inertia(X, labels)
        
        # Update centroids
        new_centroids = self.update_centroids(X, labels)
        centroid_shift = np.linalg.norm(new_centroids - self.centroids)
        
        self.centroids = new_centroids
        self.labels = labels
        
        # Store state
        state = {
            "centroids": self.centroids.tolist(),
            "labels": labels.tolist(),
            "inertia": float(inertia),
            "centroid_shift": float(centroid_shift)
        }
        
        self.history.append(state)
        return state


class DecisionTreeModel:
    """Decision Tree with step-by-step growth visualization."""
    
    def __init__(self, max_depth: int = 5, min_samples_split: int = 2):
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.tree = None
        self.history = []
        self.current_depth = 0
        
    def initialize(self):
        """Initialize empty tree."""
        self.tree = None
        self.history = []
        self.current_depth = 0
        
    def gini_impurity(self, y: np.ndarray) -> float:
        """Compute Gini impurity."""
        if len(y) == 0:
            return 0.0
        proportions = np.bincount(y.astype(int)) / len(y)
        return 1.0 - np.sum(proportions ** 2)
    
    def find_best_split(self, X: np.ndarray, y: np.ndarray) -> Tuple[Optional[int], Optional[float], float]:
        """Find best feature and threshold to split on."""
        best_gini = float('inf')
        best_feature = None
        best_threshold = None
        
        n_features = X.shape[1]
        
        for feature in range(n_features):
            thresholds = np.unique(X[:, feature])
            
            for threshold in thresholds:
                left_mask = X[:, feature] <= threshold
                right_mask = ~left_mask
                
                if np.sum(left_mask) < self.min_samples_split or np.sum(right_mask) < self.min_samples_split:
                    continue
                
                left_gini = self.gini_impurity(y[left_mask])
                right_gini = self.gini_impurity(y[right_mask])
                
                weighted_gini = (np.sum(left_mask) * left_gini + np.sum(right_mask) * right_gini) / len(y)
                
                if weighted_gini < best_gini:
                    best_gini = weighted_gini
                    best_feature = feature
                    best_threshold = threshold
        
        return best_feature, best_threshold, best_gini
    
    def build_tree_step(self, X: np.ndarray, y: np.ndarray, depth: int = 0) -> Dict[str, Any]:
        """Build one level of the tree and return state."""
        n_samples, n_features = X.shape
        n_classes = len(np.unique(y))
        
        # Stopping criteria
        if depth >= self.max_depth or n_samples < self.min_samples_split or n_classes == 1:
            leaf_value = np.bincount(y.astype(int)).argmax()
            return {
                "type": "leaf",
                "value": int(leaf_value),
                "samples": int(n_samples),
                "depth": depth
            }
        
        # Find best split
        feature, threshold, gini = self.find_best_split(X, y)
        
        if feature is None:
            leaf_value = np.bincount(y.astype(int)).argmax()
            return {
                "type": "leaf",
                "value": int(leaf_value),
                "samples": int(n_samples),
                "depth": depth
            }
        
        # Create split
        left_mask = X[:, feature] <= threshold
        right_mask = ~left_mask
        
        node = {
            "type": "split",
            "feature": int(feature),
            "threshold": float(threshold),
            "gini": float(gini),
            "samples": int(n_samples),
            "depth": depth,
            "left": None,
            "right": None
        }
        
        return node
    
    def train_step(self, X: np.ndarray, y: np.ndarray) -> Dict[str, Any]:
        """Build tree incrementally and return state."""
        if self.tree is None:
            self.tree = self.build_tree_step(X, y, 0)
            state = {
                "tree": self.tree,
                "depth": 0
            }
            self.history.append(state)
            return state
        
        # For visualization purposes, return current tree state
        state = {
            "tree": self.tree,
            "depth": self.current_depth
        }
        return state
