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
    database: process.env.DB_NAME || 'product_db'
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
                CREATE TABLE IF NOT EXISTS products (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    description TEXT,
                    price DECIMAL(10, 2) NOT NULL,
                    image_url VARCHAR(255),
                    stock INT DEFAULT 0
                )
            `);
            
            const [rows] = await connection.query('SELECT COUNT(*) as count FROM products');
            if (rows[0].count === 0) {
                await connection.query(`
                    INSERT INTO products (name, description, price, image_url, stock) VALUES
                    ('Mechanical Keyboard', 'RGB backlit with premium tactile switches.', 129.99, 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=800&q=80', 10),
                    ('Minimalist Watch', 'Elegant silver watch with a black dial.', 149.50, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', 25),
                    ('Designer Sunglasses', 'Polarized lenses with a modern frame.', 89.00, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80', 50),
                    ('Canvas Backpack', 'Durable and spacious for daily use.', 55.00, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', 15),
                    ('Urban Sneakers', 'Comfortable and stylish for everyday wear.', 120.00, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 30),
                    ('Premium Headphones', 'Noise-canceling with high-fidelity sound.', 350.00, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', 12),
                    ('Digital Camera', '4K resolution with professional lenses.', 899.00, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', 8),
                    ('Graphic Hoodie', 'Soft cotton blend with a modern design.', 65.00, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80', 40),
                    ('Gaming Monitor', '34-inch UltraWide with 144Hz refresh rate.', 499.00, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', 5)
                `);
            }
            
            connection.release();
            authenticated = true;
            console.log('Product DB Ready');
        } catch (err) {
            retries--;
            if (retries > 0) {
                await new Promise(res => setTimeout(res, 5000));
            }
        }
    }
}

app.get('/products', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/products', async (req, res) => {
    const { name, description, price, image_url, stock } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO products (name, description, price, image_url, stock) VALUES (?, ?, ?, ?, ?)',
            [name, description, price, image_url, stock || 0]
        );
        res.status(201).json({ id: result.insertId, message: 'Product added successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/products/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Product not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/products/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
        res.json({ message: 'Product deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/products/:id', async (req, res) => {
    const { name, description, price, image_url, stock } = req.body;
    try {
        const [result] = await pool.query(
            'UPDATE products SET name = ?, description = ?, price = ?, image_url = ?, stock = ? WHERE id = ?',
            [name, description, price, image_url, stock || 0, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
        res.json({ message: 'Product updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Product Service running on port ${PORT}`);
    initDB();
});
