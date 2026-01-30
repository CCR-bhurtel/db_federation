// =============================================
// HEALTH CHECK ROUTES
// =============================================

import { Router, Request, Response } from 'express';
import { trinoService } from '../services/trino.service';
import { Pool } from 'pg';
import mysql from 'mysql2/promise';
import { MongoClient } from 'mongodb';

const router = Router();

/**
 * GET /api/health
 * Returns health status of all services
 */
router.get('/', async (req: Request, res: Response) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    databases: {
      trino: false,
      postgres: false,
      mysql: false,
      mongodb: false,
    },
  };

  // Check Trino
  try {
    health.databases.trino = await trinoService.isHealthy();
  } catch {
    health.databases.trino = false;
  }

  // Check PostgreSQL
  try {
    const pgPool = new Pool({
      host: process.env.POSTGRES_HOST || 'localhost',
      port: 5432,
      user: 'federation',
      password: 'federation123',
      database: 'sales_db',
    });
    await pgPool.query('SELECT 1');
    await pgPool.end();
    health.databases.postgres = true;
  } catch {
    health.databases.postgres = false;
  }

  // Check MySQL
  try {
    const mysqlConn = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      port: 3306,
      user: 'federation',
      password: 'federation123',
      database: 'products_db',
    });
    await mysqlConn.query('SELECT 1');
    await mysqlConn.end();
    health.databases.mysql = true;
  } catch {
    health.databases.mysql = false;
  }

  // Check MongoDB
  try {
    const mongoClient = new MongoClient(
      `mongodb://federation:federation123@${process.env.MONGO_HOST || 'localhost'}:27017/`
    );
    await mongoClient.connect();
    await mongoClient.db('customers_db').command({ ping: 1 });
    await mongoClient.close();
    health.databases.mongodb = true;
  } catch {
    health.databases.mongodb = false;
  }

  // Overall status
  const allHealthy = Object.values(health.databases).every((v) => v);
  health.status = allHealthy ? 'healthy' : 'degraded';

  const statusCode = allHealthy ? 200 : 503;
  res.status(statusCode).json(health);
});

export default router;
