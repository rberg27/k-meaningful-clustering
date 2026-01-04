# Port Configuration

This project uses the following ports:

## Local Development

- **Frontend**: http://localhost:3004
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## Docker Configuration

The ports are mapped as follows:

```yaml
backend:
  ports:
    - "8004:8000"  # Host:Container

frontend:
  ports:
    - "3004:80"    # Host:Container (production)
    - "3004:3000"  # Host:Container (development)
```

## Changing Ports

If you need to use different ports, update the following files:

1. **docker-compose.yml** - Change host ports (left side of colon)
2. **docker-compose.dev.yml** - Change host ports
3. **frontend/vite.config.js** - Change `port: 3004`
4. **frontend/.env.example** - Change `VITE_API_URL`
5. **backend/.env.example** - Change `PORT=8004`

## Why These Ports?

- Ports 8004 and 3004 were chosen to avoid conflicts with common development ports
- Port 3000 is often used by other React apps
- Port 8000 is often used by other Python/FastAPI apps
