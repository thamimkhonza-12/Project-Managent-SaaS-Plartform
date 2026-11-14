import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { pool } from './db.js';
try {
  const sql = await readFile(new URL('../migrations/001_initial.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  await pool.query("INSERT INTO schema_migrations(name) VALUES($1) ON CONFLICT DO NOTHING", ['001_initial.sql']);
  console.log('Database migrations are up to date.');
} catch (error) { console.error(error); process.exitCode = 1; }
finally { await pool.end(); }