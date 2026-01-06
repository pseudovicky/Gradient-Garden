from django.db import models
from django.contrib.postgres.fields import ArrayField
import json


class TrainingSession(models.Model):
    """Model to store training session metadata"""
    
    MODEL_CHOICES = [
        ('linear_regression', 'Linear Regression'),
        ('logistic_regression', 'Logistic Regression'),
        ('kmeans', 'K-Means Clustering'),
        ('decision_tree', 'Decision Tree'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('training', 'Training'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    model_type = models.CharField(max_length=50, choices=MODEL_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    hyperparameters = models.JSONField(default=dict)
    dataset_config = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    total_epochs = models.IntegerField(default=0)
    current_epoch = models.IntegerField(default=0)
    final_metrics = models.JSONField(default=dict, null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_model_type_display()} - {self.status} ({self.id})"


class TrainingStep(models.Model):
    """Model to store individual training steps/epochs"""
    
    session = models.ForeignKey(
        TrainingSession,
        on_delete=models.CASCADE,
        related_name='steps'
    )
    epoch = models.IntegerField()
    loss = models.FloatField(null=True, blank=True)
    metrics = models.JSONField(default=dict)
    weights = models.JSONField(default=dict)
    gradients = models.JSONField(default=dict, null=True, blank=True)
    predictions = models.JSONField(default=dict, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['epoch']
        unique_together = ['session', 'epoch']
    
    def __str__(self):
        return f"Session {self.session.id} - Epoch {self.epoch}"
