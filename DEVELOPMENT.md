# Development Guide

## Local Development Setup

### Without Docker

#### Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up PostgreSQL
createdb gradient_garden

# Set up environment variables
cp .env.example .env
# Edit .env with local database credentials

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start Redis (in another terminal)
redis-server

# Start Celery worker (in another terminal)
celery -A gradient_garden worker -l info

# Start Django development server
python manage.py runserver
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

### With Docker (Recommended)

```bash
# Start all services
docker-compose up

# Run in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Development Workflow

### Making Changes

1. **Backend Changes**
   - Edit Python files in `backend/`
   - Django auto-reloads on file changes
   - For model changes: `docker-compose exec backend python manage.py makemigrations`
   - Apply migrations: `docker-compose exec backend python manage.py migrate`

2. **Frontend Changes**
   - Edit TypeScript/React files in `frontend/src/`
   - React hot-reload applies changes instantly
   - Check console for TypeScript errors

3. **Database Changes**
   - Access PostgreSQL: `docker-compose exec postgres psql -U postgres -d gradient_garden`
   - View tables: `\dt`
   - Query data: `SELECT * FROM ml_trainer_trainingsession;`

### Testing

#### Backend Tests

```bash
# Run all tests
docker-compose exec backend python manage.py test

# Run specific app tests
docker-compose exec backend python manage.py test ml_trainer

# Run with coverage
docker-compose exec backend coverage run --source='.' manage.py test
docker-compose exec backend coverage report
```

#### Frontend Tests

```bash
# Run tests
docker-compose exec frontend npm test

# Run with coverage
docker-compose exec frontend npm test -- --coverage
```

### Debugging

#### Backend Debugging

1. **Add breakpoints**
   ```python
   import pdb; pdb.set_trace()
   ```

2. **View logs**
   ```bash
   docker-compose logs -f backend
   docker-compose logs -f celery
   ```

3. **Django shell**
   ```bash
   docker-compose exec backend python manage.py shell
   ```

4. **Check Celery tasks**
   ```python
   from ml_trainer.tasks import train_model_task
   from ml_trainer.models import TrainingSession
   
   session = TrainingSession.objects.first()
   train_model_task(session.id)
   ```

#### Frontend Debugging

1. **Browser DevTools**
   - Open Chrome/Firefox DevTools (F12)
   - Check Console for errors
   - Use React DevTools extension

2. **WebSocket Debugging**
   ```javascript
   // In browser console
   const ws = new WebSocket('ws://localhost:8000/ws/training/1/');
   ws.onmessage = (e) => console.log(JSON.parse(e.data));
   ```

3. **Check Network Tab**
   - Monitor API requests
   - Inspect WebSocket frames
   - Check response times

## Common Development Tasks

### Add a New ML Algorithm

1. **Create Trainer Class**

```python
# backend/ml_trainer/trainers/my_algorithm.py
from .base import BaseTrainer
import numpy as np

class MyAlgorithmTrainer(BaseTrainer):
    def initialize_weights(self, X):
        # Initialize weights
        self.weights = {'W': np.random.randn(X.shape[1], 1)}
    
    def forward(self, X):
        # Forward pass
        return X @ self.weights['W']
    
    def compute_loss(self, y_true, y_pred):
        # Compute loss
        return float(np.mean((y_true - y_pred) ** 2))
    
    def compute_gradients(self, X, y, y_pred):
        # Compute gradients
        error = y_pred - y
        return {'dW': (X.T @ error) / len(y)}
    
    def update_weights(self, gradients, learning_rate):
        # Update weights
        self.weights['W'] -= learning_rate * gradients['dW']
    
    def compute_metrics(self, y_true, y_pred):
        # Compute metrics
        mse = np.mean((y_true - y_pred) ** 2)
        return {'mse': float(mse)}
```

2. **Register in Factory**

```python
# backend/ml_trainer/tasks.py
def get_trainer(model_type, hyperparameters):
    trainers = {
        # ... existing trainers ...
        'my_algorithm': MyAlgorithmTrainer,
    }
    return trainers[model_type](hyperparameters)
```

3. **Update Model Choices**

```python
# backend/ml_trainer/models.py
MODEL_CHOICES = [
    # ... existing choices ...
    ('my_algorithm', 'My Algorithm'),
]
```

4. **Update Frontend Types**

```typescript
// frontend/src/types/index.ts
export interface ModelConfig {
  model_type: 'linear_regression' | 'logistic_regression' | 
               'kmeans' | 'decision_tree' | 'my_algorithm';
  // ...
}
```

### Add a New Visualization

1. **Create Component**

```typescript
// frontend/src/components/visualizations/MyVisualization.tsx
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface MyVisualizationProps {
  data: any[];
  width?: number;
  height?: number;
}

const MyVisualization: React.FC<MyVisualizationProps> = ({
  data,
  width = 600,
  height = 400,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    // Create visualization using D3
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // ... D3 code ...

  }, [data, width, height]);

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-2 text-gray-200">
        My Visualization
      </h3>
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default MyVisualization;
```

2. **Use in Training Session**

```typescript
// frontend/src/pages/TrainingSession.tsx
import MyVisualization from '../components/visualizations/MyVisualization';

// In component JSX:
<MyVisualization data={myData} />
```

### Database Operations

```bash
# Create migration
docker-compose exec backend python manage.py makemigrations

# Apply migrations
docker-compose exec backend python manage.py migrate

# Rollback migration
docker-compose exec backend python manage.py migrate ml_trainer 0001

# View migration SQL
docker-compose exec backend python manage.py sqlmigrate ml_trainer 0001

# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d postgres
docker-compose exec backend python manage.py migrate
```

## Code Style Guidelines

### Python (Backend)

- Follow PEP 8 style guide
- Use type hints for function signatures
- Write docstrings for classes and functions
- Keep functions focused and small
- Use meaningful variable names

```python
def train_model(session_id: int) -> Dict[str, Any]:
    """
    Train ML model for the given session.
    
    Args:
        session_id: ID of the training session
        
    Returns:
        Dictionary containing training results
    """
    # Implementation
    pass
```

### TypeScript (Frontend)

- Use explicit types, avoid `any`
- Write interfaces for props and state
- Use functional components with hooks
- Keep components small and reusable
- Use meaningful component names

```typescript
interface MyComponentProps {
  data: DataPoint[];
  onUpdate: (value: number) => void;
}

const MyComponent: React.FC<MyComponentProps> = ({ data, onUpdate }) => {
  // Implementation
};
```

## Performance Tips

### Backend

1. **Database Queries**
   - Use `select_related()` and `prefetch_related()`
   - Add indexes for frequently queried fields
   - Use database-level aggregation

2. **Celery Tasks**
   - Keep tasks small and focused
   - Use task priorities for important jobs
   - Monitor task queue length

3. **WebSockets**
   - Throttle high-frequency updates
   - Use message batching
   - Implement backpressure handling

### Frontend

1. **React Performance**
   - Use `React.memo` for expensive components
   - Implement `useMemo` and `useCallback`
   - Lazy load heavy components

2. **D3.js Optimization**
   - Reuse SVG elements when possible
   - Use transitions efficiently
   - Limit DOM manipulations

3. **WebSocket Handling**
   - Debounce rapid updates
   - Buffer messages during high load
   - Implement reconnection strategy

## Troubleshooting

### Backend Issues

**Issue**: Celery tasks not executing
```bash
# Check Celery worker status
docker-compose logs celery

# Restart Celery
docker-compose restart celery

# Check Redis connection
docker-compose exec backend python manage.py shell
>>> from django.core.cache import cache
>>> cache.set('test', 'value')
>>> cache.get('test')
```

**Issue**: WebSocket connection fails
```bash
# Check ASGI server logs
docker-compose logs backend

# Verify Redis channel layer
docker-compose exec backend python manage.py shell
>>> from channels.layers import get_channel_layer
>>> channel_layer = get_channel_layer()
>>> await channel_layer.send('test', {'type': 'test.message'})
```

### Frontend Issues

**Issue**: WebSocket not connecting
- Check browser console for errors
- Verify WebSocket URL in config
- Check CORS settings in Django
- Ensure backend is running

**Issue**: Visualization not updating
- Check if data is arriving via WebSocket
- Verify component props are changing
- Check useEffect dependencies
- Look for D3 errors in console

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes and commit
git add .
git commit -m "Add: description of changes"

# Push to remote
git push origin feature/my-feature

# Create pull request on GitHub
```

## Useful Commands

```bash
# View all containers
docker-compose ps

# Execute command in container
docker-compose exec <service> <command>

# Rebuild specific service
docker-compose build <service>

# View resource usage
docker stats

# Clean up Docker
docker system prune -a

# Backup database
docker-compose exec postgres pg_dump -U postgres gradient_garden > backup.sql

# Restore database
cat backup.sql | docker-compose exec -T postgres psql -U postgres gradient_garden
```

## Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [Django Channels](https://channels.readthedocs.io/)
- [Celery Documentation](https://docs.celeryproject.org/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [D3.js Documentation](https://d3js.org/)
- [Three.js Documentation](https://threejs.org/)
- [Tailwind CSS](https://tailwindcss.com/)

## Getting Help

- Check documentation in `docs/` folder
- Review existing code examples
- Check GitHub issues
- Ask in team chat/discussions
- Create detailed bug reports with:
  - Steps to reproduce
  - Expected vs actual behavior
  - Error messages and logs
  - Environment details

---

Happy coding! 🚀
