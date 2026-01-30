-- =============================================
-- POSTGRESQL - SALES DATABASE
-- =============================================
-- Stores transactional sales data: orders and order items
-- This data will be federated with product and customer data

-- Orders table
CREATE TABLE orders (
    order_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,  -- References MongoDB customers
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'pending',
    total_amount DECIMAL(10, 2),
    shipping_address TEXT,
    payment_method VARCHAR(50)
);

-- Order items table
CREATE TABLE order_items (
    item_id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(order_id),
    product_id INTEGER NOT NULL,  -- References MySQL products
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0
);

-- Sales metrics table (for analytics)
CREATE TABLE daily_sales_metrics (
    metric_date DATE PRIMARY KEY,
    total_orders INTEGER,
    total_revenue DECIMAL(12, 2),
    avg_order_value DECIMAL(10, 2),
    unique_customers INTEGER
);

-- Insert sample orders
INSERT INTO orders (customer_id, order_date, status, total_amount, shipping_address, payment_method) VALUES
('cust_001', '2024-01-15 10:30:00', 'completed', 299.99, '123 Main St, NYC', 'credit_card'),
('cust_002', '2024-01-15 14:22:00', 'completed', 149.50, '456 Oak Ave, LA', 'paypal'),
('cust_003', '2024-01-16 09:15:00', 'completed', 599.00, '789 Pine Rd, Chicago', 'credit_card'),
('cust_001', '2024-01-17 16:45:00', 'completed', 89.99, '123 Main St, NYC', 'credit_card'),
('cust_004', '2024-01-18 11:00:00', 'shipped', 1299.99, '321 Elm St, Houston', 'credit_card'),
('cust_002', '2024-01-18 13:30:00', 'completed', 249.00, '456 Oak Ave, LA', 'paypal'),
('cust_005', '2024-01-19 08:20:00', 'completed', 79.99, '654 Maple Dr, Phoenix', 'debit_card'),
('cust_003', '2024-01-19 15:10:00', 'processing', 449.50, '789 Pine Rd, Chicago', 'credit_card'),
('cust_006', '2024-01-20 12:00:00', 'completed', 199.99, '987 Cedar Ln, Seattle', 'paypal'),
('cust_001', '2024-01-20 17:30:00', 'completed', 349.99, '123 Main St, NYC', 'credit_card'),
('cust_007', '2024-01-21 09:45:00', 'shipped', 899.00, '147 Birch Blvd, Denver', 'credit_card'),
('cust_004', '2024-01-21 14:20:00', 'completed', 129.99, '321 Elm St, Houston', 'debit_card'),
('cust_008', '2024-01-22 10:10:00', 'completed', 549.99, '258 Spruce Way, Boston', 'credit_card'),
('cust_005', '2024-01-22 16:00:00', 'pending', 199.50, '654 Maple Dr, Phoenix', 'paypal'),
('cust_002', '2024-01-23 11:30:00', 'completed', 399.99, '456 Oak Ave, LA', 'credit_card');

-- Insert order items (linking to MySQL product IDs)
INSERT INTO order_items (order_id, product_id, quantity, unit_price, discount_percent) VALUES
(1, 1, 1, 249.99, 0), (1, 5, 2, 24.99, 0),
(2, 3, 1, 149.50, 0),
(3, 2, 1, 599.00, 0),
(4, 6, 1, 89.99, 0),
(5, 4, 1, 1299.99, 0),
(6, 1, 1, 249.00, 0),
(7, 7, 1, 79.99, 0),
(8, 3, 2, 149.50, 10), (8, 5, 3, 24.99, 0),
(9, 8, 1, 199.99, 0),
(10, 1, 1, 249.99, 0), (10, 6, 1, 89.99, 10),
(11, 2, 1, 599.00, 0), (11, 9, 1, 299.00, 0),
(12, 7, 1, 79.99, 0), (12, 5, 2, 24.99, 0),
(13, 4, 1, 1299.99, 50), (13, 10, 1, 199.99, 0),
(14, 8, 1, 199.50, 0),
(15, 2, 1, 599.00, 30), (15, 5, 1, 24.99, 0);

-- Insert daily metrics
INSERT INTO daily_sales_metrics VALUES
('2024-01-15', 2, 449.49, 224.75, 2),
('2024-01-16', 1, 599.00, 599.00, 1),
('2024-01-17', 1, 89.99, 89.99, 1),
('2024-01-18', 2, 1548.99, 774.50, 2),
('2024-01-19', 2, 529.49, 264.75, 2),
('2024-01-20', 2, 549.98, 275.00, 2),
('2024-01-21', 2, 1028.99, 514.50, 2),
('2024-01-22', 2, 749.49, 374.75, 2),
('2024-01-23', 1, 399.99, 399.99, 1);

-- Create indexes for better query performance
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_date ON orders(order_date);
CREATE INDEX idx_order_items_product ON order_items(product_id);
