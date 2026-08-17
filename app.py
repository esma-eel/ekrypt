import os
import sys
from pathlib import Path
from django.conf import settings
from django.core.wsgi import get_wsgi_application
from django.http import HttpRequest, HttpResponse
from django.shortcuts import render
from django.urls import path

# Base directory
BASE_DIR = Path(__file__).resolve().parent

# Check if debug mode
IS_DEBUG = os.environ.get("DEBUG", "False").lower() in ("true", "1", "t")

# Ensure staticfiles directory exists to prevent WhiteNoise startup warnings/errors
(BASE_DIR / "staticfiles").mkdir(parents=True, exist_ok=True)

# Configure single-file Django settings
if not settings.configured:
    settings.configure(
        DEBUG=IS_DEBUG,
        SECRET_KEY=os.environ.get("SECRET_KEY", "ekrypt-lightweight-micro-django-secret-key-991"),
        ROOT_URLCONF="app",
        ALLOWED_HOSTS=["*"],
        CSRF_TRUSTED_ORIGINS=[
            "https://*.onrender.com",
            "http://*.onrender.com",
            "http://localhost:8000",
            "http://127.0.0.1:8000",
        ],
        INSTALLED_APPS=[
            "django.contrib.staticfiles",
        ],
        MIDDLEWARE=[
            "django.middleware.security.SecurityMiddleware",
            "whitenoise.middleware.WhiteNoiseMiddleware",
            "django.middleware.common.CommonMiddleware",
        ],
        TEMPLATES=[
            {
                "BACKEND": "django.template.backends.django.DjangoTemplates",
                "DIRS": [str(BASE_DIR / "templates")],
                "APP_DIRS": False,
                "OPTIONS": {
                    "context_processors": [
                        "django.template.context_processors.request",
                        "django.template.context_processors.static",
                    ],
                },
            }
        ],
        STATIC_URL="/static/",
        STATICFILES_DIRS=[
            str(BASE_DIR / "static"),
        ],
        STATIC_ROOT=str(BASE_DIR / "staticfiles"),
        WHITENOISE_MANIFEST_STRICT=False,
        STORAGES={
            "default": {
                "BACKEND": "django.core.files.storage.FileSystemStorage",
            },
            "staticfiles": {
                "BACKEND": "whitenoise.storage.CompressedStaticFilesStorage",
            },
        },
    )

# Views
def index(request: HttpRequest) -> HttpResponse:
    return render(request, "ekrypt/index.html")

# URL Routing
urlpatterns = [
    path("", index, name="index"),
]

# WSGI Application for Gunicorn / Production
application = get_wsgi_application()

if __name__ == "__main__":
    from django.core.management import execute_from_command_line
    execute_from_command_line(sys.argv)
