.PHONY: help setup build up down restart logs migrate shell test clean

help: ## Show this help message
	@echo "Gradient Garden - Available Commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: ## Initial setup - build and start services
	@echo "🌱 Setting up Gradient Garden..."
	chmod +x setup.sh
	./setup.sh

build: ## Build Docker containers
	docker-compose build

up: ## Start all services
	docker-compose up -d
	@echo "✅ Services started!"
	@echo "Frontend: http://localhost:3000"
	@echo "Backend: http://localhost:8000"

down: ## Stop all services
	docker-compose down

restart: ## Restart all services
	docker-compose restart

logs: ## View logs from all services
	docker-compose logs -f

logs-backend: ## View backend logs only
	docker-compose logs -f backend

logs-celery: ## View Celery worker logs
	docker-compose logs -f celery

logs-frontend: ## View frontend logs
	docker-compose logs -f frontend

migrate: ## Run database migrations
	docker-compose exec backend python manage.py migrate

makemigrations: ## Create new migrations
	docker-compose exec backend python manage.py makemigrations

shell: ## Open Django shell
	docker-compose exec backend python manage.py shell

superuser: ## Create Django superuser
	docker-compose exec backend python manage.py createsuperuser

db-shell: ## Open PostgreSQL shell
	docker-compose exec postgres psql -U postgres -d gradient_garden

redis-cli: ## Open Redis CLI
	docker-compose exec redis redis-cli

test-backend: ## Run backend tests
	docker-compose exec backend python manage.py test

test-frontend: ## Run frontend tests
	docker-compose exec frontend npm test

clean: ## Clean up containers, volumes, and cache
	docker-compose down -v
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete 2>/dev/null || true
	rm -rf frontend/node_modules frontend/build 2>/dev/null || true

rebuild: ## Rebuild and restart all services
	docker-compose down
	docker-compose build --no-cache
	docker-compose up -d

status: ## Show status of all services
	docker-compose ps

train-linear: ## Quick test - train linear regression
	curl -X POST http://localhost:8000/api/sessions/start_training/ \
		-H "Content-Type: application/json" \
		-d '{"model_type":"linear_regression","hyperparameters":{"learning_rate":0.01,"n_epochs":50},"dataset_config":{"n_samples":100,"n_features":2}}'

train-kmeans: ## Quick test - train k-means
	curl -X POST http://localhost:8000/api/sessions/start_training/ \
		-H "Content-Type: application/json" \
		-d '{"model_type":"kmeans","hyperparameters":{"n_clusters":3,"n_epochs":20},"dataset_config":{"n_samples":150,"n_features":2,"n_clusters":3}}'

list-sessions: ## List all training sessions
	curl http://localhost:8000/api/sessions/ | python -m json.tool
