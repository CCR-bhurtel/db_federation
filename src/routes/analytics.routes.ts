// =============================================
// ANALYTICS ROUTES - API Endpoints
// =============================================

import { Router, Request, Response } from 'express';
import { analyticsService } from '../services/analytics.service';
import { trinoService } from '../services/trino.service';

const router = Router();

/**
 * GET /api/analytics/complete-orders
 * Returns order details with customer and product info from all 3 databases
 */
router.get('/complete-orders', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const data = await analyticsService.getCompleteOrderDetails(limit);

    res.json({
      success: true,
      description: 'Federated query joining PostgreSQL (orders), MySQL (products), and MongoDB (customers)',
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/analytics/customers
 * Returns customer analytics with purchase history
 */
router.get('/customers', async (req: Request, res: Response) => {
  try {
    const data = await analyticsService.getCustomerAnalytics();

    res.json({
      success: true,
      description: 'Customer analytics combining MongoDB profiles with PostgreSQL orders',
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/analytics/products
 * Returns product performance metrics
 */
router.get('/products', async (req: Request, res: Response) => {
  try {
    const data = await analyticsService.getProductPerformance();

    res.json({
      success: true,
      description: 'Product performance combining MySQL catalog with PostgreSQL sales data',
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/analytics/loyalty-tiers
 * Returns sales breakdown by customer loyalty tier
 */
router.get('/loyalty-tiers', async (req: Request, res: Response) => {
  try {
    const data = await analyticsService.getSalesByLoyaltyTier();

    res.json({
      success: true,
      description: 'Sales analysis by loyalty tier (MongoDB segments + PostgreSQL orders)',
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/analytics/category-performance
 * Returns category performance by customer region
 */
router.get('/category-performance', async (req: Request, res: Response) => {
  try {
    const data = await analyticsService.getCategoryPerformanceByRegion();

    res.json({
      success: true,
      description: 'Category performance (all 3 databases)',
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/analytics/products-by-tier
 * Returns top products purchased by each loyalty tier
 */
router.get('/products-by-tier', async (req: Request, res: Response) => {
  try {
    const data = await analyticsService.getTopProductsByLoyaltyTier();

    res.json({
      success: true,
      description: 'Product preferences by customer loyalty tier',
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/analytics/revenue-trends
 * Returns daily revenue trends
 */
router.get('/revenue-trends', async (req: Request, res: Response) => {
  try {
    const data = await analyticsService.getRevenueTrends();

    res.json({
      success: true,
      description: 'Daily revenue trends from PostgreSQL orders',
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/analytics/query
 * Execute a custom federated query (read-only)
 */
router.post('/query', async (req: Request, res: Response) => {
  try {
    const { sql } = req.body;

    if (!sql) {
      return res.status(400).json({
        success: false,
        error: 'SQL query is required',
      });
    }

    const data = await analyticsService.executeCustomQuery(sql);

    res.json({
      success: true,
      description: 'Custom federated query result',
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/analytics/schema
 * Returns available catalogs, schemas, and tables in Trino
 */
router.get('/schema', async (req: Request, res: Response) => {
  try {
    const catalogs = await trinoService.getCatalogs();

    const schema: any = {};

    for (const catalog of catalogs) {
      // Skip system catalogs
      if (catalog === 'system' || catalog === 'jmx') continue;

      try {
        const schemas = await trinoService.getSchemas(catalog);
        schema[catalog] = {};

        for (const schemaName of schemas) {
          // Skip information_schema
          if (schemaName === 'information_schema') continue;

          try {
            const tables = await trinoService.getTables(catalog, schemaName);
            schema[catalog][schemaName] = tables;
          } catch {
            schema[catalog][schemaName] = ['Error fetching tables'];
          }
        }
      } catch {
        schema[catalog] = { error: 'Error fetching schemas' };
      }
    }

    res.json({
      success: true,
      description: 'Available data sources in Trino federation',
      schema,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
