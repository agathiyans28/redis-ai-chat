# FROM python:3.10-slim

# WORKDIR /app
# COPY requirements.txt .
# RUN pip install --no-cache-dir -r requirements.txt

# # Pre-download HuggingFace models during image build
# RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('all-MiniLM-L6-v2')"
# RUN python -c "from transformers import pipeline; pipeline('summarization', model='facebook/bart-large-cnn')"

# COPY app.py .

# EXPOSE 8000
# CMD ["python", "app.py"]


FROM python:3.10-slim

# Set working directory
WORKDIR /app

# Install system dependencies (for torch and nltk)
RUN apt-get update && apt-get install -y \
    git \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements file first for caching
COPY requirements.txt .

# Install Python dependencies (cached layer if unchanged)
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Download NLTK data (cache this layer)
RUN python -m nltk.downloader punkt

# Copy app code
COPY app.py .

EXPOSE 8000

# Run Flask app
CMD ["python", "app.py"]
