"""
WSGI config for gradient_garden project.
"""

import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gradient_garden.settings')

application = get_wsgi_application()
