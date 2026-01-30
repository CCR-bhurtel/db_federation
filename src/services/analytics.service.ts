// =============================================
// ANALYTICS SERVICE - Federated Data Queries
// =============================================
// This service demonstrates the POWER of data federation
// by joining data across PostgreSQL, MySQL, and MongoDB

import { trinoService } from './trino.service';
import {
  CrossDatabaseJoinResult,
  CustomerAnalytics,
  ProductPerformance,
  SalesAnalytics,
} from '../types';

export class AnalyticsService {
  /**
   * =============================================
   * FEDERATED QUERY #1: Complete Order Details
   * =============================================
   * This query JOINs data from ALL THREE databases:
   * - Customer info from MongoDB (mongodb.customers_db.customers)
   * - Order data from PostgreSQL (postgresql.public.orders)
   * - Product info from MySQL (mysql.products_db.products)
   *
   * WITHOUT federation, you'd need:
   * 1. Query MongoDB for customer
   * 2. Query PostgreSQL for orders
   * 3. Query MySQL for product details
   * 4. Join them in application code
   *
   * WITH federation (Trino), it's a single SQL query!
   */
  async getCompleteOrderDetails(limit: number = 50): Promise<CrossDatabaseJoinResult[]> {
    const sql = `
      SELECT
        c.customer_id,
        CONCAT(c.first_name, ' ', c.last_name) as customer_name,
        c.loyalty_tier,
        p.name as product_name,
        p.brand,
        cat.name as category,
        oi.quantity,
        CAST(oi.quantity * oi.unit_price * (1 - oi.discount_percent/100) AS DECIMAL(10,2)) as total_price,
        CAST(o.order_date AS VARCHAR) as order_date
      FROM postgresql.public.orders o
      JOIN postgresql.public.order_items oi ON o.order_id = oi.order_id
      JOIN mysql.products_db.products p ON oi.product_id = p.product_id
      JOIN mysql.products_db.categories cat ON p.category_id = cat.category_id
      JOIN mongodb.customers_db.customers c ON o.customer_id = c.customer_id
      ORDER BY o.order_date DESC
      LIMIT ${limit}
    `;

    return trinoService.query<CrossDatabaseJoinResult>(sql);
  }

  /**
   * =============================================
   * FEDERATED QUERY #2: Customer Analytics
   * =============================================
   * Combines customer profile data (MongoDB) with
   * their purchase history (PostgreSQL + MySQL)
   */
  async getCustomerAnalytics(): Promise<CustomerAnalytics[]> {
    const sql = `
      SELECT
        c.customer_id,
        CONCAT(c.first_name, ' ', c.last_name) as customer_name,
        c.loyalty_tier,
        COUNT(DISTINCT o.order_id) as total_orders,
        COALESCE(SUM(o.total_amount), 0) as total_spent,
        COALESCE(AVG(o.total_amount), 0) as avg_order_value,
        c.lifetime_value
      FROM mongodb.customers_db.customers c
      LEFT JOIN postgresql.public.orders o ON c.customer_id = o.customer_id
      GROUP BY c.customer_id, c.first_name, c.last_name, c.loyalty_tier, c.lifetime_value
      ORDER BY total_spent DESC
    `;

    return trinoService.query<CustomerAnalytics>(sql);
  }

  /**
   * =============================================
   * FEDERATED QUERY #3: Product Performance
   * =============================================
   * Combines product catalog (MySQL) with
   * sales data (PostgreSQL) for performance metrics
   */
  async getProductPerformance(): Promise<ProductPerformance[]> {
    const sql = `
      SELECT
        p.product_id,
        p.name as product_name,
        cat.name as category,
        p.brand,
        p.price,
        COALESCE(SUM(oi.quantity), 0) as total_sold,
        COALESCE(SUM(oi.quantity * oi.unit_price), 0) as total_revenue,
        pr.avg_rating,
        pr.review_count,
        p.stock_quantity
      FROM mysql.products_db.products p
      JOIN mysql.products_db.categories cat ON p.category_id = cat.category_id
      LEFT JOIN mysql.products_db.product_ratings pr ON p.product_id = pr.product_id
      LEFT JOIN postgresql.public.order_items oi ON p.product_id = oi.product_id
      GROUP BY p.product_id, p.name, cat.name, p.brand, p.price,
               pr.avg_rating, pr.review_count, p.stock_quantity
      ORDER BY total_revenue DESC
    `;

    return trinoService.query<ProductPerformance>(sql);
  }

  /**
   * =============================================
   * FEDERATED QUERY #4: Sales by Customer Segment
   * =============================================
   * Analyzes sales patterns by customer loyalty tier
   * MongoDB (segments) + PostgreSQL (sales)
   */
  async getSalesByLoyaltyTier(): Promise<any[]> {
    const sql = `
      SELECT
        c.loyalty_tier,
        COUNT(DISTINCT c.customer_id) as customer_count,
        COUNT(DISTINCT o.order_id) as total_orders,
        COALESCE(SUM(o.total_amount), 0) as total_revenue,
        COALESCE(AVG(o.total_amount), 0) as avg_order_value
      FROM mongodb.customers_db.customers c
      LEFT JOIN postgresql.public.orders o ON c.customer_id = o.customer_id
      GROUP BY c.loyalty_tier
      ORDER BY total_revenue DESC
    `;

    return trinoService.query(sql);
  }

  /**
   * =============================================
   * FEDERATED QUERY #5: Category Performance with Customer Demographics
   * =============================================
   * Complex analytics joining all three databases
   * to understand which categories perform best by region
   */
  async getCategoryPerformanceByRegion(): Promise<any[]> {
    const sql = `
      SELECT
        cat.name as category,
        COUNT(DISTINCT o.order_id) as order_count,
        SUM(oi.quantity) as units_sold,
        SUM(oi.quantity * oi.unit_price) as revenue
      FROM mysql.products_db.categories cat
      JOIN mysql.products_db.products p ON cat.category_id = p.category_id
      JOIN postgresql.public.order_items oi ON p.product_id = oi.product_id
      JOIN postgresql.public.orders o ON oi.order_id = o.order_id
      JOIN mongodb.customers_db.customers c ON o.customer_id = c.customer_id
      GROUP BY cat.name
      ORDER BY revenue DESC
    `;

    return trinoService.query(sql);
  }

  /**
   * =============================================
   * FEDERATED QUERY #6: Top Products by Customer Tier
   * =============================================
   * What products do Gold/Silver/Bronze customers buy?
   */
  async getTopProductsByLoyaltyTier(): Promise<any[]> {
    const sql = `
      SELECT
        c.loyalty_tier,
        p.name as product_name,
        p.brand,
        SUM(oi.quantity) as quantity_sold,
        SUM(oi.quantity * oi.unit_price) as revenue
      FROM mongodb.customers_db.customers c
      JOIN postgresql.public.orders o ON c.customer_id = o.customer_id
      JOIN postgresql.public.order_items oi ON o.order_id = oi.order_id
      JOIN mysql.products_db.products p ON oi.product_id = p.product_id
      GROUP BY c.loyalty_tier, p.name, p.brand
      ORDER BY c.loyalty_tier, revenue DESC
    `;

    return trinoService.query(sql);
  }

  /**
   * =============================================
   * FEDERATED QUERY #7: Revenue Trends
   * =============================================
   * Daily revenue with customer and product breakdown
   */
  async getRevenueTrends(): Promise<any[]> {
    const sql = `
      SELECT
        CAST(o.order_date AS DATE) as sale_date,
        COUNT(DISTINCT o.order_id) as order_count,
        COUNT(DISTINCT o.customer_id) as unique_customers,
        SUM(o.total_amount) as daily_revenue
      FROM postgresql.public.orders o
      WHERE o.status IN ('completed', 'shipped')
      GROUP BY CAST(o.order_date AS DATE)
      ORDER BY sale_date
    `;

    return trinoService.query(sql);
  }

  /**
   * =============================================
   * RAW FEDERATED QUERY
   * =============================================
   * Execute any custom federated query
   * Use with caution - for advanced users
   */
  async executeCustomQuery(sql: string): Promise<any[]> {
    // Basic SQL injection prevention
    const forbidden = ['DROP', 'DELETE', 'TRUNCATE', 'ALTER', 'CREATE', 'INSERT', 'UPDATE'];
    const upperSql = sql.toUpperCase();

    for (const keyword of forbidden) {
      if (upperSql.includes(keyword)) {
        throw new Error(`Forbidden SQL keyword: ${keyword}`);
      }
    }

    return trinoService.query(sql);
  }
}

export const analyticsService = new AnalyticsService();
