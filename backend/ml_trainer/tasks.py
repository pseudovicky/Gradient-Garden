"""
Celery tasks for ML model training
"""

import time
import numpy as np
from celery import shared_task
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from django.utils import timezone

from .models import TrainingSession, TrainingStep
from .trainers import (
    LinearRegressionTrainer,
    LogisticRegressionTrainer,
    KMeansTrainer,
    DecisionTreeTrainer
)
from .utils import generate_dataset, normalize_features


@shared_task
def train_model_task(session_id: int):
    """
    Train ML model asynchronously and stream updates via WebSocket
    
    Args:
        session_id: ID of the training session
    """
    try:
        # Get session
        session = TrainingSession.objects.get(id=session_id)
        session.status = 'training'
        session.save()
        
        # Generate dataset
        dataset_config = session.dataset_config
        X, y = generate_dataset(dataset_config)
        
        # Normalize features for better convergence
        X = normalize_features(X)
        
        # Get trainer based on model type
        trainer = get_trainer(session.model_type, session.hyperparameters)
        
        # Initialize weights
        trainer.initialize_weights(X)
        
        # Training parameters
        n_epochs = session.hyperparameters.get('n_epochs', 100)
        learning_rate = session.hyperparameters.get('learning_rate', 0.01)
        
        session.total_epochs = n_epochs
        session.save()
        
        # Get channel layer for WebSocket
        channel_layer = get_channel_layer()
        room_group_name = f'training_{session_id}'
        
        # Training loop
        for epoch in range(n_epochs):
            # Perform training step
            if session.model_type == 'kmeans':
                # K-means doesn't use labels
                step_data = trainer.train_step(X, None, learning_rate)
            else:
                step_data = trainer.train_step(X, y, learning_rate)
            
            # Save training step to database
            training_step = TrainingStep.objects.create(
                session=session,
                epoch=epoch,
                loss=step_data['loss'],
                metrics=step_data['metrics'],
                weights=step_data['weights'],
                gradients=step_data.get('gradients', {}),
                predictions=step_data.get('predictions', {})
            )
            
            # Update session
            session.current_epoch = epoch + 1
            session.save()
            
            # Send update via WebSocket
            async_to_sync(channel_layer.group_send)(
                room_group_name,
                {
                    'type': 'training_update',
                    'data': {
                        'type': 'epoch_complete',
                        'session_id': session_id,
                        'epoch': epoch,
                        'total_epochs': n_epochs,
                        'loss': step_data['loss'],
                        'metrics': step_data['metrics'],
                        'weights': step_data['weights'],
                        'gradients': step_data.get('gradients', {}),
                        'predictions': step_data.get('predictions', {})
                    }
                }
            )
            
            # Small delay for visualization (can be removed in production)
            time.sleep(0.1)
        
        # Training completed
        session.status = 'completed'
        session.final_metrics = step_data['metrics']
        session.save()
        
        # Send completion message
        async_to_sync(channel_layer.group_send)(
            room_group_name,
            {
                'type': 'training_update',
                'data': {
                    'type': 'training_complete',
                    'session_id': session_id,
                    'final_metrics': step_data['metrics']
                }
            }
        )
        
        return {
            'status': 'success',
            'session_id': session_id,
            'final_metrics': step_data['metrics']
        }
    
    except Exception as e:
        # Handle errors
        session = TrainingSession.objects.get(id=session_id)
        session.status = 'failed'
        session.save()
        
        # Send error message
        channel_layer = get_channel_layer()
        room_group_name = f'training_{session_id}'
        
        async_to_sync(channel_layer.group_send)(
            room_group_name,
            {
                'type': 'training_update',
                'data': {
                    'type': 'training_error',
                    'session_id': session_id,
                    'error': str(e)
                }
            }
        )
        
        return {
            'status': 'error',
            'session_id': session_id,
            'error': str(e)
        }


def get_trainer(model_type: str, hyperparameters: dict):
    """Factory function to get appropriate trainer"""
    trainers = {
        'linear_regression': LinearRegressionTrainer,
        'logistic_regression': LogisticRegressionTrainer,
        'kmeans': KMeansTrainer,
        'decision_tree': DecisionTreeTrainer
    }
    
    trainer_class = trainers.get(model_type)
    if trainer_class is None:
        raise ValueError(f"Unknown model type: {model_type}")
    
    return trainer_class(hyperparameters)
