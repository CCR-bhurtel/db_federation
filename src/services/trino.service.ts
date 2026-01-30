// =============================================
// TRINO SERVICE - Federation Query Engine
// =============================================
// This service connects to Trino and executes
// federated queries across multiple databases

interface TrinoConfig {
  host: string;
  port: number;
  user: string;
  catalog?: string;
  schema?: string;
}

interface TrinoResponse {
  nextUri?: string;
  data?: any[][];
  columns?: Array<{ name: string; type: string }>;
  error?: { message: string };
}

interface TrinoInfo {
  starting: boolean;
}

export class TrinoService {
  private config: TrinoConfig;
  private baseUrl: string;

  constructor() {
    this.config = {
      host: process.env.TRINO_HOST || 'localhost',
      port: parseInt(process.env.TRINO_PORT || '8080'),
      user: 'federation',
    };
    this.baseUrl = `http://${this.config.host}:${this.config.port}`;
  }

  /**
   * Execute a SQL query through Trino
   * This is where the FEDERATION magic happens!
   *
   * Trino can execute queries that span multiple databases:
   * - postgresql.public.orders (PostgreSQL)
   * - mysql.products_db.products (MySQL)
   * - mongodb.customers_db.customers (MongoDB)
   */
  async query<T = any>(sql: string): Promise<T[]> {
    try {
      // Submit query to Trino
      const submitResponse = await fetch(`${this.baseUrl}/v1/statement`, {
        method: 'POST',
        headers: {
          'X-Trino-User': this.config.user,
          'X-Trino-Source': 'federation-api',
          'Content-Type': 'text/plain',
        },
        body: sql,
      });

      if (!submitResponse.ok) {
        const error = await submitResponse.text();
        throw new Error(`Trino query submission failed: ${error}`);
      }

      let result = await submitResponse.json() as TrinoResponse;
      const allData: any[][] = [];
      let columns: Array<{ name: string; type: string }> = [];

      // Poll for results (Trino returns results incrementally)
      while (result.nextUri) {
        // Collect data from current response
        if (result.data) {
          allData.push(...result.data);
        }
        if (result.columns) {
          columns = result.columns;
        }

        // Check for errors
        if (result.error) {
          throw new Error(`Trino query error: ${result.error.message}`);
        }

        // Small delay before polling
        await new Promise(resolve => setTimeout(resolve, 100));

        // Fetch next batch
        const nextResponse = await fetch(result.nextUri, {
          headers: {
            'X-Trino-User': this.config.user,
          },
        });
        result = await nextResponse.json() as TrinoResponse;
      }

      // Collect final batch of data
      if (result.data) {
        allData.push(...result.data);
      }
      if (result.columns) {
        columns = result.columns;
      }

      // Transform array results to objects
      return allData.map(row => {
        const obj: any = {};
        columns.forEach((col, idx) => {
          obj[col.name] = row[idx];
        });
        return obj as T;
      });
    } catch (error) {
      console.error('Trino query error:', error);
      throw error;
    }
  }

  /**
   * Check if Trino is healthy
   */
  async isHealthy(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/info`);
      const info = await response.json() as TrinoInfo;
      return info.starting === false;
    } catch {
      return false;
    }
  }

  /**
   * Get available catalogs (connected databases)
   */
  async getCatalogs(): Promise<string[]> {
    const result = await this.query<{ Catalog: string }>('SHOW CATALOGS');
    return result.map(r => r.Catalog);
  }

  /**
   * Get schemas in a catalog
   */
  async getSchemas(catalog: string): Promise<string[]> {
    const result = await this.query<{ Schema: string }>(`SHOW SCHEMAS FROM ${catalog}`);
    return result.map(r => r.Schema);
  }

  /**
   * Get tables in a schema
   */
  async getTables(catalog: string, schema: string): Promise<string[]> {
    const result = await this.query<{ Table: string }>(`SHOW TABLES FROM ${catalog}.${schema}`);
    return result.map(r => r.Table);
  }
}

export const trinoService = new TrinoService();
