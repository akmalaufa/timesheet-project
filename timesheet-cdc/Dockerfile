# ==============================================================================
# DOCKERFILE: TIMESHEET CDC STREAMING WORKER (PYTHON 3.11)
# Standard: Python Slim + Immediate Stdout Flushing + Event-Driven Engine
# ==============================================================================

FROM python:3.11-slim
WORKDIR /app

# Pastikan output terminal Python langsung ter-flush (real-time docker logs)
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Install dependensi sistem dasar untuk driver PostgreSQL
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency manifest
COPY requirements.txt .

# Install dependencies Python
RUN pip install --no-cache-dir -r requirements.txt

# Copy seluruh source code engine CDC (worker.py, reconcile.py, config.py)
COPY . .

# Jalankan worker engine (Pre-Flight Audit AT-09 + Real-time Streaming AT-06/07/08)
CMD ["python", "worker.py"]
