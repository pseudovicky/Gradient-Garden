"""
Local development settings - SQLite database, no Redis required
"""

from .settings import *

# Database - Use SQLite for local development
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Disable Channels for local development (use polling instead)
INSTALLED_APPS = [app for app in INSTALLED_APPS if app != 'channels']
INSTALLED_APPS = [app for app in INSTALLED_APPS if app != 'daphne']

# Use in-memory channel layer (no Redis required)
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels.layers.InMemoryChannelLayer'
    },
}

# Disable Celery for local development (run tasks synchronously)
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True

# CORS for local frontend
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
]

# Debug mode
DEBUG = True
ALLOWED_HOSTS = ['localhost', '127.0.0.1']

print("✅ Using local development settings (SQLite, no Redis/Celery required)")
