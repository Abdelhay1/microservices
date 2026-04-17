const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());

// Define routes and their target services
const routes = {
    '/products': process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001',
    '/orders': process.env.ORDER_SERVICE_URL || 'http://localhost:3002',
    '/payments': process.env.PAYMENT_SERVICE_URL || 'http://localhost:3003',
};

for (const [path, target] of Object.entries(routes)) {
    app.use(createProxyMiddleware({
        target,
        changeOrigin: true,
        pathFilter: path,
        logger: console
    }));
}

app.get('/health', (req, res) => {
    res.json({ status: 'Gateway is running' });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`API Gateway running on port ${PORT}`);
});
