const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const { createClient } = require('@libsql/client/web');

const DEFAULT_DB_PATH = path.join(__dirname, 'leads.db');
const dbFilePath = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : DEFAULT_DB_PATH;

let sqlJsDb = null;
let tursoClient = null;
let initialized = false;

const SAMPLE_LEADS = [
  {
    full_name: 'Elena Rostova',
    email: 'elena.rostova@nordiccloud.io',
    phone: '+1 (415) 890-3412',
    company: 'NordicCloud Systems',
    service: 'Web Development',
    subject: 'Enterprise Customer Portal Redesign',
    message:
      'We are looking to rebuild our B2B customer self-service portal in Next.js with role-based access control, billing analytics, and SSO integration by Q3.',
    status: 'New',
    daysAgo: 0,
  },
  {
    full_name: 'Marcus Vance',
    email: 'mvance@apexlogistics.com',
    phone: '+1 (312) 642-7890',
    company: 'Apex Global Logistics',
    service: 'Cloud & DevOps',
    subject: 'AWS Multi-Region Migration & CI/CD',
    message:
      'Need architectural consulting to migrate our legacy monolith to containerized microservices with automated zero-downtime deployment pipelines.',
    status: 'In Progress',
    daysAgo: 1,
  },
  {
    full_name: 'Priya Nair',
    email: 'priya@finpulse.co',
    phone: '+1 (646) 519-2044',
    company: 'FinPulse Technologies',
    service: 'UI/UX Design',
    subject: 'Design System & Mobile Banking Audit',
    message:
      'Seeking a senior product design team to audit our onboarding funnel and create a unified Figma component library for web and iOS.',
    status: 'Converted',
    daysAgo: 2,
  },
  {
    full_name: 'Daniel Brooks',
    email: 'dbrooks@veridianhealth.org',
    phone: '+1 (206) 774-9183',
    company: 'Veridian Health',
    service: 'AI & Automation',
    subject: 'Automated Patient Intake Triage Assistant',
    message:
      'Interested in building a HIPAA-conscious document extraction and inquiry routing workflow to cut manual intake review time by 60%.',
    status: 'Contacted',
    daysAgo: 3,
  },
  {
    full_name: 'Sophia Chen',
    email: 'sophia.chen@lumina-retail.com',
    phone: '+1 (408) 331-6620',
    company: 'Lumina Commerce',
    service: 'Mobile App Development',
    subject: 'Cross-Platform Loyalty & Checkout App',
    message:
      'We want to launch a React Native companion app connected to our existing Shopify Plus backend with Apple Pay and push notifications.',
    status: 'In Progress',
    daysAgo: 5,
  },
  {
    full_name: 'Lucas Meyer',
    email: 'l.meyer@kinetikmanufacturing.de',
    phone: '+49 30 2589 4410',
    company: 'Kinetik GmbH',
    service: 'SaaS Consulting',
    subject: 'B2B Telemetry Dashboard Architecture',
    message:
      'Evaluating architecture options for a real-time IoT sensor monitoring dashboard serving 400+ industrial clients across Europe.',
    status: 'Converted',
    daysAgo: 6,
  },
  {
    full_name: 'Hannah Al-Mansoor',
    email: 'hannah@desertbloomstudio.ae',
    phone: '+971 50 482 1190',
    company: 'Desert Bloom Studio',
    service: 'Web Development',
    subject: 'Interactive Portfolio & Booking Platform',
    message:
      'Looking for a high-performance multilingual website with an integrated consultation scheduler and Stripe deposit payments.',
    status: 'New',
    daysAgo: 7,
  },
  {
    full_name: 'Ryan Gallagher',
    email: 'rgallagher@ironcladsec.io',
    phone: '+1 (512) 904-3821',
    company: 'Ironclad Security',
    service: 'Cloud & DevOps',
    subject: 'SOC 2 Infrastructure Hardening',
    message:
      'Need assistance configuring centralized audit logging, secrets rotation, and VPC network segmentation ahead of our SOC 2 Type II audit.',
    status: 'Contacted',
    daysAgo: 9,
  },
  {
    full_name: 'Camille Laurent',
    email: 'claurent@atelier-bleu.fr',
    phone: '+33 1 42 68 55 19',
    company: 'Atelier Bleu',
    service: 'UI/UX Design',
    subject: 'E-Commerce Checkout Optimization',
    message:
      'Our mobile cart abandonment rate has risen recently; we would like a UX overhaul focused on checkout speed and trust signals.',
    status: 'Rejected',
    daysAgo: 11,
  },
  {
    full_name: 'David Okafor',
    email: 'david.okafor@harborfintech.com',
    phone: '+44 20 7946 0821',
    company: 'Harbor Fintech Ltd',
    service: 'SaaS Consulting',
    subject: 'API Partner Developer Portal',
    message:
      'Planning to launch a self-serve API key management portal with interactive OpenAPI docs and usage metering for fintech partners.',
    status: 'Converted',
    daysAgo: 13,
  },
];

function isTursoEnabled() {
  return Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_DATABASE_URL.trim());
}

function getStorageMode() {
  return isTursoEnabled() ? 'turso-libsql' : 'sqlite-local';
}

function getDbLocation() {
  if (isTursoEnabled()) {
    return process.env.TURSO_DATABASE_URL.trim();
  }
  return dbFilePath;
}

function normalizeRow(row) {
  if (!row) return null;
  const plain = {};
  for (const [key, value] of Object.entries(row)) {
    plain[key] = typeof value === 'bigint' ? Number(value) : value;
  }
  return plain;
}

function persistSqlJsDatabase() {
  if (!sqlJsDb) return;
  const dir = path.dirname(dbFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const binaryArray = sqlJsDb.export();
  const tempPath = `${dbFilePath}.tmp`;
  fs.writeFileSync(tempPath, Buffer.from(binaryArray));
  fs.renameSync(tempPath, dbFilePath);
}

function isoDaysAgo(daysAgo) {
  const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return date.toISOString();
}

async function queryAll(sql, params = []) {
  if (tursoClient) {
    const result = await tursoClient.execute({ sql, args: params });
    return (result.rows || []).map(normalizeRow);
  }
  if (!sqlJsDb) {
    throw new Error('Database has not been initialized.');
  }
  const stmt = sqlJsDb.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(normalizeRow(stmt.getAsObject()));
  }
  stmt.free();
  return rows;
}

async function queryOne(sql, params = []) {
  const rows = await queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

async function execute(sql, params = []) {
  if (tursoClient) {
    const result = await tursoClient.execute({ sql, args: params });
    return {
      changes: Number(result.rowsAffected ?? 0),
      lastInsertRowid:
        result.lastInsertRowid !== undefined && result.lastInsertRowid !== null
          ? Number(result.lastInsertRowid)
          : null,
    };
  }
  if (!sqlJsDb) {
    throw new Error('Database has not been initialized.');
  }
  const stmt = sqlJsDb.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();

  const changesResult = await queryOne(
    'SELECT changes() AS changes, last_insert_rowid() AS lastId'
  );
  persistSqlJsDatabase();

  return {
    changes: changesResult ? Number(changesResult.changes) : 0,
    lastInsertRowid: changesResult ? Number(changesResult.lastId) : null,
  };
}

async function ensureSchemaAndSeed() {
  const createLeadsSql = `
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      company TEXT DEFAULT '',
      service TEXT DEFAULT '',
      subject TEXT DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'In Progress', 'Converted', 'Rejected')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `;

  const createMetaSql = `
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `;

  if (tursoClient) {
    await tursoClient.execute(createLeadsSql);
    await tursoClient.execute(createMetaSql);
  } else {
    sqlJsDb.run(createLeadsSql);
    sqlJsDb.run(createMetaSql);
  }

  const seededRow = await queryOne(
    "SELECT value FROM app_meta WHERE key = 'seeded'"
  );

  if (!seededRow) {
    const existingCountRow = await queryOne('SELECT COUNT(*) AS count FROM leads');
    if (!existingCountRow || Number(existingCountRow.count) === 0) {
      for (const lead of SAMPLE_LEADS) {
        const timestamp = isoDaysAgo(lead.daysAgo);
        await execute(
          `INSERT INTO leads (
            full_name, email, phone, company, service, subject, message, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            lead.full_name,
            lead.email,
            lead.phone,
            lead.company,
            lead.service,
            lead.subject,
            lead.message,
            lead.status,
            timestamp,
            timestamp,
          ]
        );
      }
    }

    await execute("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seeded', '1')");
  }

  if (sqlJsDb) {
    persistSqlJsDatabase();
  }
}

async function initDatabase() {
  if (initialized) return;

  if (isTursoEnabled()) {
    tursoClient = createClient({
      url: process.env.TURSO_DATABASE_URL.trim(),
      authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
    });
  } else {
    const SQL = await initSqlJs({
      locateFile: (file) => require.resolve(`sql.js/dist/${file}`),
    });

    const dir = path.dirname(dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(dbFilePath)) {
      const fileBuffer = fs.readFileSync(dbFilePath);
      sqlJsDb = new SQL.Database(fileBuffer);
    } else {
      sqlJsDb = new SQL.Database();
    }
  }

  await ensureSchemaAndSeed();
  initialized = true;
}

module.exports = {
  initDatabase,
  queryAll,
  queryOne,
  execute,
  getStorageMode,
  getDbLocation,
};
