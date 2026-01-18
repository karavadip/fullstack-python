# backend/services

Minimal FastAPI service that returns a Hello World JSON payload.

Local (virtualenv) run

```bash
python -m pip install -r requirements.txt
cd backend/services
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Docker

```bash
docker build -t fullstack_pk-service:latest backend/services
docker run --rm -p 8000:8000 fullstack_pk-service:latest
```

Health check

Open http://127.0.0.1:8000/ to see the JSON response.
