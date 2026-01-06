"""
Linear Regression trainer with step-by-step visualization.
"""

import numpy as np
from typing import Dict, Any
from .base import BaseTrainer


class LinearRegressionTrainer(BaseTrainer):
    """Linear Regression with gradient descent visualization"""
    
    def __init__(self, hyperparameters: Dict[str, Any]):
        super().__init__(hyperparameters)
        self.learning_rate = hyperparameters.get('learning_rate', 0.01)
        self.regularization = hyperparameters.get('regularization', 0.0)
    
    def initialize_weights(self, X: np.ndarray) -> None:
        """Initialize weights randomly"""
        n_features = X.shape[1]
        self.weights = {
            'W': np.random.randn(n_features, 1) * 0.01,
            'b': np.zeros((1, 1))
        }
    
    def forward(self, X: np.ndarray) -> np.ndarray:
        """Forward pass: y = X @ W + b"""
        return X @ self.weights['W'] + self.weights['b']
    
    def compute_loss(self, y_true: np.ndarray, y_pred: np.ndarray) -> float:
        """Mean Squared Error with L2 regularization"""
        n = len(y_true)
        mse = np.mean((y_true - y_pred) ** 2)
        
        # Add L2 regularization
        if self.regularization > 0:
            l2_penalty = self.regularization * np.sum(self.weights['W'] ** 2)
            return float(mse + l2_penalty)
        
        return float(mse)
    
    def compute_gradients(self, X: np.ndarray, y: np.ndarray, y_pred: np.ndarray) -> Dict[str, np.ndarray]:
        """Compute gradients using MSE loss"""
        n = len(y)
        error = y_pred - y
        
        dW = (X.T @ error) / n
        db = np.mean(error)
        
        # Add regularization gradient
        if self.regularization > 0:
            dW += 2 * self.regularization * self.weights['W']
        
        return {
            'dW': dW,
            'db': np.array([[db]])
        }
    
    def update_weights(self, gradients: Dict[str, np.ndarray], learning_rate: float) -> None:
        """Update weights using gradient descent"""
        self.weights['W'] -= learning_rate * gradients['dW']
        self.weights['b'] -= learning_rate * gradients['db']
    
    def compute_metrics(self, y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
        """Compute R² score and RMSE"""
        mse = np.mean((y_true - y_pred) ** 2)
        rmse = np.sqrt(mse)
        
        # R² score
        ss_tot = np.sum((y_true - np.mean(y_true)) ** 2)
        ss_res = np.sum((y_true - y_pred) ** 2)
        r2 = 1 - (ss_res / (ss_tot + 1e-8))
        
        return {
            'mse': float(mse),
            'rmse': float(rmse),
            'r2': float(r2)
        }
