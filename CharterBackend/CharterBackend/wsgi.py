"""
WSGI config for CharterBackend project.

It exposes the WSGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/5.1/howto/deployment/wsgi/
"""

import os
import sys

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'CharterBackend.settings')

print(
    '[charter] wsgi loading settings=%s DJANGO_DEV=%s DJANGO_LOG_LEVEL=%s'
    % (
        os.environ.get('DJANGO_SETTINGS_MODULE'),
        os.environ.get('DJANGO_DEV'),
        os.environ.get('DJANGO_LOG_LEVEL'),
    ),
    file=sys.stdout,
    flush=True,
)

application = get_wsgi_application()

print('[charter] wsgi application ready', file=sys.stdout, flush=True)
