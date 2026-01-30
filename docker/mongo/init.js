// =============================================
// MONGODB - CUSTOMERS DATABASE
// =============================================
// Stores customer profiles with rich behavioral data
// This data will be federated with sales and product data

// Switch to customers database
db = db.getSiblingDB('customers_db');

// Create customers collection with rich profile data
db.createCollection('customers');

// Insert customer documents
db.customers.insertMany([
  {
    customer_id: 'cust_001',
    email: 'john.doe@email.com',
    first_name: 'John',
    last_name: 'Doe',
    phone: '+1-555-0101',
    created_at: new Date('2023-06-15'),
    loyalty_tier: 'gold',
    lifetime_value: 1250.50,
    preferences: {
      categories: ['Electronics', 'Audio'],
      communication: { email: true, sms: false, push: true },
      preferred_payment: 'credit_card'
    },
    demographics: {
      age_group: '25-34',
      location: { city: 'New York', state: 'NY', country: 'USA' }
    },
    behavior: {
      avg_session_duration_mins: 12.5,
      pages_per_session: 8,
      cart_abandonment_rate: 0.15,
      last_login: new Date('2024-01-20')
    }
  },
  {
    customer_id: 'cust_002',
    email: 'jane.smith@email.com',
    first_name: 'Jane',
    last_name: 'Smith',
    phone: '+1-555-0102',
    created_at: new Date('2023-08-22'),
    loyalty_tier: 'silver',
    lifetime_value: 890.00,
    preferences: {
      categories: ['Smart Home', 'Accessories'],
      communication: { email: true, sms: true, push: false },
      preferred_payment: 'paypal'
    },
    demographics: {
      age_group: '35-44',
      location: { city: 'Los Angeles', state: 'CA', country: 'USA' }
    },
    behavior: {
      avg_session_duration_mins: 8.2,
      pages_per_session: 5,
      cart_abandonment_rate: 0.25,
      last_login: new Date('2024-01-23')
    }
  },
  {
    customer_id: 'cust_003',
    email: 'bob.wilson@email.com',
    first_name: 'Bob',
    last_name: 'Wilson',
    phone: '+1-555-0103',
    created_at: new Date('2023-03-10'),
    loyalty_tier: 'platinum',
    lifetime_value: 3500.00,
    preferences: {
      categories: ['Computers', 'Gaming'],
      communication: { email: true, sms: false, push: true },
      preferred_payment: 'credit_card'
    },
    demographics: {
      age_group: '25-34',
      location: { city: 'Chicago', state: 'IL', country: 'USA' }
    },
    behavior: {
      avg_session_duration_mins: 22.0,
      pages_per_session: 15,
      cart_abandonment_rate: 0.08,
      last_login: new Date('2024-01-19')
    }
  },
  {
    customer_id: 'cust_004',
    email: 'alice.johnson@email.com',
    first_name: 'Alice',
    last_name: 'Johnson',
    phone: '+1-555-0104',
    created_at: new Date('2023-11-05'),
    loyalty_tier: 'gold',
    lifetime_value: 1750.00,
    preferences: {
      categories: ['Computers', 'Electronics'],
      communication: { email: false, sms: true, push: true },
      preferred_payment: 'credit_card'
    },
    demographics: {
      age_group: '45-54',
      location: { city: 'Houston', state: 'TX', country: 'USA' }
    },
    behavior: {
      avg_session_duration_mins: 15.3,
      pages_per_session: 10,
      cart_abandonment_rate: 0.12,
      last_login: new Date('2024-01-21')
    }
  },
  {
    customer_id: 'cust_005',
    email: 'charlie.brown@email.com',
    first_name: 'Charlie',
    last_name: 'Brown',
    phone: '+1-555-0105',
    created_at: new Date('2024-01-02'),
    loyalty_tier: 'bronze',
    lifetime_value: 280.00,
    preferences: {
      categories: ['Accessories'],
      communication: { email: true, sms: false, push: false },
      preferred_payment: 'debit_card'
    },
    demographics: {
      age_group: '18-24',
      location: { city: 'Phoenix', state: 'AZ', country: 'USA' }
    },
    behavior: {
      avg_session_duration_mins: 5.5,
      pages_per_session: 4,
      cart_abandonment_rate: 0.35,
      last_login: new Date('2024-01-22')
    }
  },
  {
    customer_id: 'cust_006',
    email: 'diana.miller@email.com',
    first_name: 'Diana',
    last_name: 'Miller',
    phone: '+1-555-0106',
    created_at: new Date('2023-09-18'),
    loyalty_tier: 'silver',
    lifetime_value: 650.00,
    preferences: {
      categories: ['Smart Home', 'Kitchen'],
      communication: { email: true, sms: true, push: true },
      preferred_payment: 'paypal'
    },
    demographics: {
      age_group: '35-44',
      location: { city: 'Seattle', state: 'WA', country: 'USA' }
    },
    behavior: {
      avg_session_duration_mins: 10.0,
      pages_per_session: 7,
      cart_abandonment_rate: 0.20,
      last_login: new Date('2024-01-20')
    }
  },
  {
    customer_id: 'cust_007',
    email: 'edward.davis@email.com',
    first_name: 'Edward',
    last_name: 'Davis',
    phone: '+1-555-0107',
    created_at: new Date('2023-07-30'),
    loyalty_tier: 'gold',
    lifetime_value: 1100.00,
    preferences: {
      categories: ['Computers', 'Audio'],
      communication: { email: true, sms: false, push: true },
      preferred_payment: 'credit_card'
    },
    demographics: {
      age_group: '25-34',
      location: { city: 'Denver', state: 'CO', country: 'USA' }
    },
    behavior: {
      avg_session_duration_mins: 18.5,
      pages_per_session: 12,
      cart_abandonment_rate: 0.10,
      last_login: new Date('2024-01-21')
    }
  },
  {
    customer_id: 'cust_008',
    email: 'fiona.garcia@email.com',
    first_name: 'Fiona',
    last_name: 'Garcia',
    phone: '+1-555-0108',
    created_at: new Date('2023-12-01'),
    loyalty_tier: 'silver',
    lifetime_value: 750.00,
    preferences: {
      categories: ['Audio', 'Accessories'],
      communication: { email: true, sms: true, push: false },
      preferred_payment: 'credit_card'
    },
    demographics: {
      age_group: '25-34',
      location: { city: 'Boston', state: 'MA', country: 'USA' }
    },
    behavior: {
      avg_session_duration_mins: 9.8,
      pages_per_session: 6,
      cart_abandonment_rate: 0.18,
      last_login: new Date('2024-01-22')
    }
  }
]);

// Create schema collection for Trino MongoDB connector
// This helps Trino understand the document structure
db.createCollection('_schema');

db.getCollection('_schema').insertOne({
  table: 'customers',
  fields: [
    { name: 'customer_id', type: 'VARCHAR', hidden: false },
    { name: 'email', type: 'VARCHAR', hidden: false },
    { name: 'first_name', type: 'VARCHAR', hidden: false },
    { name: 'last_name', type: 'VARCHAR', hidden: false },
    { name: 'loyalty_tier', type: 'VARCHAR', hidden: false },
    { name: 'lifetime_value', type: 'DOUBLE', hidden: false }
  ]
});

// Create customer_segments collection for analytics
db.createCollection('customer_segments');

db.customer_segments.insertMany([
  {
    segment_id: 'seg_high_value',
    name: 'High Value Customers',
    description: 'Customers with lifetime value > $1000',
    criteria: { lifetime_value: { $gt: 1000 } },
    customer_count: 4,
    avg_lifetime_value: 1900.13,
    created_at: new Date('2024-01-01')
  },
  {
    segment_id: 'seg_at_risk',
    name: 'At Risk Customers',
    description: 'Customers with high cart abandonment rate',
    criteria: { 'behavior.cart_abandonment_rate': { $gt: 0.25 } },
    customer_count: 1,
    avg_lifetime_value: 280.00,
    created_at: new Date('2024-01-01')
  },
  {
    segment_id: 'seg_engaged',
    name: 'Highly Engaged',
    description: 'Customers with high session duration',
    criteria: { 'behavior.avg_session_duration_mins': { $gt: 15 } },
    customer_count: 3,
    avg_lifetime_value: 2116.67,
    created_at: new Date('2024-01-01')
  }
]);

// Create indexes
db.customers.createIndex({ customer_id: 1 }, { unique: true });
db.customers.createIndex({ loyalty_tier: 1 });
db.customers.createIndex({ 'demographics.location.state': 1 });

print('MongoDB initialization complete!');
