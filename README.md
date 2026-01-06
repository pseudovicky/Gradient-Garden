# Gradient Garden 🌱

A full-stack ML visualization platform for training and visualizing machine learning models in real-time with animated graphs, gradient descent paths, and interactive visualizations.

Gradient Garden is an interactive visualization platform where machine learning models grow in real time—showing how gradients, weights, and loss evolve during training. Abstract math becomes visible as decision boundaries, loss landscapes, and animated learning paths. It's a living garden of algorithms, where models don't just train—they bloom.

## Features

- **Real-time Training Visualization**: Watch ML models train step-by-step with live updates
- **Multiple Algorithms**: Linear Regression, Logistic Regression, K-Means, Decision Trees
- **Interactive Visualizations**: D3.js and Three.js powered graphs showing:
  - Loss curves and convergence
  - Gradient flow and magnitude
  - 3D loss surfaces
  - Decision boundaries
  - Data point clustering
- **WebSocket Streaming**: Real-time updates of weights, gradients, and predictions per epoch
- **Modular Architecture**: Easy to extend with new algorithms and visualizations

## Tech Stack

### Backend
- Django REST Framework
- Python (NumPy, scikit-learn)
- PostgreSQL
- Redis
- Celery (async task processing)
- Channels (WebSocket support)

### Frontend
- React with TypeScript
- D3.js (2D visualizations)
- Three.js (3D visualizations)
- Tailwind CSS
- React Router

### Infrastructure
- Docker & Docker Compose
- Daphne (ASGI server)

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   cd Gradient-Garden
   ```

2. **Run the setup script**
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000/api
   - Admin: http://localhost:8000/admin

For detailed instructions, see [QUICKSTART.md](QUICKSTART.md)

## Project Structure

```
Gradient-Garden/
├── backend/
│   ├── gradient_garden/          # Django project settings
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py              # WebSocket configuration
│   │   └── celery.py            # Celery configuration
│   ├── ml_trainer/               # Main ML training app
│   │   ├── models.py            # Database models
│   │   ├── serializers.py       # API serializers
│   │   ├── views.py             # API endpoints
│   │   ├── consumers.py         # WebSocket consumers
│   │   ├── tasks.py             # Celery tasks
│   │   ├── utils.py             # Utility functions
│   │   └── trainers/            # ML algorithm implementations
│   │       ├── base.py
│   │       ├── linear_regression.py
│   │       ├── logistic_regression.py
│   │       ├── kmeans.py
│   │       └── decision_tree.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.tsx
│   │   │   └── visualizations/
│   │   │       ├── ScatterPlot.tsx
│   │   │       ├── LossCurve.tsx
│   │   │       ├── LossSurface3D.tsx
│   │   │       └── GradientFlow.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── TrainingSession.tsx
│   │   │   └── ModelLibrary.tsx
│   │   ├── hooks/
│   │   │   └── useWebSocket.ts
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── config/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## API Endpoints

### Training Sessions
- `POST /api/sessions/start_training/` - Start a new training session
- `GET /api/sessions/` - List all training sessions
- `GET /api/sessions/{id}/` - Get specific session details
- `GET /api/sessions/{id}/steps/` - Get training steps for a session
- `POST /api/sessions/{id}/stop_training/` - Stop training

### WebSocket
- `ws://localhost:8000/ws/training/{session_id}/` - Real-time training updates

## Usage Examples

### Starting a Training Session

```typescript
const config = {
  model_type: 'linear_regression',
  hyperparameters: {
    learning_rate: 0.01,
    n_epochs: 100,
    regularization: 0.0
  },
  dataset_config: {
    n_samples: 200,
    n_features: 2,
    noise: 0.1,
    type: 'regression'
  }
};

const session = await apiService.startTraining(config);
```

## Extending the Platform

### Adding a New ML Algorithm

1. Create a new trainer in `backend/ml_trainer/trainers/`
2. Inherit from `BaseTrainer` and implement required methods
3. Register in the trainer factory
4. Update frontend types and UI

### Adding a New Visualization

1. Create component in `frontend/src/components/visualizations/`
2. Use D3.js or Three.js for rendering
3. Connect to WebSocket data stream
4. Import and use in training session page

## Future Enhancements

- [ ] Deep Learning models (Neural Networks, CNN, RNN)
- [ ] More visualizations (ROC curves, confusion matrices)
- [ ] Model comparison and A/B testing
- [ ] Export trained models
- [ ] Custom dataset upload
- [ ] Collaborative training sessions
- [ ] Math visualization tools
- [ ] AI demo playground

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

Built with ❤️ for ML education and visualization
