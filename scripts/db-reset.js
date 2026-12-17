/**
 * Isolated test database reset and deterministic seed script.
 * Targets DB_NAME (defaults to `event_registration_test_db`) and never touches
 * production/dev `event_registration_db` unless explicitly overridden.
 */
const fs = require('fs');
const path = require('path');
const mysql = require(path.join(__dirname, '../backend/node_modules/mysql2/promise'));
const bcrypt = require(path.join(__dirname, '../backend/node_modules/bcryptjs'));

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'event_registration_test_db';

process.env.DB_HOST = DB_HOST;
process.env.DB_USER = DB_USER;
process.env.DB_PASSWORD = DB_PASSWORD;
process.env.DB_NAME = DB_NAME;
process.env.DEFAULT_ADMIN_ID = process.env.DEFAULT_ADMIN_ID || '30509251603574';
process.env.DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || '123456';

function prepareSql(filePath, targetDb) {
  let sql = fs.readFileSync(filePath, 'utf8');
  sql = sql.replace(/CREATE DATABASE IF NOT EXISTS\s+event_registration_db\s*;/gi, '');
  sql = sql.replace(/USE\s+event_registration_db\s*;/gi, `USE \`${targetDb}\`;`);
  // MariaDB 10.4 with explicit_defaults_for_timestamp=OFF rejects a second TIMESTAMP NOT NULL without DEFAULT
  sql = sql.replace(/expires_at\s+TIMESTAMP\s+NOT\s+NULL/gi, 'expires_at DATETIME NOT NULL');
  return sql;
}

async function resetAndSeed() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      multipleStatements: true
    });
  } catch (err) {
    if (err.code === 'ECONNREFUSED') {
      console.error(`[db-reset] Cannot connect to MySQL/MariaDB at ${DB_HOST}:3306. Start MySQL/MariaDB on port 3306 (e.g., XAMPP MySQL) and retry.`);
    }
    throw err;
  }

  try {
    console.log(`[db-reset] Recreating isolated test schema: ${DB_NAME}`);
    await conn.query(`DROP DATABASE IF EXISTS \`${DB_NAME}\``);
    await conn.query(`CREATE DATABASE \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.query(`USE \`${DB_NAME}\``);

    const initSql = prepareSql(path.join(__dirname, '../database/init.sql'), DB_NAME);
    await conn.query(initSql);

    const allTablesSql = prepareSql(path.join(__dirname, '../database/create-all-tables.sql'), DB_NAME);
    await conn.query(allTablesSql);
    console.log('[db-reset] Base SQL schemas applied.');
  } finally {
    await conn.end();
  }

  // Run backend setupDatabase, setupAdminDatabase, and migrations against DB_NAME
  const { setupDatabase } = require('../backend/utils/databaseSetup');
  const { setupAdminDatabase } = require('../backend/utils/admin/adminSetup');
  const pool = require('../backend/config/database');

  await setupDatabase();
  await setupAdminDatabase();

  const migrations = [
    'migration_missing_tables',
    'migration_users_phone',
    'migration_event_team',
    'migration_booking_index',
    'migration_payment_accepted_by_owner',
    'migration_payment_enums',
    'migration_payment_flow',
    'migration_payment_source',
    'migration_payment_transferred',
    'migration_pending_venue',
    'migration_ai_decision_report'
  ];

  for (const name of migrations) {
    try {
      const mod = require(path.join(__dirname, '../backend', name));
      if (typeof mod.run === 'function') {
        await mod.run();
      }
    } catch (err) {
      console.warn(`[db-reset] Migration ${name} warning:`, err.message);
    }
  }

  // Seed deterministic test accounts and sample approved event
  const passwordHash = await bcrypt.hash('Test@1234', 10);
  const organizerId = '11111111-1111-4111-8111-111111111111';
  const attendeeId = '22222222-2222-4222-8222-222222222222';
  const eventId = '33333333-3333-4333-8333-333333333333';

  await pool.execute(
    `INSERT IGNORE INTO users (id, full_name, email, username, password, wallet_balance, frozen_balance, role, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [organizerId, 'Test Organizer', 'organizer@test.local', 'test_organizer', passwordHash, 5000.00, 0.00, 'user', 1]
  );

  await pool.execute(
    `INSERT IGNORE INTO users (id, full_name, email, username, password, wallet_balance, frozen_balance, role, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [attendeeId, 'Test Attendee', 'attendee@test.local', 'test_attendee', passwordHash, 2000.00, 0.00, 'user', 1]
  );

  const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const regDeadline = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
  const fmt = (d) => d.toISOString().slice(0, 19).replace('T', ' ');

  await pool.execute(
    `INSERT IGNORE INTO events (
       id, title, description, event_date, registration_deadline, location, governorate,
       organizer_id, max_seats, available_seats, standard_seats, special_seats, vip_seats,
       price_standard, price_special, price_vip, event_status, payment_status, lifecycle_status
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      eventId,
      'V&V Seeded Tech Conference',
      'Deterministic seeded event for automated testing.',
      fmt(futureDate),
      fmt(regDeadline),
      'Cairo Convention Center',
      'Cairo',
      organizerId,
      100,
      100,
      60,
      25,
      15,
      100.00,
      200.00,
      350.00,
      'approved',
      'paid',
      'active'
    ]
  );

  console.log('[db-reset] Deterministic seed data inserted.');
  await pool.end();
}

if (require.main === module) {
  resetAndSeed()
    .then(() => {
      console.log('[db-reset] Done.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[db-reset] Failed:', err);
      process.exit(1);
    });
}

module.exports = { resetAndSeed };
