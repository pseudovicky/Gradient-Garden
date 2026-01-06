"""
Logistic Regression trainer with step-by-step visualization.
"""

import numpy as np
from typing import Dict, Any
from .base import BaseTrainer


class LogisticRegressionTrainer(BaseTrainer):
    """Logistic Regression with gradient descent visualization"""
    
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
    
    def sigmoid(self, z: np.ndarray) -> np.ndarray:
        """Sigmoid activation function"""
        return 1 / (1 + np.exp(-np.clip(z, -500, 500)))
    
    def forward(self, X: np.ndarray) -> np.ndarray:
        """Forward pass: sigmoid(X @ W + b)"""
        z = X @ self.weights['W'] + self.weights['b']
        return self.sigmoid(z)
    
    def compute_loss(self, y_true: np.ndarray, y_pred: np.ndarray) -> float:
        """Binary cross-entropy loss with L2 regularization"""
        n = len(y_true)
        epsilon = 1e-8
        
        # Clip predictions to avoid log(0)
        y_pred = np.clip(y_pred, epsilon, 1 - epsilon)
        
        # Binary cross-entropy
        bce = -np.mean(y_true * np.log(y_pred) + (1 - y_true) * np.log(1 - y_pred))
        
        # Add L2 regularization
        if self.regularization > 0:
            l2_penalty = self.regularization * np.sum(self.weights['W'] ** 2)
            return float(bce + l2_penalty)
        
        return float(bce)
    
    def compute_gradients(self, X: np.ndarray, y: np.ndarray, y_pred: np.ndarray) -> Dict[str, np.ndarray]:
        """Compute gradients using binary cross-entropy loss"""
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
        """Compute accuracy, precision, recall"""
        # Convert probabilities to binary predictions
        y_pred_binary = (y_pred >= 0.5).astype(int)
        
        # Accuracy
        accuracy = np.mean(y_pred_binary == y_true)
        
        # Precision, Recall, F1
        tp = np.sum((y_pred_binary == 1) & (y_true == 1))
        fp = np.sum((y_pred_binary == 1) & (y_true == 0))
        fn = np.sum((y_pred_binary == 0) & (y_true == 1))
        
        precision = tp / (tp + fp + 1e-8)
        recall = tp / (tp + fn + 1e-8)
        f1 = 2 * (precision * recall) / (precision + recall + 1e-8)
        
        return {
            'accuracy': float(accuracy),
            'precision': float(precision),
            'recall': float(recall),
            'f1': float(f1)
        }
