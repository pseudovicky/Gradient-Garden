"""
WebSocket routes for real-time model training visualization.
Streams weights, gradients, loss, and predictions per epoch.
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, Any
import json
import asyncio
import numpy as np
from app.models.ml_models import (
    LinearRegressionModel,
    LogisticRegressionModel,
    KMeansModel,
    DecisionTreeModel
)

router = APIRouter()

# Active training sessions
active_sessions: Dict[str, Dict[str, Any]] = {}


@router.websocket("/train")
async def train_model(websocket: WebSocket):
    """WebSocket endpoint for real-time model training."""
    await websocket.accept()
    
    try:
        # Receive training configuration
        config_data = await websocket.receive_text()
        config = json.loads(config_data)
        
        model_type = config.get("model_type")
        dataset_name = config.get("dataset_name")
        epochs = config.get("epochs", 100)
        learning_rate = config.get("learning_rate", 0.01)
        n_clusters = config.get("n_clusters", 3)
        max_depth = config.get("max_depth", 5)
        
        # Import datasets from models router
        from app.routes.models import datasets
        
        if dataset_name not in datasets:
            await websocket.send_json({
                "error": f"Dataset '{dataset_name}' not found"
            })
            await websocket.close()
            return
        
        data = datasets[dataset_name]
        X = data["X"]
        y = data["y"]
        
        # Initialize model
        if model_type == "linear_regression":
            model = LinearRegressionModel(learning_rate=learning_rate)
            model.initialize(X.shape[1])
        elif model_type == "logistic_regression":
            model = LogisticRegressionModel(learning_rate=learning_rate)
            model.initialize(X.shape[1])
        elif model_type == "kmeans":
            model = KMeansModel(n_clusters=n_clusters)
            model.initialize(X)
        elif model_type == "decision_tree":
            model = DecisionTreeModel(max_depth=max_depth)
            model.initialize()
        else:
            await websocket.send_json({
                "error": f"Unknown model type: {model_type}"
            })
            await websocket.close()
            return
        
        # Send initial status
        await websocket.send_json({
            "status": "started",
            "model_type": model_type,
            "epochs": epochs,
            "dataset": {
                "name": dataset_name,
                "n_samples": X.shape[0],
                "n_features": X.shape[1]
            }
        })
        
        # Training loop with streaming updates
        for epoch in range(epochs):
            try:
                # Perform training step
                if model_type in ["linear_regression", "logistic_regression"]:
                    state = model.train_step(X, y)
                elif model_type == "kmeans":
                    state = model.train_step(X)
                elif model_type == "decision_tree":
                    state = model.train_step(X, y)
                
                # Add metadata
                state["epoch"] = epoch
                state["model_type"] = model_type
                
                # Stream update to client
                await websocket.send_json(state)
                
                # Small delay for visualization (adjust as needed)
                await asyncio.sleep(0.05)
                
                # Check for early stopping in K-Means
                if model_type == "kmeans" and state.get("centroid_shift", 1.0) < 1e-4:
                    break
                
            except Exception as e:
                await websocket.send_json({
                    "error": f"Training error at epoch {epoch}: {str(e)}"
                })
                break
        
        # Send completion message
        await websocket.send_json({
            "status": "completed",
            "final_epoch": epoch,
            "history_length": len(model.history)
        })
        
    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await websocket.send_json({"error": str(e)})
        except:
            pass
    finally:
        try:
            await websocket.close()
        except:
            pass


@router.websocket("/predict")
async def predict_stream(websocket: WebSocket):
    """WebSocket endpoint for real-time predictions."""
    await websocket.accept()
    
    try:
        while True:
            # Receive data point
            data = await websocket.receive_text()
            point = json.loads(data)
            
            # Here you would use a trained model to make predictions
            # For now, just echo back
            await websocket.send_json({
                "prediction": "Not implemented yet",
                "input": point
            })
            
    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await websocket.send_json({"error": str(e)})
        except:
            pass
