import pg from 'pg';
const { Pool } = pg;

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

export const pool = new Pool(
  connectionString
    ? {
        connectionString,
        ssl: process.env.NODE_ENV === 'production' || connectionString.includes('sslmode=require')
          ? { rejectUnauthorized: false }
          : false
      }
    : {
        host: process.env.PGHOST || 'localhost',
        port: parseInt(process.env.PGPORT || '5432', 10),
        user: process.env.PGUSER || 'postgres',
        password: process.env.PGPASSWORD || 'postgres',
        database: process.env.PGDATABASE || 'omnicloud_pm'
      }
);

let isConnected = false;

// Check connection status without crashing if Postgres is not running
pool.on('error', (err) => {
  console.warn('[PostgreSQL Pool Warning]:', err.message);
  isConnected = false;
});

export const postgresService = {
  /**
   * Check connection to PostgreSQL server
   */
  checkConnection: async () => {
    try {
      const client = await pool.connect();
      const res = await client.query('SELECT NOW() as current_time, current_database() as db_name');
      client.release();
      isConnected = true;
      return {
        connected: true,
        database: res.rows[0].db_name,
        timestamp: res.rows[0].current_time
      };
    } catch (err) {
      isConnected = false;
      return {
        connected: false,
        error: err.message
      };
    }
  },

  isConnected: () => isConnected,

  /**
   * Execute a query under PostgreSQL Row-Level Security (RLS)
   * Enforces data isolation via session configuration: app.current_tenant_id
   */
  queryWithTenant: async (tenantId, sql, params = []) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Set session variable for RLS policies
      await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantId]);
      const result = await client.query(sql, params);
      await client.query('COMMIT');
      return result.rows;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Direct query execution
   */
  query: async (sql, params = []) => {
    return pool.query(sql, params);
  }
};
