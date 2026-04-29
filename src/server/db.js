import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(__dirname, 'crm.db');
const db = new Database(dbPath, { verbose: console.log });

// Create Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS tenants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    subdomain TEXT UNIQUE,
    settings_json TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    tenant_id TEXT,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL,
    hashed_password TEXT NOT NULL,
    is_active BOOLEAN DEFAULT 1,
    FOREIGN KEY(tenant_id) REFERENCES tenants(id)
  );

  CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    tenant_id TEXT,
    assigned_counselor_id TEXT,
    name TEXT NOT NULL,
    lead_score INTEGER,
    lead_tier TEXT,
    roadmap_stage TEXT,
    last_message_at DATETIME,
    nudge_sent BOOLEAN DEFAULT 0,
    FOREIGN KEY(tenant_id) REFERENCES tenants(id),
    FOREIGN KEY(assigned_counselor_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    student_id TEXT,
    channel TEXT NOT NULL,
    direction TEXT NOT NULL,
    content TEXT,
    attachments_json TEXT,
    sent_at DATETIME,
    read_at DATETIME,
    tag TEXT,
    external_id TEXT,
    FOREIGN KEY(student_id) REFERENCES students(id)
  );

  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    student_id TEXT,
    doc_type TEXT,
    s3_key TEXT,
    ocr_result_json TEXT,
    ocr_status TEXT,
    confirmed_by TEXT,
    expiry_date DATETIME,
    uploaded_at DATETIME,
    FOREIGN KEY(student_id) REFERENCES students(id)
  );
`);

console.log('Database schemas initialized.');

export default db;
