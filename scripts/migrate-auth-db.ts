/**
 * Database migration script for authentication and subscriptions.
 * Run this after setting up your environment variables.
 * 
 * Usage: npx tsx scripts/migrate-auth-db.ts
 */

import { Pool } from '@neondatabase/serverless';
import * as fs from 'fs';
import * as path from 'path';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set');
  process.exit(1);
}

async function main() {
  console.log('🚀 Starting database migration for auth and subscriptions...\n');

  const pool = new Pool({ connectionString: DATABASE_URL });

  try {
    // Read migration file
    const migrationPath = path.join(process.cwd(), 'src', 'db', 'migration-auth-subscriptions.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

    console.log('📄 Loaded migration file');

    // Execute migration
    console.log('⚙️  Executing migration...');
    const client = await pool.connect();
    try {
      await client.query(migrationSQL);
    } finally {
      client.release();
    }

    console.log('✅ Migration completed successfully!\n');
    console.log('Next steps:');
    console.log('1. Set up your Stripe account and get API keys');
    console.log('2. Create a monthly subscription product in Stripe');
    console.log('3. Add environment variables (see .env.example)');
    console.log('4. Set up Stripe webhook endpoint');
    console.log('5. Run the app: npm run dev\n');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
