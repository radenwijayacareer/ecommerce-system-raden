const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'ecommerce_db',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

// Buat tes koneksi
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Database connection error:', err);
});

// Buat tavle transactions
const createTable = async () => {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        buyer_name VARCHAR(100) NOT NULL,
        buyer_phone VARCHAR(20) NOT NULL,
        buyer_email VARCHAR(100) NOT NULL,
        item_name TEXT NOT NULL,
        item_price DECIMAL(10,2) NOT NULL,
        quantity INTEGER NOT NULL,
        total_amount DECIMAL(10,2) NOT NULL,
        xendit_invoice_id VARCHAR(100),
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(query);
    console.log('Transactions table created or already exists');
  } catch (error) {
    console.error('Error creating table:', error);
  }
};

// Buat table items
const createItemsTable = async () => {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS items (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        description TEXT,
        stock INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(query);
    console.log('Items table created or already exists');

    // Insert data sample
    const checkCount = await pool.query('SELECT COUNT(*) FROM items');
    if (parseInt(checkCount.rows[0].count) === 0) {
      const sampleItems = [
        { name: 'Eminem "Concert 2025" - VVIP', price: 3000000, description: 'Ticket VVIP Eminem "Concert 2025"', stock: 10 },
        { name: 'Eminem "Concert 2025" - VIP', price: 2000000, description: 'Ticket VIP Eminem "Concert 2025"', stock: 15 },
        { name: 'Eminem "Concert 2025" - Tribun', price: 1000000, description: 'Ticket Tribun Eminem "Concert 2025"', stock: 20 },
        { name: 'Eminem "Concert 2025" - Regular', price: 500000, description: 'Ticket Regular Eminem "Concert 2025"', stock: 25 }
      ];

      for (const item of sampleItems) {
        await pool.query(
          'INSERT INTO items (name, price, description, stock) VALUES ($1, $2, $3, $4)',
          [item.name, item.price, item.description, item.stock]
        );
      }
      console.log('Sample items inserted');
    }
  } catch (error) {
    console.error('Error creating items table:', error);
  }
};


createTable();
createItemsTable();

// Get semua items
const getItems = async () => {
  try {
    const result = await pool.query('SELECT * FROM items WHERE is_active = true ORDER BY name');
    return result.rows;
  } catch (error) {
    console.error('Error getting items:', error);
    throw error;
  }
};

// Get item by ID
const getItemById = async (id) => {
  try {
    const result = await pool.query('SELECT * FROM items WHERE id = $1 AND is_active = true', [id]);
    return result.rows[0];
  } catch (error) {
    console.error('Error getting item by ID:', error);
    throw error;
  }
};


module.exports = pool;

module.exports.getItems = getItems;
module.exports.getItemById = getItemById;