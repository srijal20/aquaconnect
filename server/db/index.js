const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

// DB_PATH can be overridden via env (e.g. to point at a mounted persistent
// volume in production — see README "Deploying to production").
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'aquaconnect.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

// --- Small query helpers over node:sqlite ---
// db.prepare(sql).run(...params) / .get(...params) / .all(...params)

function run(sql, params = []) {
  return db.prepare(sql).run(...params);
}

function get(sql, params = []) {
  return db.prepare(sql).get(...params);
}

function all(sql, params = []) {
  return db.prepare(sql).all(...params);
}

function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { db, run, get, all, transaction };
