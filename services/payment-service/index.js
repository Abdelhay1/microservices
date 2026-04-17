const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'payment_db'
};

let pool;

async function initDB() {
    let authenticated = false;
    let retries = 20;
    
    while (!authenticated && retries > 0) {
        try {
            pool = mysql.createPool(dbConfig);
            const connection = await pool.getConnection();
            
            await connection.query(`
                CREATE TABLE IF NOT EXISTS payments (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    order_id INT NOT NULL,
                    amount DECIMAL(10, 2) NOT NULL,
                    status VARCHAR(50) DEFAULT 'COMPLETED',
                    transaction_id VARCHAR(255) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);
            connection.release();
            authenticated = true;
            console.log('Payment DB Ready');
        } catch (err) {
            retries--;
            if (retries > 0) {
                await new Promise(res => setTimeout(res, 5000));
            }
        }
    }
}

app.post('/payments', async (req, res) => {
    const { order_id, amount } = req.body;
    try {
        const transaction_id = 'TXN' + Math.floor(Math.random() * 1000000);
        
        const [result] = await pool.query(
            'INSERT INTO payments (order_id, amount, transaction_id) VALUES (?, ?, ?)',
            [order_id, amount, transaction_id]
        );
        res.status(201).json({ 
            id: result.insertId, 
            transaction_id, 
            status: 'COMPLETED',
            message: 'Payment processed successfully' 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
    console.log(`Payment Service running on port ${PORT}`);
    initDB();
});
