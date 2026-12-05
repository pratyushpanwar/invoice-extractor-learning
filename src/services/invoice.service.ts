import { pool } from '../config/db.js'
import type { CreateInvoiceInput } from '../schemas/invoice.schema.js'

interface Invoice {
    id: string,
    vendor: string,
    total: number
}



export async function getAllInvoices(userId: string){
    const result = await pool.query(
       `SELECT * 
        FROM invoices 
        where user_id = $1
        ORDER BY created_at DESC`,
        [userId]
    )
    return result.rows;
}

export async function getInvoice(id: string, userId: string){
    const result = await pool.query(
       `SELECT * 
        FROM invoices 
        WHERE id = $1 AND user_id = $2`,
        [id, userId]
    );

    return result.rows[0] ?? null;
}

export async function addInvoice(invoice: CreateInvoiceInput, userId: string){
    
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const invoiceResult = await client.query(
           `INSERT INTO invoices (vendor, total, user_id)
            VALUES ($1, $2, $3)
            RETURNING *;`,
            [invoice.vendor, invoice.total, userId]
        );

        const savedInvoice = invoiceResult.rows[0];

        for( const item of invoice.items){
            await client.query(
               `INSERT INTO invoice_items
                (invoice_id, description, quantity, unit_price)
                VALUES ($1, $2, $3, $4);`,
                [savedInvoice.id, item.description, item.quantity, item.unit_price]
            );
        }

        await client.query("COMMIT");

        return savedInvoice;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }

}