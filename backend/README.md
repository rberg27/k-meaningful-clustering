# Backend API

FastAPI backend for K-Meaningful Clustering application.

## API Endpoints

### Health & Status

#### `GET /`
Returns API status
```json
{
  "message": "K-Meaningful Clustering API",
  "status": "running"
}
```

#### `GET /health`
Health check endpoint for Railway
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000000"
}
```

### Data Operations

#### `POST /upload`
Upload and parse Excel file

**Request**: `multipart/form-data`
- `file`: Excel file (.xlsx or .xls)

**Response**:
```json
{
  "success": true,
  "data": [...],
  "columns": ["col1", "col2", ...],
  "numeric_columns": [...],
  "demographic_columns": [...],
  "row_count": 100
}
```

#### `POST /cluster`
Perform K-means clustering

**Request**:
```json
{
  "data": [{...}, {...}],
  "n_clusters": 5,
  "value_columns": ["prestige", "ingenuity"],
  "demographic_columns": ["race", "nationality"]
}
```

**Response**:
```json
{
  "success": true,
  "clustered_data": [{...cluster: 0}, {...cluster: 1}],
  "cluster_statistics": [
    {
      "cluster_id": 0,
      "size": 20,
      "value_statistics": {...},
      "demographics": {...}
    }
  ],
  "n_clusters": 5
}
```

### Project Management

#### `POST /save-project`
Save project and generate passcode

**Request**:
```json
{
  "project_data": {...},
  "passcode": "optional-custom-passcode"
}
```

**Response**:
```json
{
  "success": true,
  "passcode": "alpha-bravo-charlie-delta",
  "message": "Project saved successfully",
  "download_data": {...}
}
```

#### `POST /load-project`
Load project using passcode

**Request**:
```json
{
  "passcode": "alpha-bravo-charlie-delta"
}
```

**Response**:
```json
{
  "success": true,
  "project_data": {...},
  "created_at": "2024-01-01T00:00:00.000000"
}
```

#### `POST /upload-project-file`
Upload a previously downloaded project JSON file

**Request**: `multipart/form-data`
- `file`: JSON file

**Response**:
```json
{
  "success": true,
  "project_data": {...},
  "saved_at": "2024-01-01T00:00:00.000000"
}
```

## Running Locally

```bash
# Install dependencies
pip install -r requirements.txt

# Run server
python main.py

# Or with uvicorn directly
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Environment Variables

Create `.env` file:
```
PORT=8000
ENVIRONMENT=development
```

## Cold Start Optimization

The backend is optimized for Railway's cold starts:
- Fast FastAPI startup
- Minimal dependencies
- Health check endpoint
- Efficient memory usage

## Future Enhancements

- [ ] Add PostgreSQL database for persistence
- [ ] Implement user authentication
- [ ] Add LLM integration for natural language commands
- [ ] Add cluster persona generation
- [ ] Export results to various formats
- [ ] Add more clustering algorithms
