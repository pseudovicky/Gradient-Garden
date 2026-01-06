"""
Base trainer class for ML models with step-by-step visualization support.
"""

import numpy as np
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional, Tuple
import json


class BaseTrainer(ABC):
    """Abstract base class for ML model trainers"""
    
    def __init__(self, hyperparameters: Dict[str, Any]):
        self.hyperparameters = hyperparameters
        self.weights = None
        self.history = []
    
    @abstractmethod
    def initialize_weights(self, X: np.ndarray) -> None:
        """Initialize model weights"""
        pass
    
    @abstractmethod
    def forward(self, X: np.ndarray) -> np.ndarray:
        """Forward pass"""
        pass
    
    @abstractmethod
    def compute_loss(self, y_true: np.ndarray, y_pred: np.ndarray) -> float:
        """Compute loss"""
        pass
    
    @abstractmethod
    def compute_gradients(self, X: np.ndarray, y: np.ndarray, y_pred: np.ndarray) -> Dict[str, np.ndarray]:
        """Compute gradients"""
        pass
    
    @abstractmethod
    def update_weights(self, gradients: Dict[str, np.ndarray], learning_rate: float) -> None:
        """Update weights using gradients"""
        pass
    
    def train_step(self, X: np.ndarray, y: np.ndarray, learning_rate: float) -> Dict[str, Any]:
        """Perform one training step and return detailed metrics"""
        # Forward pass
        y_pred = self.forward(X)
        
        # Compute loss
        loss = self.compute_loss(y, y_pred)
        
        # Compute gradients
        gradients = self.compute_gradients(X, y, y_pred)
        
        # Update weights
        self.update_weights(gradients, learning_rate)
        
        # Prepare step data for visualization
        step_data = {
            'loss': float(loss),
            'weights': self._serialize_weights(),
            'gradients': self._serialize_gradients(gradients),
            'predictions': self._serialize_predictions(y_pred),
            'metrics': self.compute_metrics(y, y_pred)
        }
        
        self.history.append(step_data)
        return step_data
    
    def _serialize_weights(self) -> Dict[str, Any]:
        """Convert weights to JSON-serializable format"""
        if isinstance(self.weights, dict):
            return {k: v.tolist() if isinstance(v, np.ndarray) else v 
                    for k, v in self.weights.items()}
        elif isinstance(self.weights, np.ndarray):
            return {'weights': self.weights.tolist()}
        return {}
    
    def _serialize_gradients(self, gradients: Dict[str, np.ndarray]) -> Dict[str, Any]:
        """Convert gradients to JSON-serializable format"""
        return {k: v.tolist() if isinstance(v, np.ndarray) else v 
                for k, v in gradients.items()}
    
    def _serialize_predictions(self, y_pred: np.ndarray) -> Dict[str, Any]:
        """Convert predictions to JSON-serializable format"""
        # Only return a sample of predictions to avoid large payloads
        sample_size = min(100, len(y_pred))
        indices = np.linspace(0, len(y_pred) - 1, sample_size, dtype=int)
        return {
            'values': y_pred[indices].tolist(),
            'indices': indices.tolist(),
            'shape': list(y_pred.shape)
        }
    
    @abstractmethod
    def compute_metrics(self, y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
        """Compute evaluation metrics"""
        pass
