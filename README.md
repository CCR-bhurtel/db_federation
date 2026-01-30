# Data Federation Learning Project

Learn data federation by building a real analytics system with **Trino**, **PostgreSQL**, **MySQL**, and **MongoDB**.

## 🎯 What is Data Federation?

**Data Federation** is an architectural pattern that provides a **unified query interface** to access data across multiple heterogeneous data sources without moving or copying the data.

```
┌─────────────────────────────────────────────────────────────────┐
│                        YOUR APPLICATION                         │
│                    (Express TypeScript API)                     │
└───────────────────────────┬─────────────────────────────────────┘
                            │ Single SQL Query
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     TRINO (Federation Engine)                   │
│                                                                 │
│  • Parses your SQL query                                        │
│  • Determines which databases to query                          │
│  • Translates SQL to native queries                             │
│  • Executes queries in parallel                                 │
│  • Joins results from different sources                         │
│  • Returns unified result set                                   │
└────────┬────────────────────┬────────────────────┬──────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   PostgreSQL    │  │      MySQL      │  │    MongoDB      │
│                 │  │                 │  │                 │
│  Sales Data     │  │  Product Data   │  │  Customer Data  │
│  • orders       │  │  • products     │  │  • customers    │
│  • order_items  │  │  • categories   │  │  • segments     │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

## 🔑 Key Concepts

### 1. Catalogs
In Trino, a **catalog** represents a connection to a data source. Each database gets its own catalog:
- `postgresql` → PostgreSQL database
- `mysql` → MySQL database
- `mongodb` → MongoDB database

### 2. Schemas
Within each catalog, **schemas** organize tables/collections:
- `postgresql.public` → PostgreSQL public schema
- `mysql.products_db` → MySQL products database
- `mongodb.customers_db` → MongoDB customers database

### 3. Federated Queries
You can JOIN data across different databases in a single query:

```sql
-- This single query touches ALL THREE databases!
SELECT
  c.first_name,           -- From MongoDB
  c.loyalty_tier,         -- From MongoDB
  p.name as product,      -- From MySQL
  p.brand,                -- From MySQL
  o.total_amount,         -- From PostgreSQL
  o.order_date            -- From PostgreSQL
FROM mongodb.customers_db.customers c
JOIN postgresql.public.orders o ON c.customer_id = o.customer_id
JOIN postgresql.public.order_items oi ON o.order_id = oi.order_id
JOIN mysql.products_db.products p ON oi.product_id = p.product_id
```

## 🚀 Quick Start

### 1. Start all services
```bash
docker-compose up -d
```

### 2. Wait for services to be healthy (especially Trino)
```bash
# Check status
docker-compose ps

# Watch Trino logs until it's ready
docker-compose logs -f trino
```

### 3. Test the API
```bash
# Check health
curl http://localhost:3000/api/health

# Get federated order details
curl http://localhost:3000/api/analytics/complete-orders

# See all available tables
curl http://localhost:3000/api/analytics/schema
```

### 4. Access Trino Web UI
Open http://localhost:8080 to see query execution details.

## 📊 API Endpoints

| Endpoint | Description | Databases Used |
|----------|-------------|----------------|
| `GET /api/health` | Health check all services | All |
| `GET /api/analytics/complete-orders` | Orders with customer & product details | PG + MySQL + Mongo |
| `GET /api/analytics/customers` | Customer analytics with purchases | Mongo + PG |
| `GET /api/analytics/products` | Product performance metrics | MySQL + PG |
| `GET /api/analytics/loyalty-tiers` | Sales by loyalty tier | Mongo + PG |
| `GET /api/analytics/category-performance` | Category analytics | All |
| `GET /api/analytics/products-by-tier` | Products by customer tier | All |
| `GET /api/analytics/revenue-trends` | Daily revenue | PG |
| `GET /api/analytics/schema` | Available tables in Trino | Trino |
| `POST /api/analytics/query` | Execute custom SQL | All |

## 🔬 How Federation Works Under the Hood

### Step 1: Query Submission
When you call `/api/analytics/complete-orders`, the API sends this SQL to Trino:

```sql
SELECT c.customer_id, p.name, o.total_amount
FROM postgresql.public.orders o
JOIN mysql.products_db.products p ON ...
JOIN mongodb.customers_db.customers c ON ...
```

### Step 2: Query Planning
Trino's query planner:
1. Parses the SQL
2. Identifies which catalogs (databases) are involved
3. Determines the optimal execution plan
4. Decides what to push down to each database

### Step 3: Distributed Execution
Trino executes queries against each database:
- Sends PostgreSQL-compatible SQL to PostgreSQL
- Sends MySQL-compatible SQL to MySQL
- Sends appropriate queries to MongoDB

### Step 4: Data Aggregation
Trino:
1. Receives results from each database
2. Performs the JOINs in memory
3. Applies any remaining filters/aggregations
4. Returns the final unified result

## 🏗️ Project Structure

```
Federation/
├── docker-compose.yml      # All services definition
├── Dockerfile              # API container
├── package.json
├── tsconfig.json
│
├── src/
│   ├── index.ts            # Express app entry point
│   ├── types/
│   │   └── index.ts        # TypeScript interfaces
│   ├── services/
│   │   ├── trino.service.ts     # Trino connection & queries
│   │   └── analytics.service.ts # Federated analytics queries
│   └── routes/
│       ├── analytics.routes.ts  # Analytics API endpoints
│       └── health.routes.ts     # Health check endpoint
│
├── trino/
│   ├── etc/
│   │   ├── config.properties    # Trino server config
│   │   ├── node.properties      # Node identification
│   │   └── jvm.config           # JVM settings
│   └── catalog/
│       ├── postgresql.properties # PostgreSQL connector
│       ├── mysql.properties      # MySQL connector
│       └── mongodb.properties    # MongoDB connector
│
└── docker/
    ├── postgres/
    │   └── init.sql        # PostgreSQL seed data
    ├── mysql/
    │   └── init.sql        # MySQL seed data
    └── mongo/
        └── init.js         # MongoDB seed data
```

## 💡 Why Use Data Federation?

### Without Federation
```javascript
// You'd need to query each database separately
const customers = await mongodb.find({ customer_id: 'cust_001' });
const orders = await postgres.query('SELECT * FROM orders WHERE customer_id = $1', ['cust_001']);
const products = await mysql.query('SELECT * FROM products WHERE product_id IN (?)', [productIds]);

// Then manually join in application code
const result = orders.map(order => ({
  ...order,
  customer: customers.find(c => c.customer_id === order.customer_id),
  products: order.items.map(item => products.find(p => p.product_id === item.product_id))
}));
```

### With Federation (Trino)
```javascript
// Single SQL query handles everything
const result = await trino.query(`
  SELECT c.*, o.*, p.*
  FROM mongodb.customers_db.customers c
  JOIN postgresql.public.orders o ON c.customer_id = o.customer_id
  JOIN mysql.products_db.products p ON o.product_id = p.product_id
  WHERE c.customer_id = 'cust_001'
`);
```

### Benefits
1. **Simplified Code**: No manual data merging
2. **Better Performance**: Trino optimizes cross-database queries
3. **Consistent Interface**: Use SQL for everything (even MongoDB!)
4. **Real-time Data**: Query live data, no ETL needed
5. **Reduced Complexity**: One query language, one connection

## 🧪 Try Custom Queries

Use the `/api/analytics/query` endpoint to experiment:

```bash
# Query MongoDB customers directly
curl -X POST http://localhost:3000/api/analytics/query \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT * FROM mongodb.customers_db.customers LIMIT 5"}'

# Query MySQL products
curl -X POST http://localhost:3000/api/analytics/query \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT * FROM mysql.products_db.products WHERE price > 100"}'

# Federated JOIN
curl -X POST http://localhost:3000/api/analytics/query \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT c.first_name, SUM(o.total_amount) as total FROM mongodb.customers_db.customers c JOIN postgresql.public.orders o ON c.customer_id = o.customer_id GROUP BY c.first_name"}'
```

## 🔧 Trino Catalog Configuration

Each catalog file in `trino/catalog/` configures a database connection:

### PostgreSQL (`postgresql.properties`)
```properties
connector.name=postgresql
connection-url=jdbc:postgresql://postgres:5432/sales_db
connection-user=federation
connection-password=federation123
```

### MySQL (`mysql.properties`)
```properties
connector.name=mysql
connection-url=jdbc:mysql://mysql:3306/products_db
connection-user=federation
connection-password=federation123
```

### MongoDB (`mongodb.properties`)
```properties
connector.name=mongodb
mongodb.connection-url=mongodb://federation:federation123@mongo:27017/
mongodb.schema-collection=_schema
```

## 📈 Data Schema

### PostgreSQL (Sales)
- **orders**: order_id, customer_id, order_date, status, total_amount
- **order_items**: item_id, order_id, product_id, quantity, unit_price
- **daily_sales_metrics**: metric_date, total_orders, total_revenue

### MySQL (Products)
- **products**: product_id, name, category_id, price, stock_quantity, brand
- **categories**: category_id, name, description
- **product_ratings**: product_id, avg_rating, review_count

### MongoDB (Customers)
- **customers**: customer_id, email, first_name, last_name, loyalty_tier, preferences, demographics, behavior

## 🛑 Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (reset data)
docker-compose down -v
```

## 📚 Learn More

- [Trino Documentation](https://trino.io/docs/current/)
- [Trino Connectors](https://trino.io/docs/current/connector.html)
- [Data Federation Patterns](https://en.wikipedia.org/wiki/Federated_database_system)
