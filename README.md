# CSV Export Service

A scalable CSV export system designed to export **10 million+ records** efficiently using streaming and asynchronous processing.

---

## Features

- Export large datasets (10M+ rows)
- Streaming CSV generation
- Background export jobs
- Progress tracking
- Column selection
- Custom CSV formatting
- Resumable downloads
- Gzip compression
- Cancel export jobs
- Dockerized deployment

---

## Setup

Clone the repository and run:

docker compose up --build

This command will:

1. Start PostgreSQL
2. Automatically seed the database with 10M records
3. Start the export API service

---

## Health Check

http://localhost:8080/health

Expected response:

{"status":"ok"}

---

## API Endpoints

### Start Export

POST /exports/csv

Example:

curl -X POST "http://localhost:8080/exports/csv?columns=id,email&delimiter=|"

Response:

{
 "exportId": "uuid",
 "status": "processing"
}

---

### Check Export Status

GET /exports/{exportId}/status

Example:

curl http://localhost:8080/exports/<id>/status

---

### Download CSV

GET /exports/{exportId}/download

Example:

curl http://localhost:8080/exports/<id>/download -o export.csv

---

### Resumable Download

curl -H "Range: bytes=0-1023" http://localhost:8080/exports/<id>/download

---

### Gzip Download

curl -H "Accept-Encoding: gzip" http://localhost:8080/exports/<id>/download

---

### Cancel Export

DELETE /exports/{exportId}

Example:

curl -X DELETE http://localhost:8080/exports/<id>

---

## Architecture

- Node.js + Express API
- PostgreSQL database
- Streaming export using cursors
- Docker containerized services