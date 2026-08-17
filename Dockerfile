# Use official lightweight Python image
FROM python:3.12-slim-bookworm

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

# Install uv for fast dependency management
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv

# Set working directory
WORKDIR /app

# Copy dependency specifications
COPY pyproject.toml uv.lock* ./

# Install dependencies into system environment using uv
RUN uv pip install --system --no-cache -r pyproject.toml

# Copy project files
COPY . .

# Collect static files for WhiteNoise
RUN python manage.py collectstatic --noinput

# Expose port
EXPOSE 8000

# Run gunicorn WSGI server
CMD ["sh", "-c", "gunicorn app:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --threads 4"]
