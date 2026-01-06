import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import TrainingSession, TrainingStep


class TrainingConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for real-time training updates"""
    
    async def connect(self):
        self.session_id = self.scope['url_route']['kwargs']['session_id']
        self.room_group_name = f'training_{self.session_id}'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
        
        # Send initial session data
        session_data = await self.get_session_data()
        await self.send(text_data=json.dumps({
            'type': 'session_init',
            'data': session_data
        }))
    
    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
    
    async def receive(self, text_data):
        """Handle messages from WebSocket"""
        text_data_json = json.loads(text_data)
        message_type = text_data_json.get('type')
        
        if message_type == 'request_update':
            session_data = await self.get_session_data()
            await self.send(text_data=json.dumps({
                'type': 'session_update',
                'data': session_data
            }))
    
    async def training_update(self, event):
        """Receive training update from room group"""
        await self.send(text_data=json.dumps(event['data']))
    
    @database_sync_to_async
    def get_session_data(self):
        """Get session data from database"""
        try:
            session = TrainingSession.objects.get(id=self.session_id)
            latest_steps = session.steps.order_by('-epoch')[:10]
            
            return {
                'session_id': session.id,
                'model_type': session.model_type,
                'status': session.status,
                'current_epoch': session.current_epoch,
                'total_epochs': session.total_epochs,
                'hyperparameters': session.hyperparameters,
                'latest_steps': [
                    {
                        'epoch': step.epoch,
                        'loss': step.loss,
                        'metrics': step.metrics,
                        'weights': step.weights,
                        'gradients': step.gradients,
                        'predictions': step.predictions
                    }
                    for step in latest_steps
                ]
            }
        except TrainingSession.DoesNotExist:
            return {'error': 'Session not found'}
