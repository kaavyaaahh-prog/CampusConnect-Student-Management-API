import mysql, { type Pool, type PoolOptions } from 'mysql2/promise';

export interface DatabaseStatusInfo {
  connected: boolean;
  configured: boolean;
  database: string;
  host: string;
  port: number;
  latencyMs: number | null;
  lastSuccessfulCheck: string | null;
  lastCheckedAt: string;
  serverVersion: string | null;
  tables: {
    students: boolean;
    activity_logs: boolean;
    notifications: boolean;
  };
  error: string | null;
}

const DB_NAME = process.env.DB_NAME || 'campusconnect_db';
const DB_HOST = process.env.DB_HOST || '';
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || '';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_SSL = String(process.env.DB_SSL || '').toLowerCase() === 'true';
const DB_CONNECTION_LIMIT = Number(process.env.DB_CONNECTION_LIMIT || 10);

let poolInstance: Pool | null = null;
let lastSuccessfulCheck: string | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(DB_HOST.trim() && DB_USER.trim());
}

export function getDbConfigSummary() {
  return {
    configured: isDatabaseConfigured(),
    host: DB_HOST || 'Not configured',
    port: Number.isFinite(DB_PORT) ? DB_PORT : 3306,
    database: DB_NAME,
    ssl: DB_SSL,
    connectionLimit: Number.isFinite(DB_CONNECTION_LIMIT) ? DB_CONNECTION_LIMIT : 10,
  };
}

export function getPool(): Pool {
  if (!isDatabaseConfigured()) {
    const err = new Error(
      'MySQL database is not configured. Set DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME in your environment variables.'
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 503;
    err.code = 'DB_NOT_CONFIGURED';
    throw err;
  }

  if (!poolInstance) {
    const options: PoolOptions = {
      host: DB_HOST,
      port: Number.isFinite(DB_PORT) ? DB_PORT : 3306,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: Number.isFinite(DB_CONNECTION_LIMIT) ? DB_CONNECTION_LIMIT : 10,
      queueLimit: 0,
      connectTimeout: 5000,
      namedPlaceholders: false,
      ...(DB_SSL ? { ssl: { rejectUnauthorized: true } } : {}),
    };
    poolInstance = mysql.createPool(options);
  }

  return poolInstance;
}

export async function checkDatabaseHealth(): Promise<DatabaseStatusInfo> {
  const checkedAt = new Date().toISOString();
  const baseStatus: DatabaseStatusInfo = {
    connected: false,
    configured: isDatabaseConfigured(),
    database: DB_NAME,
    host: DB_HOST || 'Not configured',
    port: Number.isFinite(DB_PORT) ? DB_PORT : 3306,
    latencyMs: null,
    lastSuccessfulCheck,
    lastCheckedAt: checkedAt,
    serverVersion: null,
    tables: {
      students: false,
      activity_logs: false,
      notifications: false,
    },
    error: null,
  };

  if (!isDatabaseConfigured()) {
    baseStatus.error =
      'MySQL connection environment variables are not set (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME). Configure .env and restart the server.';
    return baseStatus;
  }

  const start = performance.now();
  try {
    const pool = getPool();
    const [versionRows] = await pool.query('SELECT VERSION() AS version');
    const versionList = versionRows as Array<{ version?: string }>;
    const latencyMs = Math.round(performance.now() - start);

    const [tableRows] = await pool.query(
      'SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?',
      [DB_NAME]
    );
    const existingTables = new Set(
      (tableRows as Array<{ name: string }>).map((row) => String(row.name).toLowerCase())
    );

    lastSuccessfulCheck = checkedAt;

    return {
      ...baseStatus,
      connected: true,
      latencyMs,
      lastSuccessfulCheck,
      serverVersion: versionList[0]?.version || null,
      tables: {
        students: existingTables.has('students'),
        activity_logs: existingTables.has('activity_logs'),
        notifications: existingTables.has('notifications'),
      },
      error: null,
    };
  } catch (err) {
    const rawErr = err as { code?: string; message?: string };
    console.error('[MySQL Health Check Error]', rawErr.code || '', rawErr.message || err);
    return {
      ...baseStatus,
      connected: false,
      latencyMs: Math.round(performance.now() - start),
      error: sanitizeDbErrorMessage(rawErr),
    };
  }
}

export function sanitizeDbErrorMessage(err: { code?: string; message?: string }): string {
  switch (err.code) {
    case 'ECONNREFUSED':
      return 'Connection refused by MySQL host. Ensure MySQL 8 server is running and reachable on the configured host and port.';
    case 'ENOTFOUND':
      return 'MySQL host could not be resolved. Verify DB_HOST in your environment configuration.';
    case 'ETIMEDOUT':
      return 'Connection to MySQL timed out. Check network access, firewall rules, and DB_HOST/DB_PORT.';
    case 'ER_ACCESS_DENIED_ERROR':
      return 'MySQL authentication failed. Verify DB_USER and DB_PASSWORD.';
    case 'ER_BAD_DB_ERROR':
      return `Database "${DB_NAME}" does not exist. Run database/schema.sql in MySQL Workbench or the mysql CLI.`;
    case 'DB_NOT_CONFIGURED':
      return 'MySQL environment variables are not configured (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME).';
    default:
      return err.code
        ? `Unable to reach MySQL database (${err.code}). Verify server configuration and credentials.`
        : 'Unable to connect to MySQL database. Verify server configuration and credentials.';
  }
}
