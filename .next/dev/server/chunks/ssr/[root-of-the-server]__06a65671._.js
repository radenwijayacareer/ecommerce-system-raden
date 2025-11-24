module.exports = [
"[externals]/xendit-node [external] (xendit-node, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("xendit-node", () => require("xendit-node"));

module.exports = mod;
}),
"[project]/ecommerce-system-raden/pages/index.js [ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>handler
]);
(()=>{
    const e = new Error("Cannot find module '../../lib/database'");
    e.code = 'MODULE_NOT_FOUND';
    throw e;
})();
var __TURBOPACK__imported__module__$5b$externals$5d2f$xendit$2d$node__$5b$external$5d$__$28$xendit$2d$node$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/xendit-node [external] (xendit-node, cjs)");
;
;
const xenditClient = new __TURBOPACK__imported__module__$5b$externals$5d2f$xendit$2d$node__$5b$external$5d$__$28$xendit$2d$node$2c$__cjs$29$__["default"]({
    secretKey: process.env.XENDIT_SECRET_KEY || 'xnd_development_SZN9AlFu6jc0R7QbPSAsmcMS70OIBKkAzAmaXZwGHMtxNhHozCZi70SY3Bd7aw'
});
const { Invoice } = xenditClient;
// Get all active items
async function getItems() {
    try {
        const result = await db.query('SELECT * FROM items WHERE is_active = true ORDER BY name');
        return result.rows;
    } catch (error) {
        console.error('Error getting items:', error);
        return [];
    }
}
// Get item by ID
async function getItemById(id) {
    try {
        const result = await db.query('SELECT * FROM items WHERE id = $1 AND is_active = true', [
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
        await db.query(query, params);
        console.log(`Transaction ${transactionId} updated to status: ${status}`);
    } catch (error) {
        console.error('Error updating transaction status:', error);
        throw error;
    }
}
async function handler(req, res) {
    // Handle CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    // Endpoint untuk webhook Xendit (update status paid)
    if (req.method === 'POST' && req.query.action === 'webhook') {
        try {
            const webhookData = req.body;
            console.log('Received Xendit webhook:', webhookData);
            // Validasi signature (penting untuk production)
            // const xenditWebhookToken = process.env.XENDIT_WEBHOOK_TOKEN;
            // if (req.headers['x-callback-token'] !== xenditWebhookToken) {
            //   return res.status(401).json({ error: 'Unauthorized' });
            // }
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
                const result = await db.query('SELECT * FROM transactions WHERE id = $1', [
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
                // Return items list for GET requests without ID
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
            const { buyer_name, buyer_phone, buyer_email, items// Array of items: [{item_id, quantity}]
             } = req.body;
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
                // Get item data from database
                const itemData = await getItemById(item.item_id);
                if (!itemData) {
                    return res.status(400).json({
                        success: false,
                        error: `Item dengan ID ${item.item_id} tidak ditemukan`
                    });
                }
                // Check stock availability
                if (itemData.stock < itemQuantity) {
                    return res.status(400).json({
                        success: false,
                        error: `Stok "${itemData.name}" tidak mencukupi. Stok tersedia: ${itemData.stock}`
                    });
                }
                const itemTotal = parseFloat(itemData.price) * itemQuantity;
                totalAmount += itemTotal;
                // Build item name for transactions table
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
            // Simpan transaksi ke database - gunakan item pertama sebagai representasi
            const firstItem = validatedItems[0];
            let transactionResult;
            try {
                transactionResult = await db.query(`INSERT INTO transactions 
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
                    await db.query('UPDATE items SET stock = stock - $1 WHERE id = $2', [
                        item.quantity,
                        item.id
                    ]);
                }
            } catch (itemError) {
                console.error('Error updating stock:', itemError);
                // Rollback transaction jika gagal update stock
                await db.query('DELETE FROM transactions WHERE id = $1', [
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
                // Rollback: hapus transaksi dan kembalikan stock
                await db.query('DELETE FROM transactions WHERE id = $1', [
                    transactionId
                ]);
                // Kembalikan stock
                for (const item of validatedItems){
                    await db.query('UPDATE items SET stock = stock + $1 WHERE id = $2', [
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
                await db.query('UPDATE transactions SET xendit_invoice_id = $1 WHERE id = $2', [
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
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__06a65671._.js.map