export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  min_stock: number;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
}

export interface Supplier {
  id: number;
  name: string;
  phone: string;
}

export interface Invoice {
  id: number;
  type: 'sales' | 'purchase';
  customer_id?: number;
  supplier_id?: number;
  customer_name?: string;
  supplier_name?: string;
  date: string;
  total: number;
  status: string;
}

export interface InvoiceItem {
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface DashboardSummary {
  totalSales: number;
  totalPurchases: number;
  stockValue: number;
  lowStockCount: number;
}
