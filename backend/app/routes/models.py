"""
REST API routes for model management and data handling.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import numpy as np

router = APIRouter()

# In-memory storage for datasets
datasets = {}

class DataPoint(BaseModel):
    features: List[float]
    target: float

class Dataset(BaseModel):
    name: str
    data: List[DataPoint]

class TrainingConfig(BaseModel):
    model_type: str  # linear_regression, logistic_regression, kmeans, decision_tree
    epochs: int = 100
    learning_rate: Optional[float] = 0.01
    n_clusters: Optional[int] = 3
    max_depth: Optional[int] = 5

@router.post("/datasets")
async def create_dataset(dataset: Dataset):
    """Create or update a dataset."""
    datasets[dataset.name] = {
        "X": np.array([point.features for point in dataset.data]),
        "y": np.array([point.target for point in dataset.data])
    }
    return {
        "message": f"Dataset '{dataset.name}' created",
        "n_samples": len(dataset.data),
        "n_features": len(dataset.data[0].features) if dataset.data else 0
    }

@router.get("/datasets")
async def list_datasets():
    """List all available datasets."""
    return {
        "datasets": [
            {
                "name": name,
                "n_samples": data["X"].shape[0],
                "n_features": data["X"].shape[1]
            }
            for name, data in datasets.items()
        ]
    }

@router.get("/datasets/{name}")
async def get_dataset(name: str):
    """Get a specific dataset."""
    if name not in datasets:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    data = datasets[name]
    return {
        "name": name,
        "X": data["X"].tolist(),
        "y": data["y"].tolist()
    }

@router.delete("/datasets/{name}")
async def delete_dataset(name: str):
    """Delete a dataset."""
    if name not in datasets:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    del datasets[name]
    return {"message": f"Dataset '{name}' deleted"}

@router.post("/generate-data")
async def generate_sample_data(
    dataset_type: str = "linear",
    n_samples: int = 100,
    n_features: int = 2,
    noise: float = 0.1
):
    """Generate sample datasets for testing."""
    np.random.seed(42)
    
    if dataset_type == "linear":
        X = np.random.randn(n_samples, n_features)
        true_weights = np.random.randn(n_features)
        y = np.dot(X, true_weights) + noise * np.random.randn(n_samples)
    
    elif dataset_type == "classification":
        from sklearn.datasets import make_classification
        X, y = make_classification(
            n_samples=n_samples,
            n_features=n_features,
            n_informative=n_features,
            n_redundant=0,
            n_clusters_per_class=1,
            random_state=42
        )
    
    elif dataset_type == "clusters":
        from sklearn.datasets import make_blobs
        X, y = make_blobs(
            n_samples=n_samples,
            n_features=n_features,
            centers=3,
            random_state=42
        )
    
    else:
        raise HTTPException(status_code=400, detail="Unknown dataset type")
    
    dataset_name = f"{dataset_type}_sample"
    datasets[dataset_name] = {"X": X, "y": y}
    
    return {
        "message": f"Generated {dataset_type} dataset",
        "name": dataset_name,
        "X": X.tolist(),
        "y": y.tolist()
    }

@router.get("/model-types")
async def get_model_types():
    """Get available model types and their configurations."""
    return {
        "models": [
            {
                "type": "linear_regression",
                "name": "Linear Regression",
                "description": "Fits a linear model with gradient descent",
                "parameters": ["learning_rate", "epochs"]
            },
            {
                "type": "logistic_regression",
                "name": "Logistic Regression",
                "description": "Binary classification with sigmoid activation",
                "parameters": ["learning_rate", "epochs"]
            },
            {
                "type": "kmeans",
                "name": "K-Means Clustering",
                "description": "Unsupervised clustering algorithm",
                "parameters": ["n_clusters", "epochs"]
            },
            {
                "type": "decision_tree",
                "name": "Decision Tree",
                "description": "Tree-based classification model",
                "parameters": ["max_depth"]
            }
        ]
    }
