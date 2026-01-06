from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TrainingSessionViewSet, TrainingStepViewSet

router = DefaultRouter()
router.register(r'sessions', TrainingSessionViewSet, basename='session')
router.register(r'steps', TrainingStepViewSet, basename='step')

urlpatterns = [
    path('', include(router.urls)),
]
