"""
Simple test script to verify backend functionality
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import numpy as np
from app.models.ml_models import (
    LinearRegressionModel,
    LogisticRegressionModel,
    KMeansModel,
    DecisionTreeModel
)

def test_linear_regression():
    print("Testing Linear Regression...")
    model = LinearRegressionModel(learning_rate=0.01)
    
    # Generate simple data
    X = np.array([[1, 2], [2, 3], [3, 4], [4, 5]])
    y = np.array([3, 5, 7, 9])
    
    model.initialize(X.shape[1])
    
    # Train for a few steps
    for i in range(5):
        state = model.train_step(X, y)
        print(f"  Epoch {i}: Loss = {state['loss']:.4f}")
    
    print("✓ Linear Regression working\n")

def test_logistic_regression():
    print("Testing Logistic Regression...")
    model = LogisticRegressionModel(learning_rate=0.1)
    
    # Generate simple binary classification data
    X = np.array([[1, 2], [2, 1], [3, 3], [4, 4], [5, 5], [6, 6]])
    y = np.array([0, 0, 0, 1, 1, 1])
    
    model.initialize(X.shape[1])
    
    # Train for a few steps
    for i in range(5):
        state = model.train_step(X, y)
        print(f"  Epoch {i}: Loss = {state['loss']:.4f}")
    
    print("✓ Logistic Regression working\n")

def test_kmeans():
    print("Testing K-Means...")
    model = KMeansModel(n_clusters=2)
    
    # Generate simple clustering data
    X = np.array([[1, 2], [1.5, 1.8], [5, 8], [8, 8], [1, 0.6], [9, 11]])
    
    model.initialize(X)
    
    # Train for a few steps
    for i in range(3):
        state = model.train_step(X)
        print(f"  Iteration {i}: Inertia = {state['inertia']:.4f}")
    
    print("✓ K-Means working\n")

def test_decision_tree():
    print("Testing Decision Tree...")
    model = DecisionTreeModel(max_depth=3)
    
    # Generate simple classification data
    X = np.array([[1, 2], [2, 1], [3, 3], [4, 4], [5, 5], [6, 6]])
    y = np.array([0, 0, 0, 1, 1, 1])
    
    model.initialize()
    
    state = model.train_step(X, y)
    print(f"  Tree depth: {state['depth']}")
    
    print("✓ Decision Tree working\n")

if __name__ == "__main__":
    print("=" * 50)
    print("Running Backend Model Tests")
    print("=" * 50 + "\n")
    
    try:
        test_linear_regression()
        test_logistic_regression()
        test_kmeans()
        test_decision_tree()
        
        print("=" * 50)
        print("All tests passed! ✓")
        print("=" * 50)
    except Exception as e:
        print(f"\n❌ Test failed: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
