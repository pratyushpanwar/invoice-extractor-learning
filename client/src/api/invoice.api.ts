import api from './axios';
import type { Invoice, ApiResponse } from '../types/invoice';

export async function getInvoiceById(id: string): Promise<Invoice>{
    const response = await api.get<ApiResponse<Invoice>>(`/invoices/${id}`);
    
    return response.data.data;

}

export async function getInvoices(): Promise<Invoice[]>{
    const response = await api.get<ApiResponse<Invoice[]>>(`/invoices`);

    return response.data.data;
}