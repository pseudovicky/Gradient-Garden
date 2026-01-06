#!/bin/bash

echo "🌱 Starting Gradient Garden (Local Development Mode)"
echo ""

# Backend setup
echo "📦 Setting up backend..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Upgrade pip first
echo "Upgrading pip..."
pip install --upgrade pip -q

# Install dependencies
echo "Installing Python dependencies (this may take a few minutes)..."
pip install -r requirements.txt

# Run migrations
echo "Running database migrations..."
python manage.py migrate --settings=gradient_garden.settings_local

echo ""
echo "✅ Backend setup complete!"
echo ""
echo "🚀 Starting Django backend on http://localhost:8000..."
DJANGO_SETTINGS_MODULE=gradient_garden.settings_local python manage.py runserver 8000 &
BACKEND_PID=$!

# Wait for backend to start
sleep 5

# Frontend setup
echo ""
echo "📦 Setting up frontend..."
cd ../frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing Node.js dependencies (this may take a few minutes)..."
    npm install
fi

echo ""
echo "🚀 Starting React frontend on http://localhost:3000..."
echo "(This will open in your browser automatically)"
npm start &
FRONTEND_PID=$!

echo ""
echo "✅ Gradient Garden is running!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 Backend:  http://localhost:8000"
echo "📚 API:      http://localhost:8000/api"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for user interrupt
trap "echo ''; echo '🛑 Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; deactivate; exit" INT TERM

# Keep script running
wait
