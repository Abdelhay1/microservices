# Microservices E-Commerce Project

Advanced microservices architecture for a school project, featuring individual services for Products, Orders, and Payments.

## Architecture
- **API Gateway**: Entry point (Port 8000)
- **Product Service**: Manages catalog (Port 3001)
- **Order Service**: Manages orders (Port 3002)
- **Payment Service**: Processes payments (Port 3003)
- **Frontend**: Premium React UI (Port 5173)

## Prerequisites
- Docker & Docker Compose
- Node.js (for local development)

## How to Run (Docker - Recommended)
The fastest way to run everything including databases is using Docker Compose:

```bash
docker-compose up --build
```

Access the services:
- **Frontend**: http://localhost:5173 (Note: You need to run the frontend locally or add it to docker)
- **API Gateway**: http://localhost:8000
- **Product Service**: http://localhost:3001
- **Order Service**: http://localhost:3002
- **Payment Service**: http://localhost:3003

## Local Setup (Without Docker)
If you want to run it manually:
1. Ensure you have 3 MySQL databases running: `product_db`, `order_db`, `payment_db`.
2. Update `.env` or environment variables for each service.
3. Run `npm install` and `npm start` in each directory:
   - `api-gateway/`
   - `services/product-service/`
   - `services/order-service/`
   - `services/payment-service/`
4. Run `npm install` and `npm run dev` in `frontend/`.

## Author
Built for School Project - 2026
