from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import TrainingSession, TrainingStep
from .serializers import (
    TrainingSessionSerializer,
    TrainingStepSerializer,
    TrainingRequestSerializer
)
from .tasks import train_model_task


class TrainingSessionViewSet(viewsets.ModelViewSet):
    """ViewSet for managing training sessions"""
    
    queryset = TrainingSession.objects.all()
    serializer_class = TrainingSessionSerializer
    
    @action(detail=False, methods=['post'])
    def start_training(self, request):
        """Start a new training session"""
        serializer = TrainingRequestSerializer(data=request.data)
        
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create training session
        session = TrainingSession.objects.create(
            model_type=serializer.validated_data['model_type'],
            hyperparameters=serializer.validated_data.get('hyperparameters', {}),
            dataset_config=serializer.validated_data.get('dataset_config', {}),
            status='pending'
        )
        
        # Start training task asynchronously (or synchronously in local dev)
        from django.conf import settings
        if getattr(settings, 'CELERY_TASK_ALWAYS_EAGER', False):
            # Run synchronously in local dev
            train_model_task(session.id)
        else:
            # Run asynchronously with Celery
            train_model_task.delay(session.id)
        
        return Response(
            TrainingSessionSerializer(session).data,
            status=status.HTTP_201_CREATED
        )
    
    @action(detail=True, methods=['get'])
    def steps(self, request, pk=None):
        """Get training steps for a session"""
        session = self.get_object()
        steps = session.steps.all()
        serializer = TrainingStepSerializer(steps, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def stop_training(self, request, pk=None):
        """Stop an ongoing training session"""
        session = self.get_object()
        
        if session.status == 'training':
            session.status = 'failed'
            session.save()
            return Response({'status': 'stopped'})
        
        return Response(
            {'error': 'Session is not currently training'},
            status=status.HTTP_400_BAD_REQUEST
        )


class TrainingStepViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for viewing training steps"""
    
    queryset = TrainingStep.objects.all()
    serializer_class = TrainingStepSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        session_id = self.request.query_params.get('session_id')
        
        if session_id:
            queryset = queryset.filter(session_id=session_id)
        
        return queryset
