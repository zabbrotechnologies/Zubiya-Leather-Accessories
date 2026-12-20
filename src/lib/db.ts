import { Pool } from "pg";
import { products as seedProducts } from "@/data/products";
import { Product } from "@/types/store";

export interface StoredOrder {
  orderId: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: "UPI" | "CARD" | "COD";
  items: unknown[];
  subtotal: number;
  shipping: number;
  total: number;
  status: "PENDING" | "CRAFTING" | "SHIPPED" | "DELIVERED";
  createdAt: string;
}

export interface StoredSubscriber {
  email: string;
  subscribedAt: string;
}

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "customer";
  provider: "google" | "credentials";
  avatar?: string;
  createdAt: string;
  lastLoginAt: string;
}

// In-memory fallback when DATABASE_URL is not yet configured
const globalForStore = globalThis as unknown as {
  __zubiyaPool?: Pool;
  __zubiyaSchemaReady?: boolean;
  __zubiyaFallbackProducts?: Product[];
  __zubiyaFallbackOrders?: StoredOrder[];
  __zubiyaFallbackSubscribers?: StoredSubscriber[];
  __zubiyaFallbackUsers?: StoredUser[];
};

function getFallbackProducts(): Product[] {
  if (!globalForStore.__zubiyaFallbackProducts) {
    globalForStore.__zubiyaFallbackProducts = seedProducts.map((p) => ({
      ...p,
      swatches: p.swatches.map((s) => ({ ...s })),
    }));
  }
  return globalForStore.__zubiyaFallbackProducts;
}

function getFallbackOrders(): StoredOrder[] {
  if (!globalForStore.__zubiyaFallbackOrders) {
    globalForStore.__zubiyaFallbackOrders = [];
  }
  return globalForStore.__zubiyaFallbackOrders;
}

function getFallbackSubscribers(): StoredSubscriber[] {
  if (!globalForStore.__zubiyaFallbackSubscribers) {
    globalForStore.__zubiyaFallbackSubscribers = [];
  }
  return globalForStore.__zubiyaFallbackSubscribers;
}

function getFallbackUsers(): StoredUser[] {
  if (!globalForStore.__zubiyaFallbackUsers) {
    globalForStore.__zubiyaFallbackUsers = [];
  }
  return globalForStore.__zubiyaFallbackUsers;
}

export function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;

  if (!globalForStore.__zubiyaPool) {
    globalForStore.__zubiyaPool = new Pool({
      connectionString: url,
      ssl: url.includes("localhost") ? undefined : { rejectUnauthorized: false },
      max: 10,
    });
  }
  return globalForStore.__zubiyaPool;
}

async function ensureSchema(pool: Pool) {
  if (globalForStore.__zubiyaSchemaReady) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      sku TEXT NOT NULL,
      description TEXT NOT NULL,
      dimensions TEXT NOT NULL,
      material TEXT NOT NULL,
      swatches JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      order_id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      items JSONB NOT NULL,
      subtotal INTEGER NOT NULL,
      shipping INTEGER NOT NULL,
      total INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      email TEXT PRIMARY KEY,
      subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      provider TEXT NOT NULL DEFAULT 'credentials',
      avatar TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const { rows } = await pool.query(`SELECT COUNT(*)::int AS cnt FROM products`);
  if (rows[0]?.cnt === 0) {
    for (const p of seedProducts) {
      await pool.query(
        `INSERT INTO products (id, name, category, price, sku, description, dimensions, material, swatches)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)
         ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          p.name,
          p.category,
          p.price,
          p.sku,
          p.description,
          p.dimensions,
          p.material,
          JSON.stringify(p.swatches),
        ]
      );
    }
  }

  globalForStore.__zubiyaSchemaReady = true;
}

export async function listProducts(): Promise<Product[]> {
  const pool = getPool();
  if (!pool) return getFallbackProducts();

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT id, name, category, price, sku, description, dimensions, material, swatches
     FROM products ORDER BY created_at ASC, id ASC`
  );
  return rows as Product[];
}

export async function getProductById(id: string): Promise<Product | null> {
  const pool = getPool();
  if (!pool) {
    return getFallbackProducts().find((p) => p.id === id) ?? null;
  }

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT id, name, category, price, sku, description, dimensions, material, swatches
     FROM products WHERE id = $1 LIMIT 1`,
    [id]
  );
  return (rows[0] as Product | undefined) ?? null;
}

export async function upsertProduct(product: Product): Promise<Product> {
  const pool = getPool();
  if (!pool) {
    const list = getFallbackProducts();
    const idx = list.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      list[idx] = product;
    } else {
      list.push(product);
    }
    return product;
  }

  await ensureSchema(pool);
  await pool.query(
    `INSERT INTO products (id, name, category, price, sku, description, dimensions, material, swatches, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, NOW())
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       category = EXCLUDED.category,
       price = EXCLUDED.price,
       sku = EXCLUDED.sku,
       description = EXCLUDED.description,
       dimensions = EXCLUDED.dimensions,
       material = EXCLUDED.material,
       swatches = EXCLUDED.swatches,
       updated_at = NOW()`,
    [
      product.id,
      product.name,
      product.category,
      product.price,
      product.sku,
      product.description,
      product.dimensions,
      product.material,
      JSON.stringify(product.swatches),
    ]
  );
  return product;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const pool = getPool();
  if (!pool) {
    const list = getFallbackProducts();
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  }

  await ensureSchema(pool);
  const res = await pool.query(`DELETE FROM products WHERE id = $1`, [id]);
  return (res.rowCount ?? 0) > 0;
}

export async function createOrder(order: StoredOrder): Promise<StoredOrder> {
  const pool = getPool();
  if (!pool) {
    getFallbackOrders().unshift(order);
    return order;
  }

  await ensureSchema(pool);
  await pool.query(
    `INSERT INTO orders (order_id, customer_name, email, phone, address, city, state, pincode, payment_method, items, subtotal, shipping, total, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $13, $14)`,
    [
      order.orderId,
      order.customerName,
      order.email,
      order.phone,
      order.address,
      order.city,
      order.state,
      order.pincode,
      order.paymentMethod,
      JSON.stringify(order.items),
      order.subtotal,
      order.shipping,
      order.total,
      order.status,
    ]
  );
  return order;
}

export async function listOrders(): Promise<StoredOrder[]> {
  const pool = getPool();
  if (!pool) return getFallbackOrders();

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT order_id AS "orderId", customer_name AS "customerName", email, phone, address, city, state, pincode,
            payment_method AS "paymentMethod", items, subtotal, shipping, total, status, created_at AS "createdAt"
     FROM orders ORDER BY created_at DESC`
  );
  return rows as StoredOrder[];
}

export async function listOrdersByEmail(email: string): Promise<StoredOrder[]> {
  const normalized = email.trim().toLowerCase();
  const pool = getPool();
  if (!pool) {
    return getFallbackOrders().filter(
      (o) => o.email.trim().toLowerCase() === normalized
    );
  }

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT order_id AS "orderId", customer_name AS "customerName", email, phone, address, city, state, pincode,
            payment_method AS "paymentMethod", items, subtotal, shipping, total, status, created_at AS "createdAt"
     FROM orders WHERE LOWER(email) = $1 ORDER BY created_at DESC`,
    [normalized]
  );
  return rows as StoredOrder[];
}

export async function updateOrderStatus(
  orderId: string,
  status: StoredOrder["status"]
): Promise<boolean> {
  const pool = getPool();
  if (!pool) {
    const order = getFallbackOrders().find((o) => o.orderId === orderId);
    if (!order) return false;
    order.status = status;
    return true;
  }

  await ensureSchema(pool);
  const res = await pool.query(`UPDATE orders SET status = $1 WHERE order_id = $2`, [
    status,
    orderId,
  ]);
  return (res.rowCount ?? 0) > 0;
}

export async function addSubscriber(email: string): Promise<StoredSubscriber> {
  const normalized = email.trim().toLowerCase();
  const sub: StoredSubscriber = {
    email: normalized,
    subscribedAt: new Date().toISOString(),
  };

  const pool = getPool();
  if (!pool) {
    const list = getFallbackSubscribers();
    if (!list.some((s) => s.email === normalized)) {
      list.unshift(sub);
    }
    return sub;
  }

  await ensureSchema(pool);
  await pool.query(
    `INSERT INTO newsletter_subscribers (email) VALUES ($1)
     ON CONFLICT (email) DO NOTHING`,
    [normalized]
  );
  return sub;
}

export async function listSubscribers(): Promise<StoredSubscriber[]> {
  const pool = getPool();
  if (!pool) return getFallbackSubscribers();

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT email, subscribed_at AS "subscribedAt" FROM newsletter_subscribers ORDER BY subscribed_at DESC`
  );
  return rows as StoredSubscriber[];
}

export async function upsertUser(user: {
  id: string;
  email: string;
  name: string;
  role: "admin" | "customer";
  provider: "google" | "credentials";
  avatar?: string;
}): Promise<StoredUser> {
  const normalizedEmail = user.email.trim().toLowerCase();
  const now = new Date().toISOString();
  const record: StoredUser = {
    id: user.id,
    email: normalizedEmail,
    name: user.name,
    role: user.role,
    provider: user.provider,
    avatar: user.avatar,
    createdAt: now,
    lastLoginAt: now,
  };

  const pool = getPool();
  if (!pool) {
    const list = getFallbackUsers();
    const idx = list.findIndex((u) => u.email === normalizedEmail);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...record, createdAt: list[idx].createdAt };
      return list[idx];
    }
    list.unshift(record);
    return record;
  }

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `INSERT INTO users (id, email, name, role, provider, avatar, last_login_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       role = EXCLUDED.role,
       provider = EXCLUDED.provider,
       avatar = COALESCE(EXCLUDED.avatar, users.avatar),
       last_login_at = NOW()
     RETURNING id, email, name, role, provider, avatar, created_at AS "createdAt", last_login_at AS "lastLoginAt"`,
    [
      user.id,
      normalizedEmail,
      user.name,
      user.role,
      user.provider,
      user.avatar ?? null,
    ]
  );
  return rows[0] as StoredUser;
}

export async function listUsers(): Promise<StoredUser[]> {
  const pool = getPool();
  if (!pool) return getFallbackUsers();

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT id, email, name, role, provider, avatar, created_at AS "createdAt", last_login_at AS "lastLoginAt"
     FROM users ORDER BY last_login_at DESC`
  );
  return rows as StoredUser[];
}
