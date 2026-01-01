# Gradient Garden 🌱

An interactive visualization platform where machine learning models grow in real time—showing how gradients, weights, and loss evolve during training. Abstract math becomes visible as decision boundaries, loss landscapes, and animated learning paths.

## Features

### Backend (FastAPI)
- **RESTful API** for model and data management
- **WebSocket streaming** for real-time training updates
- **Four ML models** with step-by-step visualization:
  - Linear Regression with gradient descent
  - Logistic Regression with decision boundaries
  - K-Means clustering with centroid movement
  - Decision Tree with tree growth visualization
- **Streaming updates** per epoch:
  - Weights and biases
  - Gradients
  - Loss/Inertia metrics
  - Predictions
  - Model-specific data (centroids, decision boundaries)

### Frontend (Next.js + React + TypeScript)
- **Real-time visualizations**:
  - Data points scatter plot
  - Loss/Inertia curves
  - Decision boundaries for classification
  - Parameter and gradient bar charts
  - Cluster visualization with centroids
- **Interactive controls**:
  - Dataset generation (linear, classification, clusters)
  - Model selection and configuration
  - Training parameter tuning (learning rate, epochs, clusters)
- **Modular architecture** ready for:
  - Deep learning models
  - Advanced math visualizations
  - AI demonstrations

## Architecture

```
Gradient-Garden/
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── main.py          # FastAPI app entry point
│   │   ├── models/          # ML model implementations
│   │   │   └── ml_models.py # Linear/Logistic/KMeans/DecisionTree
│   │   └── routes/          # API endpoints
│   │       ├── models.py    # REST API for datasets
│   │       └── websocket.py # WebSocket for training streams
│   └── requirements.txt
│
└── frontend/                 # Next.js frontend
    ├── src/
    │   ├── app/             # Next.js app router
    │   │   ├── page.tsx     # Main application page
    │   │   ├── layout.tsx   # Root layout
    │   │   └── globals.css  # Global styles
    │   ├── components/       # React components
    │   │   ├── DataPointsVisualizer.tsx
    │   │   ├── DecisionBoundary.tsx
    │   │   ├── LossCurve.tsx
    │   │   └── GradientVisualizer.tsx
    │   ├── services/         # API communication
    │   │   └── api.ts
    │   └── types/            # TypeScript types
    │       └── index.ts
    └── package.json
```

## Setup and Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at http://localhost:8000
API documentation at http://localhost:8000/docs

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file (optional):
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

4. Run the development server:
```bash
npm run dev
```

The application will be available at http://localhost:3000

## Usage

1. **Generate or Load Data**:
   - Click "Linear", "Classification", or "Clusters" to generate sample datasets
   - Select a dataset from the dropdown

2. **Configure Model**:
   - Choose model type (Linear Regression, Logistic Regression, K-Means, Decision Tree)
   - Adjust hyperparameters (learning rate, epochs, clusters)

3. **Train Model**:
   - Click "Start Training" to begin
   - Watch real-time visualizations update as the model learns
   - Monitor loss/inertia curves and parameter changes

4. **Observe Visualizations**:
   - **Data Points**: See the dataset and predictions
   - **Loss Curve**: Track training progress
   - **Decision Boundary**: View classification boundaries (logistic regression)
   - **Parameters & Gradients**: Monitor weight updates

## API Endpoints

### REST API
- `GET /` - API information
- `GET /health` - Health check
- `POST /api/models/datasets` - Create dataset
- `GET /api/models/datasets` - List datasets
- `GET /api/models/datasets/{name}` - Get dataset
- `POST /api/models/generate-data` - Generate sample data
- `GET /api/models/model-types` - List available models

### WebSocket
- `WS /ws/train` - Real-time model training stream

## Extensibility

The platform is designed with modularity in mind:

### Adding New Models
1. Implement the model class in `backend/app/models/ml_models.py`
2. Follow the interface: `initialize()`, `train_step()`, return state dict
3. Add model type to `websocket.py` training handler
4. Update frontend model selector

### Adding New Visualizations
1. Create a new component in `frontend/src/components/`
2. Accept training state props
3. Use recharts or plotly for rendering
4. Add to main page layout

### Deep Learning Integration
- Add TensorFlow/PyTorch models to `backend/app/models/`
- Stream layer activations, gradients per layer
- Visualize network architecture and forward pass

### Math Visualizations
- Add mathematical functions to models
- Create specialized visualizers (3D surfaces, vector fields)
- Implement interactive parameter exploration

## Technologies

**Backend:**
- FastAPI - Modern Python web framework
- NumPy - Numerical computing
- scikit-learn - ML utilities
- WebSockets - Real-time communication

**Frontend:**
- Next.js 14 - React framework
- TypeScript - Type safety
- Recharts - Declarative charts
- Tailwind CSS - Styling

## License

See LICENSE file for details.

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues.
