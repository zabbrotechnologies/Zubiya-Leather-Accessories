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

export interface StoredAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "customer";
  provider: "google" | "credentials";
  avatar?: string;
  phone?: string | null;
  passwordHash?: string | null;
  wishlist: string[];
  addresses?: StoredAddress[];
  createdAt: string;
  lastLoginAt: string;
}

const DEFAULT_CATEGORIES = ["WALLETS", "BAGS", "BELTS", "ACCESSORIES"];

const globalForStore = globalThis as unknown as {
  __zubiyaPool?: Pool;
  __zubiyaSchemaReady?: boolean;
  __zubiyaSchemaPromise?: Promise<void>;
  __zubiyaFallbackProducts?: Product[];
  __zubiyaFallbackOrders?: StoredOrder[];
  __zubiyaFallbackSubscribers?: StoredSubscriber[];
  __zubiyaFallbackUsers?: StoredUser[];
  __zubiyaFallbackCategories?: string[];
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

function getFallbackCategories(): string[] {
  if (!globalForStore.__zubiyaFallbackCategories) {
    globalForStore.__zubiyaFallbackCategories = [...DEFAULT_CATEGORIES];
  }
  return globalForStore.__zubiyaFallbackCategories;
}

export function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;

  if (!globalForStore.__zubiyaPool) {
    const pool = new Pool({
      connectionString: url,
      ssl: url.includes("localhost") ? undefined : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 8000,
    });
    pool.on("error", (err) => {
      console.error("Neon pg.Pool error:", err.message);
    });
    globalForStore.__zubiyaPool = pool;
  }
  return globalForStore.__zubiyaPool;
}

async function runSchemaInit(pool: Pool) {

  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      name TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      original_price INTEGER,
      sku TEXT NOT NULL,
      description TEXT NOT NULL,
      dimensions TEXT NOT NULL,
      material TEXT NOT NULL,
      badge TEXT,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
      images JSONB NOT NULL DEFAULT '[]'::jsonb,
      swatches JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS original_price INTEGER;`);
  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS badge TEXT;`);
  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE;`);
  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS sizes JSONB NOT NULL DEFAULT '[]'::jsonb;`);
  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;`);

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
      password_hash TEXT,
      wishlist JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS wishlist JSONB NOT NULL DEFAULT '[]'::jsonb;`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS addresses JSONB NOT NULL DEFAULT '[]'::jsonb;`);

  const catCount = (await pool.query(`SELECT COUNT(*)::int AS cnt FROM categories`)).rows[0]?.cnt ?? 0;
  if (catCount === 0) {
    for (const c of DEFAULT_CATEGORIES) {
      await pool.query(
        `INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
        [c]
      );
    }
  }

  const prodCount = (await pool.query(`SELECT COUNT(*)::int AS cnt FROM products`)).rows[0]?.cnt ?? 0;
  if (prodCount === 0) {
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
  } else {
    // Upgrade legacy placehold.co seeded rows to simple names, SKUs, and real online image URLs
    for (const p of seedProducts) {
      await pool.query(
        `UPDATE products
         SET name = $2, sku = $3, swatches = $4::jsonb, updated_at = NOW()
         WHERE id = $1 AND swatches::text LIKE '%placehold.co%'`,
        [p.id, p.name, p.sku, JSON.stringify(p.swatches)]
      );
    }
  }

  globalForStore.__zubiyaSchemaReady = true;
}

async function ensureSchema(pool: Pool) {
  if (globalForStore.__zubiyaSchemaReady) return;
  if (!globalForStore.__zubiyaSchemaPromise) {
    globalForStore.__zubiyaSchemaPromise = runSchemaInit(pool).catch((err) => {
      globalForStore.__zubiyaSchemaPromise = undefined;
      throw err;
    });
  }
  await globalForStore.__zubiyaSchemaPromise;
}

// --- Categories ---
export async function listCategories(): Promise<string[]> {
  const pool = getPool();
  if (!pool) return getFallbackCategories();

  try {
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT name FROM categories ORDER BY created_at ASC, name ASC`
    );
    return rows.map((r) => String(r.name));
  } catch {
    return getFallbackCategories();
  }
}

export async function addCategory(name: string): Promise<string> {
  const clean = name.trim().toUpperCase();
  const pool = getPool();
  if (!pool) {
    const list = getFallbackCategories();
    if (!list.includes(clean)) list.push(clean);
    return clean;
  }

  await ensureSchema(pool);
  await pool.query(
    `INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
    [clean]
  );
  return clean;
}

export async function deleteCategory(name: string): Promise<boolean> {
  const clean = name.trim().toUpperCase();
  const pool = getPool();
  if (!pool) {
    const list = getFallbackCategories();
    const idx = list.indexOf(clean);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  }

  await ensureSchema(pool);
  const res = await pool.query(`DELETE FROM categories WHERE name = $1`, [clean]);
  return (res.rowCount ?? 0) > 0;
}

// --- Products ---
const PRODUCT_SELECT = `
  id, name, category, price, original_price AS "originalPrice", sku, description,
  dimensions, material, badge, featured, sizes, images, swatches
`;

export async function listProducts(): Promise<Product[]> {
  const pool = getPool();
  if (!pool) return getFallbackProducts();

  try {
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT ${PRODUCT_SELECT} FROM products ORDER BY created_at ASC, id ASC`
    );
    return rows as Product[];
  } catch {
    return getFallbackProducts();
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  const pool = getPool();
  if (!pool) {
    return getFallbackProducts().find((p) => p.id === id) ?? null;
  }

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT ${PRODUCT_SELECT} FROM products WHERE id = $1 LIMIT 1`,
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
    `INSERT INTO products (
       id, name, category, price, original_price, sku, description, dimensions,
       material, badge, featured, sizes, images, swatches, updated_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, $14::jsonb, NOW())
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       category = EXCLUDED.category,
       price = EXCLUDED.price,
       original_price = EXCLUDED.original_price,
       sku = EXCLUDED.sku,
       description = EXCLUDED.description,
       dimensions = EXCLUDED.dimensions,
       material = EXCLUDED.material,
       badge = EXCLUDED.badge,
       featured = EXCLUDED.featured,
       sizes = EXCLUDED.sizes,
       images = EXCLUDED.images,
       swatches = EXCLUDED.swatches,
       updated_at = NOW()`,
    [
      product.id,
      product.name,
      product.category,
      product.price,
      product.originalPrice ?? null,
      product.sku,
      product.description,
      product.dimensions,
      product.material,
      product.badge ?? null,
      Boolean(product.featured),
      JSON.stringify(product.sizes ?? []),
      JSON.stringify(product.images ?? []),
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

// --- Orders ---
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

// --- Newsletter ---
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

// --- Users & Wishlist ---
export async function getUserByEmail(email: string): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  const pool = getPool();
  if (!pool) {
    return getFallbackUsers().find((u) => u.email === normalized) ?? null;
  }

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT id, email, name, role, provider, avatar, phone, password_hash AS "passwordHash",
            wishlist, addresses, created_at AS "createdAt", last_login_at AS "lastLoginAt"
     FROM users WHERE email = $1 LIMIT 1`,
    [normalized]
  );
  return (rows[0] as StoredUser | undefined) ?? null;
}

export async function updateUserProfile(
  email: string,
  data: { name: string; phone?: string }
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const pool = getPool();
  if (!pool) {
    const user = getFallbackUsers().find((u) => u.email === normalized);
    if (user) {
      user.name = data.name;
      user.phone = data.phone ?? null;
    }
    return;
  }

  await ensureSchema(pool);
  await pool.query(`UPDATE users SET name = $1, phone = $2 WHERE email = $3`, [
    data.name.trim(),
    data.phone?.trim() || null,
    normalized,
  ]);
}

export async function saveUserAddresses(
  email: string,
  addresses: StoredAddress[]
): Promise<StoredAddress[]> {
  const normalized = email.trim().toLowerCase();
  const pool = getPool();
  if (!pool) {
    const user = getFallbackUsers().find((u) => u.email === normalized);
    if (user) user.addresses = addresses;
    return addresses;
  }

  await ensureSchema(pool);
  await pool.query(`UPDATE users SET addresses = $1::jsonb WHERE email = $2`, [
    JSON.stringify(addresses),
    normalized,
  ]);
  return addresses;
}

export async function upsertUser(user: {
  id: string;
  email: string;
  name: string;
  role: "admin" | "customer";
  provider: "google" | "credentials";
  avatar?: string;
  passwordHash?: string | null;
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
    passwordHash: user.passwordHash ?? null,
    wishlist: [],
    createdAt: now,
    lastLoginAt: now,
  };

  const pool = getPool();
  if (!pool) {
    const list = getFallbackUsers();
    const idx = list.findIndex((u) => u.email === normalizedEmail);
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        ...record,
        passwordHash: user.passwordHash ?? list[idx].passwordHash,
        wishlist: list[idx].wishlist,
        createdAt: list[idx].createdAt,
      };
      return list[idx];
    }
    list.unshift(record);
    return record;
  }

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `INSERT INTO users (id, email, name, role, provider, avatar, password_hash, last_login_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       role = EXCLUDED.role,
       provider = EXCLUDED.provider,
       avatar = COALESCE(EXCLUDED.avatar, users.avatar),
       password_hash = COALESCE(EXCLUDED.password_hash, users.password_hash),
       last_login_at = NOW()
     RETURNING id, email, name, role, provider, avatar, wishlist, created_at AS "createdAt", last_login_at AS "lastLoginAt"`,
    [
      user.id,
      normalizedEmail,
      user.name,
      user.role,
      user.provider,
      user.avatar ?? null,
      user.passwordHash ?? null,
    ]
  );
  return rows[0] as StoredUser;
}

export async function listUsers(): Promise<StoredUser[]> {
  const pool = getPool();
  if (!pool) return getFallbackUsers();

  await ensureSchema(pool);
  const { rows } = await pool.query(
    `SELECT id, email, name, role, provider, avatar, wishlist, created_at AS "createdAt", last_login_at AS "lastLoginAt"
     FROM users ORDER BY last_login_at DESC`
  );
  return rows as StoredUser[];
}

export async function getUserWishlist(email: string): Promise<string[]> {
  const user = await getUserByEmail(email);
  return Array.isArray(user?.wishlist) ? user.wishlist : [];
}

export async function setUserWishlist(
  email: string,
  wishlist: string[]
): Promise<string[]> {
  const normalized = email.trim().toLowerCase();
  const clean = Array.from(new Set(wishlist.filter(Boolean)));
  const pool = getPool();

  if (!pool) {
    const user = getFallbackUsers().find((u) => u.email === normalized);
    if (user) user.wishlist = clean;
    return clean;
  }

  await ensureSchema(pool);
  await pool.query(`UPDATE users SET wishlist = $1::jsonb WHERE email = $2`, [
    JSON.stringify(clean),
    normalized,
  ]);
  return clean;
}
