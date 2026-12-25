#!/usr/bin/env node
/**
 * Создаёт пользователя с ролью user или admin.
 * Логин и пароль берутся из ADMIN_EMAIL и ADMIN_PASSWORD, либо из --email/--password.
 * Пример: node scripts/create-user.js --if-missing
 */
const { Client } = require('pg');
const bcrypt = require('bcrypt');

const PASSWORD_MIN_LENGTH = 8;

function readArg(name) {
  const index = process.argv.indexOf(`--${name}`);
  if (index === -1) {
    return '';
  }
  return process.argv[index + 1] || '';
}

function hasFlag(name) {
  return process.argv.includes(`--${name}`);
}

function isPasswordStrong(password) {
  return password.length >= PASSWORD_MIN_LENGTH && /[A-Za-z]/.test(password) && /\d/.test(password);
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

async function main() {
  const email = (readArg('email') || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = readArg('password') || process.env.ADMIN_PASSWORD || '';
  const roleName = readArg('role') || 'admin';
  const ifMissing = hasFlag('if-missing');

  if (!email || !password) {
    throw new Error(
      'Set ADMIN_EMAIL and ADMIN_PASSWORD in .env or pass --email and --password',
    );
  }

  if (!['admin', 'user'].includes(roleName)) {
    throw new Error('Role must be admin or user');
  }

  if (!isPasswordStrong(password)) {
    throw new Error('Password must be at least 8 characters and contain a letter and a digit');
  }

  const client = new Client({
    host: requireEnv('POSTGRES_HOST'),
    port: Number(process.env.POSTGRES_PORT || 5432),
    user: requireEnv('POSTGRES_USER'),
    password: requireEnv('POSTGRES_PASSWORD'),
    database: requireEnv('POSTGRES_DB'),
  });

  await client.connect();

  try {
    const tables = await client.query(
      "SELECT to_regclass('public.users') AS users, to_regclass('public.roles') AS roles",
    );
    if (!tables.rows[0].users || !tables.rows[0].roles) {
      throw new Error('Users schema is not initialized');
    }

    const existing = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount) {
      if (ifMissing) {
        console.log(`User ${email} already exists, skip`);
        return;
      }
      throw new Error('User already exists');
    }

    const role = await client.query('SELECT id FROM roles WHERE name = $1', [roleName]);
    if (!role.rowCount) {
      throw new Error(`Role ${roleName} is not configured`);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const inserted = await client.query(
      'INSERT INTO users (email, "passwordHash") VALUES ($1, $2) RETURNING id',
      [email, passwordHash],
    );

    await client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [
      inserted.rows[0].id,
      role.rows[0].id,
    ]);

    console.log(`Created ${roleName} user ${email}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
