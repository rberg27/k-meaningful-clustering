# Makefile for easy Docker commands

.PHONY: help up down logs build clean dev prod restart

help:
	@echo "K-Meaningful Clustering - Docker Commands"
	@echo ""
	@echo "Usage:"
	@echo "  make up          - Start all services (production mode)"
	@echo "  make dev         - Start all services (development mode with hot-reload)"
	@echo "  make down        - Stop all services"
	@echo "  make logs        - View logs from all services"
	@echo "  make build       - Rebuild all containers"
	@echo "  make clean       - Stop and remove all containers, volumes, and images"
	@echo "  make restart     - Restart all services"
	@echo "  make backend     - Start backend only"
	@echo "  make frontend    - Start frontend only"
	@echo ""

up:
	docker-compose up

dev:
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml up

down:
	docker-compose down

logs:
	docker-compose logs -f

build:
	docker-compose build

clean:
	docker-compose down -v
	docker system prune -f

restart:
	docker-compose down
	docker-compose up

backend:
	docker-compose up backend

frontend:
	docker-compose up frontend

prod:
	docker-compose up -d

status:
	docker-compose ps
