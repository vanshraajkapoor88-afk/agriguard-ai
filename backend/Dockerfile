FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements-lock.txt /app/backend/requirements-lock.txt
RUN pip install --no-cache-dir -r backend/requirements-lock.txt
COPY backend /app/backend
COPY mobile/assets/model_metadata.json /app/mobile/assets/model_metadata.json
RUN useradd --create-home appuser
USER appuser
EXPOSE 8080
CMD ["uvicorn", "backend.app:create_app", "--factory", "--host", "0.0.0.0", "--port", "8080"]
