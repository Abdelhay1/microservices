# Microservices E-Commerce

An e-commerce school project built as independent services behind an API gateway. Product, order, and payment services each own their own MySQL database; a React frontend communicates through the gateway.

## Architecture

| Component | Default port | Role |
| --- | ---: | --- |
| Frontend | 5173 | React storefront |
| API gateway | 8000 | Single entry point and service proxy |
| Product service | 3001 | Product catalog |
| Order service | 3002 | Orders |
| Payment service | 3003 | Payments |
| MySQL services | 3306–3308 | Separate databases per domain |

## Run with Docker

```bash
copy .env.example .env
docker compose up --build
```

Replace the example database password in `.env` before using this outside local development. The frontend is available at `http://localhost:5173` and the gateway at `http://localhost:8000`.

## Run services locally

1. Create three MySQL databases: `product_db`, `order_db`, and `payment_db`.
2. Configure the `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `PORT` variables for each service.
3. Run `npm install` and `npm start` in `api-gateway/` and each directory under `services/`.
4. Run `npm install` then `npm run dev` in `frontend/`.

## Security

- `.env` is ignored; commit `.env.example` only.
- Use a strong unique `MYSQL_ROOT_PASSWORD`; never put production passwords in `docker-compose.yml`.
- Keep database dumps, tokens, private keys, and local credentials out of Git.

## Layout

```text
api-gateway/              routing and proxy entry point
services/product-service/ catalog domain
services/order-service/   order domain
services/payment-service/ payment domain
frontend/                 React client
docker-compose.yml         local multi-container environment
```
