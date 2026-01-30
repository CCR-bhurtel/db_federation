// =============================================
// TYPE DEFINITIONS
// =============================================

export interface TrinoQueryResult {
  columns: Array<{ name: string; type: string }>;
  data: any[][];
}

export interface FederatedCustomerOrder {
  customer_id: string;
  customer_name: string;
  email: string;
  loyalty_tier: string;
  order_id: number;
  order_date: string;
  total_amount: number;
  product_name: string;
  product_category: string;
  quantity: number;
}

export interface CustomerAnalytics {
  customer_id: string;
  customer_name: string;
  loyalty_tier: string;
  total_orders: number;
  total_spent: number;
  avg_order_value: number;
  favorite_category: string;
  lifetime_value: number;
}

export interface ProductPerformance {
  product_id: number;
  product_name: string;
  category: string;
  brand: string;
  price: number;
  total_sold: number;
  total_revenue: number;
  avg_rating: number;
  review_count: number;
  stock_quantity: number;
}

export interface SalesAnalytics {
  period: string;
  total_orders: number;
  total_revenue: number;
  unique_customers: number;
  avg_order_value: number;
  top_product: string;
  top_category: string;
}

export interface CrossDatabaseJoinResult {
  customer_id: string;
  customer_name: string;
  city: string;
  loyalty_tier: string;
  product_name: string;
  brand: string;
  category: string;
  quantity: number;
  total_price: number;
  order_date: string;
}

export interface HealthStatus {
  status: string;
  databases: {
    trino: boolean;
    postgres: boolean;
    mysql: boolean;
    mongodb: boolean;
  };
  timestamp: string;
}
