from rest_framework import serializers
from .models import TrainingSession, TrainingStep


class TrainingStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrainingStep
        fields = [
            'id', 'epoch', 'loss', 'metrics', 'weights',
            'gradients', 'predictions', 'timestamp'
        ]


class TrainingSessionSerializer(serializers.ModelSerializer):
    steps = TrainingStepSerializer(many=True, read_only=True)
    
    class Meta:
        model = TrainingSession
        fields = [
            'id', 'model_type', 'status', 'hyperparameters',
            'dataset_config', 'created_at', 'updated_at',
            'total_epochs', 'current_epoch', 'final_metrics', 'steps'
        ]
        read_only_fields = ['status', 'created_at', 'updated_at']


class TrainingRequestSerializer(serializers.Serializer):
    model_type = serializers.ChoiceField(choices=[
        'linear_regression',
        'logistic_regression',
        'kmeans',
        'decision_tree'
    ])
    hyperparameters = serializers.JSONField(default=dict)
    dataset_config = serializers.JSONField(default=dict)
    
    def validate_dataset_config(self, value):
        """Validate dataset configuration"""
        required_fields = ['n_samples', 'n_features']
        for field in required_fields:
            if field not in value:
                raise serializers.ValidationError(
                    f"dataset_config must contain '{field}'"
                )
        return value
