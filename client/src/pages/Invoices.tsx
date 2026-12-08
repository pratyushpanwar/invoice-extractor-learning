import { useEffect, useState } from "react";
import type { Invoice } from "../types/invoice";
import { getInvoices } from "../api/invoice.api";

export function Invoices(){
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            try {
                const allInvoices: Invoice[] = await getInvoices();
                setInvoices(allInvoices);
            } catch {
                setError("Failed to fetch invoices");
            } finally {
                setLoading(false)
            }
        })();

    }, []);


    if (loading) return <div>Loading invoices...</div>;
    if (error) return <div>Error: {error}</div>;
    if (invoices.length === 0) return <p>No invoices found.</p>;
    return (
    <ul>
        {invoices.map((invoice) => (
        <li key={invoice.id}>
            Vendor: {invoice.vendor} Total: {invoice.total}
        </li>
        ))}
    </ul>
);
            
        

}