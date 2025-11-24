module.exports = [
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/pages-api-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/pg [external] (pg, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("pg", () => require("pg"));

module.exports = mod;
}),
"[project]/ecommerce-system-raden/lib/database.js [api] (ecmascript)", ((__turbopack_context__, module, exports) => {

const { Pool } = __turbopack_context__.r("[externals]/pg [external] (pg, cjs)");
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'ecommerce_db',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432
});
// Buat tes koneksi
pool.on('connect', ()=>{
    console.log('Connected to PostgreSQL database');
});
pool.on('error', (err)=>{
    console.error('Database connection error:', err);
});
// Buat tavle transactions
const createTable = async ()=>{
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
const createItemsTable = async ()=>{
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
                {
                    name: 'Eminem "Concert 2025" - VVIP',
                    price: 3000000,
                    description: 'Ticket VVIP Eminem "Concert 2025"',
                    stock: 10
                },
                {
                    name: 'Eminem "Concert 2025" - VIP',
                    price: 2000000,
                    description: 'Ticket VIP Eminem "Concert 2025"',
                    stock: 15
                },
                {
                    name: 'Eminem "Concert 2025" - Tribun',
                    price: 1000000,
                    description: 'Ticket Tribun Eminem "Concert 2025"',
                    stock: 20
                },
                {
                    name: 'Eminem "Concert 2025" - Regular',
                    price: 500000,
                    description: 'Ticket Regular Eminem "Concert 2025"',
                    stock: 25
                }
            ];
            for (const item of sampleItems){
                await pool.query('INSERT INTO items (name, price, description, stock) VALUES ($1, $2, $3, $4)', [
                    item.name,
                    item.price,
                    item.description,
                    item.stock
                ]);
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
const getItems = async ()=>{
    try {
        const result = await pool.query('SELECT * FROM items WHERE is_active = true ORDER BY name');
        return result.rows;
    } catch (error) {
        console.error('Error getting items:', error);
        throw error;
    }
};
// Get item by ID
const getItemById = async (id)=>{
    try {
        const result = await pool.query('SELECT * FROM items WHERE id = $1 AND is_active = true', [
            id
        ]);
        return result.rows[0];
    } catch (error) {
        console.error('Error getting item by ID:', error);
        throw error;
    }
};
module.exports = pool;
module.exports.getItems = getItems;
module.exports.getItemById = getItemById;
}),
"[externals]/xendit-node [external] (xendit-node, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("xendit-node", () => require("xendit-node"));

module.exports = mod;
}),
"[project]/ecommerce-system-raden/pages/api/transactions.js [api] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>handler
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/ecommerce-system-raden/lib/database.js [api] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$xendit$2d$node__$5b$external$5d$__$28$xendit$2d$node$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/xendit-node [external] (xendit-node, cjs)");
;
;
const xenditClient = new __TURBOPACK__imported__module__$5b$externals$5d2f$xendit$2d$node__$5b$external$5d$__$28$xendit$2d$node$2c$__cjs$29$__["default"]({
    secretKey: process.env.XENDIT_SECRET_KEY || 'xnd_development_SZN9AlFu6jc0R7QbPSAsmcMS70OIBKkAzAmaXZwGHMtxNhHozCZi70SY3Bd7aw'
});
const { Invoice } = xenditClient;
// Get semua data items yang active
async function getItems() {
    try {
        const result = await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query('SELECT * FROM items WHERE is_active = true ORDER BY name');
        return result.rows;
    } catch (error) {
        console.error('Error getting items:', error);
        return [];
    }
}
// Get item by ID
async function getItemById(id) {
    try {
        const result = await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query('SELECT * FROM items WHERE id = $1 AND is_active = true', [
            id
        ]);
        return result.rows[0];
    } catch (error) {
        console.error('Error getting item by ID:', error);
        return null;
    }
}
// Update transaction status
async function updateTransactionStatus(transactionId, status, xenditInvoiceId = null) {
    try {
        let query = 'UPDATE transactions SET status = $1, updated_at = CURRENT_TIMESTAMP';
        let params = [
            status
        ];
        if (xenditInvoiceId) {
            query += ', xendit_invoice_id = $2 WHERE id = $3';
            params.push(xenditInvoiceId, transactionId);
        } else {
            query += ' WHERE id = $2';
            params.push(transactionId);
        }
        await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query(query, params);
        console.log(`Transaction ${transactionId} updated to status: ${status}`);
    } catch (error) {
        console.error('Error updating transaction status:', error);
        throw error;
    }
}
async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    // Endpoint untuk webhook Xendit, update status paid
    if (req.method === 'POST' && req.query.action === 'webhook') {
        try {
            const webhookData = req.body;
            console.log('Received Xendit webhook:', webhookData);
            if (webhookData.status === 'PAID') {
                const externalId = webhookData.external_id;
                const transactionId = externalId.replace('transaction-', '');
                // Update transaction status to paid
                await updateTransactionStatus(transactionId, 'paid');
                console.log(`Transaction ${transactionId} marked as PAID`);
                return res.status(200).json({
                    success: true
                });
            }
            res.status(200).json({
                success: true
            });
        } catch (error) {
            console.error('Error processing webhook:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
    // Endpoint untuk manual status update (fallback)
    if (req.method === 'PUT') {
        try {
            const { transaction_id, status } = req.body;
            if (!transaction_id || !status) {
                return res.status(400).json({
                    success: false,
                    error: 'Transaction ID and status are required'
                });
            }
            await updateTransactionStatus(transaction_id, status);
            res.status(200).json({
                success: true,
                message: `Transaction ${transaction_id} updated to ${status}`
            });
        } catch (error) {
            console.error('Error updating transaction:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to update transaction: ' + error.message
            });
        }
    }
    // Endpoint khusus untuk mendapatkan items
    if (req.method === 'GET' && req.query.action === 'items') {
        try {
            const items = await getItems();
            console.log('Items fetched from database:', items.length);
            return res.status(200).json({
                success: true,
                data: items
            });
        } catch (error) {
            console.error('Error fetching items:', error);
            return res.status(500).json({
                success: false,
                error: 'Failed to fetch items: ' + error.message
            });
        }
    }
    if (req.method === 'GET') {
        try {
            const { id } = req.query;
            if (id) {
                // Get transaction by ID
                const result = await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query('SELECT * FROM transactions WHERE id = $1', [
                    id
                ]);
                if (result.rows.length === 0) {
                    return res.status(404).json({
                        success: false,
                        error: 'Transaction not found'
                    });
                }
                return res.status(200).json({
                    success: true,
                    data: result.rows[0]
                });
            } else {
                const items = await getItems();
                return res.status(200).json({
                    success: true,
                    data: items
                });
            }
        } catch (error) {
            console.error('Error in GET handler:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error: ' + error.message
            });
        }
    } else if (req.method === 'POST') {
        try {
            console.log('Received POST request body:', req.body);
            const { buyer_name, buyer_phone, buyer_email, items } = req.body;
            // Validasi input
            if (!buyer_name) {
                return res.status(400).json({
                    success: false,
                    error: 'Nama pembeli harus diisi'
                });
            }
            if (!buyer_phone) {
                return res.status(400).json({
                    success: false,
                    error: 'Nomor telepon harus diisi'
                });
            }
            if (!buyer_email) {
                return res.status(400).json({
                    success: false,
                    error: 'Email harus diisi'
                });
            }
            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'Minimal satu item harus dipilih'
                });
            }
            // Validasi setiap item dan ambil data dari database
            let totalAmount = 0;
            const validatedItems = [];
            let allItemsName = '';
            for(let i = 0; i < items.length; i++){
                const item = items[i];
                const itemQuantity = parseInt(item.quantity);
                if (!item.item_id) {
                    return res.status(400).json({
                        success: false,
                        error: `Item ID ke-${i + 1} harus diisi`
                    });
                }
                if (isNaN(itemQuantity) || itemQuantity <= 0) {
                    return res.status(400).json({
                        success: false,
                        error: `Jumlah item ke-${i + 1} harus berupa angka lebih dari 0`
                    });
                }
                // Get item data dari database
                const itemData = await getItemById(item.item_id);
                if (!itemData) {
                    return res.status(400).json({
                        success: false,
                        error: `Item dengan ID ${item.item_id} tidak ditemukan`
                    });
                }
                // Check ketersediaan stock
                if (itemData.stock < itemQuantity) {
                    return res.status(400).json({
                        success: false,
                        error: `Stok "${itemData.name}" tidak mencukupi. Stok tersedia: ${itemData.stock}`
                    });
                }
                const itemTotal = parseFloat(itemData.price) * itemQuantity;
                totalAmount += itemTotal;
                if (allItemsName) {
                    allItemsName += `, ${itemData.name} (${itemQuantity})`;
                } else {
                    allItemsName = `${itemData.name} (${itemQuantity})`;
                }
                validatedItems.push({
                    id: itemData.id,
                    name: itemData.name,
                    price: parseFloat(itemData.price),
                    quantity: itemQuantity,
                    total: itemTotal,
                    description: itemData.description
                });
            }
            console.log('Creating transaction with data:', {
                buyer_name,
                buyer_phone,
                buyer_email,
                items: validatedItems,
                totalAmount,
                allItemsName
            });
            // Simpan transaksi ke database, gunakan item pertama sebagai representasi
            const firstItem = validatedItems[0];
            let transactionResult;
            try {
                transactionResult = await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query(`INSERT INTO transactions 
           (buyer_name, buyer_phone, buyer_email, item_name, item_price, quantity, total_amount, status) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
           RETURNING id`, [
                    buyer_name,
                    buyer_phone,
                    buyer_email,
                    allItemsName,
                    firstItem.price,
                    firstItem.quantity,
                    totalAmount,
                    'pending'
                ]);
            } catch (dbError) {
                console.error('Database error:', dbError);
                return res.status(500).json({
                    success: false,
                    error: 'Gagal menyimpan transaksi ke database: ' + dbError.message
                });
            }
            const transactionId = transactionResult.rows[0].id;
            console.log('Transaction saved with ID:', transactionId);
            // Update stock di tabel items
            try {
                for (const item of validatedItems){
                    await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query('UPDATE items SET stock = stock - $1 WHERE id = $2', [
                        item.quantity,
                        item.id
                    ]);
                }
            } catch (itemError) {
                console.error('Error updating stock:', itemError);
                // Rollback transaction jika gagal update stock
                await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query('DELETE FROM transactions WHERE id = $1', [
                    transactionId
                ]);
                return res.status(500).json({
                    success: false,
                    error: 'Gagal update stok: ' + itemError.message
                });
            }
            // Buat invoice di Xendit
            const xenditItems = validatedItems.map((item)=>({
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price,
                    category: 'Tickets'
                }));
            const invoiceData = {
                externalId: `transaction-${transactionId}`,
                amount: totalAmount,
                description: `Pembelian ${validatedItems.length} tiket konser`,
                payerEmail: buyer_email,
                invoiceDuration: '86400',
                successRedirectUrl: `${req.headers.origin || 'http://localhost:3000'}/success?transaction_id=${transactionId}`,
                failureRedirectUrl: `${req.headers.origin || 'http://localhost:3000'}/failure?transaction_id=${transactionId}`,
                currency: 'IDR',
                items: xenditItems,
                customer: {
                    givenNames: buyer_name,
                    email: buyer_email,
                    mobileNumber: buyer_phone
                },
                customerNotificationPreference: {
                    invoiceCreated: [
                        'email',
                        'sms'
                    ],
                    invoiceReminder: [
                        'email',
                        'sms'
                    ],
                    invoiceExpired: [
                        'email',
                        'sms'
                    ],
                    invoicePaid: [
                        'email',
                        'sms'
                    ]
                },
                shouldSendEmail: true
            };
            console.log('Creating Xendit invoice with data:', invoiceData);
            let xenditInvoice;
            try {
                xenditInvoice = await Invoice.createInvoice({
                    data: invoiceData
                });
            } catch (xenditError) {
                console.error('Xendit API error:', xenditError);
                // Rollback (hapus transaksi dan kembalikan stock)
                await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query('DELETE FROM transactions WHERE id = $1', [
                    transactionId
                ]);
                // Kembalikan stock
                for (const item of validatedItems){
                    await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query('UPDATE items SET stock = stock + $1 WHERE id = $2', [
                        item.quantity,
                        item.id
                    ]);
                }
                return res.status(500).json({
                    success: false,
                    error: 'Gagal membuat invoice Xendit: ' + (xenditError.message || 'Unknown error')
                });
            }
            console.log('Xendit invoice created:', xenditInvoice);
            // Update transaction dengan xendit_invoice_id
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$ecommerce$2d$system$2d$raden$2f$lib$2f$database$2e$js__$5b$api$5d$__$28$ecmascript$29$__["default"].query('UPDATE transactions SET xendit_invoice_id = $1 WHERE id = $2', [
                    xenditInvoice.id,
                    transactionId
                ]);
            } catch (updateError) {
                console.error('Error updating transaction:', updateError);
            }
            const invoiceUrl = xenditInvoice.invoice_url || xenditInvoice.invoiceUrl;
            if (!invoiceUrl) {
                console.error('No invoice URL found:', xenditInvoice);
                return res.status(500).json({
                    success: false,
                    error: 'Tidak dapat menemukan URL invoice'
                });
            }
            res.status(200).json({
                success: true,
                invoice_url: invoiceUrl,
                transaction_id: transactionId,
                xendit_invoice_id: xenditInvoice.id,
                total_amount: totalAmount
            });
        } catch (error) {
            console.error('Unexpected error in POST handler:', error);
            res.status(500).json({
                success: false,
                error: 'Terjadi kesalahan tak terduga: ' + (error.message || 'Unknown error')
            });
        }
    } else {
        res.status(405).json({
            success: false,
            error: 'Method not allowed'
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__f76edb66._.js.map