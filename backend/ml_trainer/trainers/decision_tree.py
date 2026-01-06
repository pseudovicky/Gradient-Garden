"""
Decision Tree trainer with step-by-step visualization.
"""

import numpy as np
from typing import Dict, Any, Optional, List
from .base import BaseTrainer


class TreeNode:
    """Node in the decision tree"""
    
    def __init__(self, feature: Optional[int] = None, threshold: Optional[float] = None,
                 left: Optional['TreeNode'] = None, right: Optional['TreeNode'] = None,
                 value: Optional[float] = None):
        self.feature = feature
        self.threshold = threshold
        self.left = left
        self.right = right
        self.value = value  # For leaf nodes
    
    def is_leaf(self):
        return self.value is not None


class DecisionTreeTrainer(BaseTrainer):
    """Decision Tree with step-by-step construction visualization"""
    
    def __init__(self, hyperparameters: Dict[str, Any]):
        super().__init__(hyperparameters)
        self.max_depth = hyperparameters.get('max_depth', 5)
        self.min_samples_split = hyperparameters.get('min_samples_split', 2)
        self.root = None
        self.current_depth = 0
    
    def initialize_weights(self, X: np.ndarray) -> None:
        """Initialize empty tree"""
        self.root = None
        self.weights = {'tree_depth': 0, 'n_nodes': 0}
    
    def forward(self, X: np.ndarray) -> np.ndarray:
        """Make predictions using the current tree"""
        if self.root is None:
            return np.zeros((X.shape[0], 1))
        
        predictions = np.array([self._traverse_tree(x, self.root) for x in X])
        return predictions.reshape(-1, 1)
    
    def _traverse_tree(self, x: np.ndarray, node: TreeNode) -> float:
        """Traverse tree to get prediction"""
        if node.is_leaf():
            return node.value
        
        if x[node.feature] <= node.threshold:
            return self._traverse_tree(x, node.left)
        return self._traverse_tree(x, node.right)
    
    def compute_loss(self, y_true: np.ndarray, y_pred: np.ndarray) -> float:
        """Compute mean squared error"""
        return float(np.mean((y_true - y_pred) ** 2))
    
    def compute_gradients(self, X: np.ndarray, y: np.ndarray, y_pred: np.ndarray) -> Dict[str, np.ndarray]:
        """Not used in decision trees"""
        return {}
    
    def update_weights(self, gradients: Dict[str, np.ndarray], learning_rate: float) -> None:
        """Not used in decision trees"""
        pass
    
    def train_step(self, X: np.ndarray, y: np.ndarray, learning_rate: float) -> Dict[str, Any]:
        """Build tree incrementally by depth"""
        if self.current_depth == 0:
            # Initialize root
            self.root = self._build_tree_level(X, y, depth=0)
        else:
            # Grow tree by one level
            self._grow_tree_level(X, y, self.root, current_depth=0)
        
        self.current_depth += 1
        
        # Make predictions
        y_pred = self.forward(X)
        
        # Compute loss
        loss = self.compute_loss(y, y_pred)
        
        # Get tree structure
        tree_structure = self._serialize_tree(self.root)
        
        step_data = {
            'loss': float(loss),
            'weights': {
                'tree_depth': self.current_depth,
                'n_nodes': self._count_nodes(self.root),
                'tree_structure': tree_structure
            },
            'gradients': {},
            'predictions': self._serialize_predictions(y_pred),
            'metrics': self.compute_metrics(y, y_pred)
        }
        
        self.history.append(step_data)
        return step_data
    
    def _build_tree_level(self, X: np.ndarray, y: np.ndarray, depth: int) -> TreeNode:
        """Build a single level of the tree"""
        n_samples = X.shape[0]
        
        # Stopping conditions
        if depth >= self.max_depth or n_samples < self.min_samples_split:
            return TreeNode(value=np.mean(y))
        
        # Find best split
        best_feature, best_threshold = self._find_best_split(X, y)
        
        if best_feature is None:
            return TreeNode(value=np.mean(y))
        
        # Split data
        left_mask = X[:, best_feature] <= best_threshold
        right_mask = ~left_mask
        
        # Create leaf nodes (will be expanded in next step)
        left_node = TreeNode(value=np.mean(y[left_mask]))
        right_node = TreeNode(value=np.mean(y[right_mask]))
        
        return TreeNode(
            feature=best_feature,
            threshold=best_threshold,
            left=left_node,
            right=right_node
        )
    
    def _grow_tree_level(self, X: np.ndarray, y: np.ndarray, node: TreeNode, current_depth: int):
        """Grow tree by expanding leaf nodes at current depth"""
        if node.is_leaf() or current_depth >= self.current_depth:
            return
        
        # Check if children are leaves at the target depth
        if current_depth == self.current_depth - 1:
            # Expand left child if it's a leaf
            if node.left and node.left.is_leaf():
                left_mask = X[:, node.feature] <= node.threshold
                X_left, y_left = X[left_mask], y[left_mask]
                if len(X_left) >= self.min_samples_split:
                    node.left = self._build_tree_level(X_left, y_left, self.current_depth)
            
            # Expand right child if it's a leaf
            if node.right and node.right.is_leaf():
                right_mask = X[:, node.feature] > node.threshold
                X_right, y_right = X[right_mask], y[right_mask]
                if len(X_right) >= self.min_samples_split:
                    node.right = self._build_tree_level(X_right, y_right, self.current_depth)
        else:
            # Recurse to children
            if node.left:
                left_mask = X[:, node.feature] <= node.threshold
                self._grow_tree_level(X[left_mask], y[left_mask], node.left, current_depth + 1)
            if node.right:
                right_mask = X[:, node.feature] > node.threshold
                self._grow_tree_level(X[right_mask], y[right_mask], node.right, current_depth + 1)
    
    def _find_best_split(self, X: np.ndarray, y: np.ndarray) -> tuple:
        """Find best feature and threshold to split on"""
        best_mse = float('inf')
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
                
                # Compute MSE
                left_mse = np.mean((y[left_mask] - np.mean(y[left_mask])) ** 2)
                right_mse = np.mean((y[right_mask] - np.mean(y[right_mask])) ** 2)
                
                weighted_mse = (np.sum(left_mask) * left_mse + np.sum(right_mask) * right_mse) / len(y)
                
                if weighted_mse < best_mse:
                    best_mse = weighted_mse
                    best_feature = feature
                    best_threshold = threshold
        
        return best_feature, best_threshold
    
    def _count_nodes(self, node: Optional[TreeNode]) -> int:
        """Count total nodes in tree"""
        if node is None:
            return 0
        if node.is_leaf():
            return 1
        return 1 + self._count_nodes(node.left) + self._count_nodes(node.right)
    
    def _serialize_tree(self, node: Optional[TreeNode]) -> Dict:
        """Convert tree to JSON-serializable format"""
        if node is None:
            return {}
        
        if node.is_leaf():
            return {
                'type': 'leaf',
                'value': float(node.value)
            }
        
        return {
            'type': 'split',
            'feature': int(node.feature),
            'threshold': float(node.threshold),
            'left': self._serialize_tree(node.left),
            'right': self._serialize_tree(node.right)
        }
    
    def compute_metrics(self, y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
        """Compute R² score and RMSE"""
        mse = np.mean((y_true - y_pred) ** 2)
        rmse = np.sqrt(mse)
        
        ss_tot = np.sum((y_true - np.mean(y_true)) ** 2)
        ss_res = np.sum((y_true - y_pred) ** 2)
        r2 = 1 - (ss_res / (ss_tot + 1e-8))
        
        return {
            'mse': float(mse),
            'rmse': float(rmse),
            'r2': float(r2),
            'tree_depth': self.current_depth,
            'n_nodes': self._count_nodes(self.root)
        }
