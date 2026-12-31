import crypto from 'node:crypto';
import { MongoClient } from 'mongodb';

const MAX_MESSAGE_LENGTH = 1000;
const VALID_CHOICES = new Set(['yes', 'think']);
const COLLECTION_NAME = 'responses';

const globalForMongo = globalThis;

function getDbName(uri) {
  if (process.env.MONGODB_DB && process.env.MONGODB_DB.trim()) {
    return process.env.MONGODB_DB.trim();
  }
  try {
    const parsed = new URL(uri);
    const pathname = parsed.pathname.replace(/^\/+/, '').trim();
    if (pathname) return pathname;
  } catch {
    // Fall back to default database name below
  }
  return 'for_zainab';
}

async function getDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const error = new Error('Server database configuration is missing.');
    error.statusCode = 500;
    throw error;
  }

  if (!globalForMongo._zainabMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    globalForMongo._zainabMongoClientPromise = client.connect().catch((err) => {
      // Clear failed promise so subsequent invocations can retry cleanly
      globalForMongo._zainabMongoClientPromise = null;
      throw err;
    });
  }

  const client = await globalForMongo._zainabMongoClientPromise;
  return client.db(getDbName(uri));
}

function getHeaderValue(req, name) {
  const value = req.headers?.[name] ?? req.headers?.[name.toLowerCase()];
  if (Array.isArray(value)) return value[0] || '';
  return typeof value === 'string' ? value : '';
}

function timingSafeMatch(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') {
    return false;
  }
  const providedHash = crypto.createHash('sha256').update(provided).digest();
  const expectedHash = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(providedHash, expectedHash);
}

function parseJsonBody(body) {
  if (body == null || body === '') return {};
  if (typeof body === 'object' && !Buffer.isBuffer(body)) return body;
  const raw = Buffer.isBuffer(body) ? body.toString('utf8') : String(body);
  return JSON.parse(raw);
}

function sendJson(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(payload);
}

function isAuthorized(req) {
  const adminKey = process.env.ADMIN_KEY;
  if (!adminKey) {
    const error = new Error('Server admin key configuration is missing.');
    error.statusCode = 500;
    throw error;
  }

  const headerKey = getHeaderValue(req, 'x-admin-key').trim();
  if (headerKey && timingSafeMatch(headerKey, adminKey)) {
    return true;
  }

  const authHeader = getHeaderValue(req, 'authorization').trim();
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token && timingSafeMatch(token, adminKey)) {
      return true;
    }
  }

  return false;
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method === 'POST') {
    let payload;
    try {
      payload = parseJsonBody(req.body);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON body.' });
    }

    const choice =
      typeof payload.choice === 'string' ? payload.choice.trim().toLowerCase() : '';

    if (!VALID_CHOICES.has(choice)) {
      return sendJson(res, 400, {
        error: 'Please choose either "yes" or "think".',
      });
    }

    if (payload.message !== undefined && payload.message !== null && typeof payload.message !== 'string') {
      return sendJson(res, 400, { error: 'Message must be text.' });
    }

    const message = typeof payload.message === 'string' ? payload.message.trim() : '';
    if (message.length > MAX_MESSAGE_LENGTH) {
      return sendJson(res, 400, {
        error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
      });
    }

    const doc = {
      choice,
      message,
      createdAt: new Date(),
    };

    try {
      const db = await getDatabase();
      const result = await db.collection(COLLECTION_NAME).insertOne(doc);

      return sendJson(res, 201, {
        ok: true,
        id: result.insertedId.toString(),
        createdAt: doc.createdAt.toISOString(),
      });
    } catch (error) {
      console.error('POST /api/response failed:', error.message);
      return sendJson(res, error.statusCode || 500, {
        error: 'Could not save your response right now. Please try again.',
      });
    }
  }

  if (req.method === 'GET') {
    try {
      if (!isAuthorized(req)) {
        return sendJson(res, 401, { error: 'Invalid admin key.' });
      }

      const db = await getDatabase();
      const records = await db
        .collection(COLLECTION_NAME)
        .find({}, { projection: { choice: 1, message: 1, createdAt: 1 } })
        .sort({ createdAt: -1 })
        .toArray();

      const responses = records.map((item) => ({
        id: item._id.toString(),
        choice: item.choice,
        message: typeof item.message === 'string' ? item.message : '',
        createdAt:
          item.createdAt instanceof Date
            ? item.createdAt.toISOString()
            : item.createdAt,
      }));

      return sendJson(res, 200, { responses });
    } catch (error) {
      console.error('GET /api/response failed:', error.message);
      return sendJson(res, error.statusCode || 500, {
        error:
          error.statusCode === 500
            ? 'Server configuration error.'
            : 'Could not load responses right now.',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return sendJson(res, 405, { error: 'Method not allowed.' });
}
