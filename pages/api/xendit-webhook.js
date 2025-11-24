const pool = require('../../lib/database');

module.exports = async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { id, status, external_id } = req.body;

      console.log('Webhook received:', { id, status, external_id });

      if (status === 'PAID') {
        await pool.query(
          'UPDATE transactions SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE xendit_invoice_id = $2',
          ['paid', id]
        );
        
        console.log(`Transaction ${external_id} marked as PAID`);
        
        res.status(200).json({ 
          received: true,
          message: `Transaction ${external_id} updated to PAID`
        });
      } else {
        res.status(200).json({ 
          received: true,
          message: `Transaction status: ${status} - no action taken`
        });
      }

    } catch (error) {
      console.error('Error processing webhook:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}