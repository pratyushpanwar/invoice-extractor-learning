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
        `SELECT
            i.id,
            i.vendor,
            i.total,
            ii.id AS item_id,
            ii.description,
            ii.quantity,
            ii.unit_price
        FROM invoices i
        LEFT JOIN invoice_items ii
            ON ii.invoice_id = i.id
        WHERE i.id = $1
            AND i.user_id = $2;`,
        [id, userId]
    );

    if (result.rows.length === 0) {
    return null;
    }

    const invoice = {
        id: result.rows[0].id,
        vendor: result.rows[0].vendor,
        total: result.rows[0].total,
        items: result.rows
            .filter((obj) => obj.item_id !== null)
            .map((obj) => ({
                id: obj.item_id,
                description: obj.description,
                quantity: obj.quantity,
                unit_price: obj.unit_price
            }))
    };
    
    return invoice;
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