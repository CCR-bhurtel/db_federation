-- =============================================
-- MYSQL - PRODUCTS DATABASE
-- =============================================
-- Stores product catalog: categories and products
-- This data will be federated with sales and customer data

-- Categories table
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_category_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id INT,
    price DECIMAL(10, 2) NOT NULL,
    cost DECIMAL(10, 2),
    stock_quantity INT DEFAULT 0,
    sku VARCHAR(50) UNIQUE,
    brand VARCHAR(100),
    weight_kg DECIMAL(5, 2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

-- Product reviews summary (aggregated from external source)
CREATE TABLE product_ratings (
    product_id INT PRIMARY KEY,
    avg_rating DECIMAL(3, 2),
    review_count INT,
    five_star_count INT,
    one_star_count INT,
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

-- Inventory movements for analytics
CREATE TABLE inventory_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT,
    movement_type ENUM('restock', 'sale', 'return', 'adjustment'),
    quantity INT,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

-- Insert categories
INSERT INTO categories (name, description, parent_category_id) VALUES
('Electronics', 'Electronic devices and accessories', NULL),
('Computers', 'Laptops, desktops, and accessories', 1),
('Audio', 'Headphones, speakers, and audio equipment', 1),
('Accessories', 'Electronic accessories and peripherals', 1),
('Home & Living', 'Home appliances and decor', NULL),
('Kitchen', 'Kitchen appliances and tools', 5),
('Smart Home', 'Smart home devices', 5);

-- Insert products
INSERT INTO products (name, description, category_id, price, cost, stock_quantity, sku, brand, weight_kg) VALUES
('Wireless Headphones Pro', 'Premium noise-canceling wireless headphones', 3, 249.99, 120.00, 150, 'WHP-001', 'SoundMax', 0.35),
('UltraBook Laptop 15"', 'High-performance laptop with 16GB RAM', 2, 599.00, 350.00, 45, 'UBL-015', 'TechPro', 1.80),
('Smart Speaker Mini', 'Voice-controlled smart speaker', 7, 149.50, 65.00, 200, 'SSM-001', 'SmartLife', 0.45),
('Gaming Laptop Elite', 'Professional gaming laptop with RTX graphics', 2, 1299.99, 850.00, 25, 'GLE-001', 'GameMaster', 2.50),
('USB-C Hub 7-in-1', 'Multi-port USB-C hub with HDMI', 4, 24.99, 8.00, 500, 'UCH-007', 'ConnectPlus', 0.12),
('Mechanical Keyboard RGB', 'Gaming mechanical keyboard with RGB lighting', 4, 89.99, 35.00, 120, 'MKR-001', 'KeyTech', 0.95),
('Portable Charger 20000mAh', 'High-capacity portable power bank', 4, 79.99, 25.00, 300, 'PC-200', 'PowerMax', 0.40),
('Wireless Earbuds Sport', 'Waterproof wireless earbuds for sports', 3, 199.99, 80.00, 180, 'WES-001', 'SoundMax', 0.05),
('Monitor Stand Adjustable', 'Ergonomic adjustable monitor stand', 4, 299.00, 95.00, 75, 'MSA-001', 'ErgoDesk', 3.20),
('Smart Thermostat', 'WiFi-enabled smart thermostat', 7, 199.99, 90.00, 60, 'STH-001', 'SmartLife', 0.25);

-- Insert product ratings
INSERT INTO product_ratings VALUES
(1, 4.7, 1250, 890, 25),
(2, 4.5, 520, 350, 15),
(3, 4.3, 2100, 1400, 85),
(4, 4.8, 180, 145, 3),
(5, 4.2, 3500, 2100, 150),
(6, 4.6, 890, 620, 20),
(7, 4.4, 1560, 980, 45),
(8, 4.5, 720, 480, 18),
(9, 4.1, 210, 120, 12),
(10, 4.6, 340, 250, 8);

-- Insert inventory movements
INSERT INTO inventory_log (product_id, movement_type, quantity) VALUES
(1, 'restock', 200), (1, 'sale', -50),
(2, 'restock', 60), (2, 'sale', -15),
(3, 'restock', 250), (3, 'sale', -50),
(4, 'restock', 30), (4, 'sale', -5),
(5, 'restock', 600), (5, 'sale', -100),
(6, 'restock', 150), (6, 'sale', -30),
(7, 'restock', 350), (7, 'sale', -50),
(8, 'restock', 200), (8, 'sale', -20),
(9, 'restock', 100), (9, 'sale', -25),
(10, 'restock', 80), (10, 'sale', -20);

-- Create indexes
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_brand ON products(brand);
CREATE INDEX idx_inventory_product ON inventory_log(product_id);
