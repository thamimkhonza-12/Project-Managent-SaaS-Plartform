import pg from 'pg';
const { Pool } = pg;
export const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined });
pool.on('error', (error) => console.error('Unexpected PostgreSQL error', error));
export const query = (text, values) => pool.query(text, values);