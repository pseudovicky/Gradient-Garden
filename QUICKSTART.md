# Gradient Garden - Quick Start Guide

## 🚀 Getting Started in 3 Steps

### 1. Setup Environment
```bash
chmod +x setup.sh
./setup.sh
```

### 2. Access the Application
- Open http://localhost:3000 in your browser
- Click "New Training Session"
- Select a model and configure parameters
- Watch the training visualize in real-time!

### 3. Explore Features
- **Dashboard**: View all training sessions
- **Training View**: Real-time visualizations of training progress
- **Model Library**: Learn about different ML algorithms

## 📊 Available Models

### Linear Regression
- Predicts continuous values
- Visualizes gradient descent and loss curves
- Perfect for understanding optimization

### Logistic Regression
- Binary classification
- See decision boundaries form in real-time
- Watch sigmoid activation in action

### K-Means Clustering
- Unsupervised learning
- Watch centroids move and clusters form
- Visualize cluster assignments

### Decision Tree
- Hierarchical decision making
- See tree grow level by level
- Understand feature splits

## 🎨 Visualization Features

- **Loss Curves**: Track training progress
- **Gradient Flow**: Monitor gradient magnitudes
- **3D Loss Surface**: Explore the optimization landscape
- **Scatter Plots**: View data and predictions
- **Real-time Updates**: WebSocket-powered live updates

## 🛠️ Common Commands

### Start services
```bash
docker-compose up
```

### Stop services
```bash
docker-compose down
```

### View logs
```bash
docker-compose logs -f
```

### Restart a service
```bash
docker-compose restart backend
docker-compose restart celery
```

### Run backend shell
```bash
docker-compose exec backend python manage.py shell
```

### Access database
```bash
docker-compose exec postgres psql -U postgres -d gradient_garden
```

## 🔧 Development Tips

### Backend Development
- Code changes auto-reload with Django development server
- Check Celery logs for task execution: `docker-compose logs celery`
- Use Django admin for data inspection: http://localhost:8000/admin

### Frontend Development
- React hot-reload is enabled
- Check browser console for WebSocket connection status
- Use React DevTools for component inspection

## 📝 API Testing

### Using curl
```bash
# Start training
curl -X POST http://localhost:8000/api/sessions/start_training/ \
  -H "Content-Type: application/json" \
  -d '{
    "model_type": "linear_regression",
    "hyperparameters": {"learning_rate": 0.01, "n_epochs": 100},
    "dataset_config": {"n_samples": 200, "n_features": 2}
  }'

# List sessions
curl http://localhost:8000/api/sessions/

# Get session details
curl http://localhost:8000/api/sessions/1/
```

### Using the Frontend
The frontend provides a user-friendly interface for all API operations.

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find and kill process on port 3000 or 8000
lsof -ti:3000 | xargs kill -9
lsof -ti:8000 | xargs kill -9
```

### Database Issues
```bash
# Reset database
docker-compose down -v
docker-compose up -d postgres
docker-compose exec backend python manage.py migrate
```

### WebSocket Connection Failed
1. Check Redis is running: `docker-compose ps redis`
2. Verify CORS settings in backend/.env
3. Check browser console for specific errors

### Celery Not Processing Tasks
```bash
# Restart Celery worker
docker-compose restart celery
docker-compose logs celery
```

## 🎓 Learning Resources

### Understanding the Visualizations
- **Loss Curve**: Shows how the error decreases over epochs
- **Gradient Magnitudes**: Indicate learning rate effectiveness
- **Decision Boundaries**: Show how models separate classes

### Best Hyperparameters
- **Learning Rate**: Start with 0.01, adjust if loss oscillates
- **Epochs**: 100-500 for simple models
- **Sample Size**: 200-500 for visualization clarity

### Experiment Ideas
1. Compare different learning rates
2. Add regularization to prevent overfitting
3. Try different dataset sizes
4. Visualize convergence patterns

## 🌟 Next Steps

1. Try training different models
2. Experiment with hyperparameters
3. Compare training runs side-by-side
4. Explore the codebase and add custom visualizations
5. Extend with new ML algorithms

## 💡 Tips for Best Experience

- Use Chrome or Firefox for best WebSocket support
- Keep browser console open to monitor connections
- Start with small datasets (100-200 samples) for faster training
- Use 2 features for best 2D visualizations
- Refresh page if WebSocket disconnects

Happy learning! 🎉
