// =============================================
// DATA FEDERATION LEARNING PROJECT
// =============================================
// Express TypeScript API demonstrating data federation
// using Trino to query PostgreSQL, MySQL, and MongoDB

import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import analyticsRoutes from './routes/analytics.routes';
import healthRoutes from './routes/health.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/analytics', analyticsRoutes);
app.use('/api/health', healthRoutes);

// Root endpoint with API documentation
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'Data Federation Learning API',
    version: '1.0.0',
    description: 'Learn data federation with Trino, Express, and multiple databases',

    federation_concept: {
      explanation: 'Data federation allows querying multiple databases through a single interface',
      how_it_works: [
        '1. Trino acts as a federation engine (query coordinator)',
        '2. Each database has a "catalog" configured in Trino',
        '3. You write SQL that references tables as: catalog.schema.table',
        '4. Trino translates and executes queries on each database',
        '5. Results are combined and returned as a single result set',
      ],
      example_federated_query: `
        SELECT c.name, o.total, p.product_name
        FROM mongodb.customers_db.customers c
        JOIN postgresql.public.orders o ON c.customer_id = o.customer_id
        JOIN mysql.products_db.products p ON o.product_id = p.product_id
      `,
    },

    databases: {
      postgresql: {
        catalog: 'postgresql',
        schema: 'public',
        tables: ['orders', 'order_items', 'daily_sales_metrics'],
        purpose: 'Transactional sales data',
      },
      mysql: {
        catalog: 'mysql',
        schema: 'products_db',
        tables: ['products', 'categories', 'product_ratings', 'inventory_log'],
        purpose: 'Product catalog and inventory',
      },
      mongodb: {
        catalog: 'mongodb',
        schema: 'customers_db',
        collections: ['customers', 'customer_segments'],
        purpose: 'Customer profiles and behavior',
      },
    },

    endpoints: {
      health: {
        'GET /api/health': 'Check health of all services',
      },
      analytics: {
        'GET /api/analytics/complete-orders': 'Federated query: Orders with customer & product details',
        'GET /api/analytics/customers': 'Customer analytics with purchase history',
        'GET /api/analytics/products': 'Product performance metrics',
        'GET /api/analytics/loyalty-tiers': 'Sales by customer loyalty tier',
        'GET /api/analytics/category-performance': 'Category performance analysis',
        'GET /api/analytics/products-by-tier': 'Top products by loyalty tier',
        'GET /api/analytics/revenue-trends': 'Daily revenue trends',
        'GET /api/analytics/schema': 'View all available tables in Trino',
        'POST /api/analytics/query': 'Execute custom federated SQL query',
      },
    },

    trino_web_ui: 'http://localhost:8080',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🚀 Data Federation Learning API                             ║
║                                                               ║
║   Server running on: http://localhost:${PORT}                    ║
║   Trino Web UI:      http://localhost:8080                    ║
║                                                               ║
║   Databases:                                                  ║
║   • PostgreSQL (sales)    - postgresql.public.*               ║
║   • MySQL (products)      - mysql.products_db.*               ║
║   • MongoDB (customers)   - mongodb.customers_db.*            ║
║                                                               ║
║   Try: curl http://localhost:3000/api/analytics/schema        ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});

export default app;
