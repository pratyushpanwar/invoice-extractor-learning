
export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: string;
}

export interface Invoice {
  id: string;
  vendor: string;
  total: string;
  items: InvoiceItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}
