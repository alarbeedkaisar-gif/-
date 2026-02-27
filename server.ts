import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("al_mawarid.db");
db.pragma('foreign_keys = ON');

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT UNIQUE,
    category TEXT,
    price REAL DEFAULT 0,
    cost REAL DEFAULT 0,
    stock INTEGER DEFAULT 0,
    min_stock INTEGER DEFAULT 5
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT CHECK(type IN ('sales', 'purchase')),
    customer_id INTEGER,
    supplier_id INTEGER,
    date TEXT DEFAULT CURRENT_TIMESTAMP,
    total REAL DEFAULT 0,
    status TEXT DEFAULT 'paid',
    FOREIGN KEY(customer_id) REFERENCES customers(id),
    FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
  );

  CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    unit_price REAL,
    subtotal REAL,
    FOREIGN KEY(invoice_id) REFERENCES invoices(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  INSERT OR IGNORE INTO settings (key, value) VALUES ('company_name', 'الموارد للمحاسبة');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('currency', '$');
`);

const app = express();
app.use(express.json());

// API Routes

// Products
app.get("/api/products", (req, res) => {
  const products = db.prepare("SELECT * FROM products").all();
  res.json(products);
});

app.post("/api/products", (req, res) => {
  const { name, sku, category, price, cost, stock, min_stock } = req.body;
  const info = db.prepare(`
    INSERT INTO products (name, sku, category, price, cost, stock, min_stock)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(name, sku, category, price, cost, stock, min_stock);
  res.json({ id: info.lastInsertRowid });
});

app.put("/api/products/:id", (req, res) => {
  const { name, sku, category, price, cost, stock, min_stock } = req.body;
  db.prepare(`
    UPDATE products SET name=?, sku=?, category=?, price=?, cost=?, stock=?, min_stock=?
    WHERE id=?
  `).run(name, sku, category, price, cost, stock, min_stock, req.params.id);
  res.json({ success: true });
});

app.delete("/api/products/:id", (req, res) => {
  try {
    db.prepare("PRAGMA foreign_keys = OFF").run();
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    db.prepare("PRAGMA foreign_keys = ON").run();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customers & Suppliers
app.get("/api/customers", (req, res) => {
  res.json(db.prepare("SELECT * FROM customers").all());
});

app.post("/api/customers", (req, res) => {
  const { name, phone } = req.body;
  const info = db.prepare("INSERT INTO customers (name, phone) VALUES (?, ?)").run(name, phone);
  res.json({ id: info.lastInsertRowid });
});

app.put("/api/customers/:id", (req, res) => {
  const { name, phone } = req.body;
  db.prepare("UPDATE customers SET name = ?, phone = ? WHERE id = ?").run(name, phone, req.params.id);
  res.json({ success: true });
});

app.delete("/api/customers/:id", (req, res) => {
  try {
    db.prepare("PRAGMA foreign_keys = OFF").run();
    db.prepare("DELETE FROM customers WHERE id = ?").run(req.params.id);
    db.prepare("PRAGMA foreign_keys = ON").run();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/suppliers", (req, res) => {
  res.json(db.prepare("SELECT * FROM suppliers").all());
});

app.post("/api/suppliers", (req, res) => {
  const { name, phone } = req.body;
  const info = db.prepare("INSERT INTO suppliers (name, phone) VALUES (?, ?)").run(name, phone);
  res.json({ id: info.lastInsertRowid });
});

app.put("/api/suppliers/:id", (req, res) => {
  const { name, phone } = req.body;
  db.prepare("UPDATE suppliers SET name = ?, phone = ? WHERE id = ?").run(name, phone, req.params.id);
  res.json({ success: true });
});

app.delete("/api/suppliers/:id", (req, res) => {
  try {
    db.prepare("PRAGMA foreign_keys = OFF").run();
    db.prepare("DELETE FROM suppliers WHERE id = ?").run(req.params.id);
    db.prepare("PRAGMA foreign_keys = ON").run();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Invoices
app.get("/api/invoices", (req, res) => {
  const invoices = db.prepare(`
    SELECT i.*, 
           c.name as customer_name, 
           s.name as supplier_name 
    FROM invoices i
    LEFT JOIN customers c ON i.customer_id = c.id
    LEFT JOIN suppliers s ON i.supplier_id = s.id
    ORDER BY i.date DESC
  `).all();
  res.json(invoices);
});

app.post("/api/invoices", (req, res) => {
  const { type, customer_id, supplier_id, items, total } = req.body;
  
  const transaction = db.transaction(() => {
    const info = db.prepare(`
      INSERT INTO invoices (type, customer_id, supplier_id, total)
      VALUES (?, ?, ?, ?)
    `).run(type, customer_id, supplier_id, total);
    
    const invoiceId = info.lastInsertRowid;
    
    for (const item of items) {
      db.prepare(`
        INSERT INTO invoice_items (invoice_id, product_id, quantity, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?)
      `).run(invoiceId, item.product_id, item.quantity, item.unit_price, item.subtotal);
      
      // Update Stock
      if (type === 'sales') {
        db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(item.quantity, item.product_id);
      } else {
        db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?").run(item.quantity, item.product_id);
      }
    }
    
    return invoiceId;
  });
  
  try {
    const id = transaction();
    res.json({ id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/invoices/:id", (req, res) => {
  const transaction = db.transaction(() => {
    const invoice = db.prepare("SELECT * FROM invoices WHERE id = ?").get(req.params.id);
    if (!invoice) return;

    const items = db.prepare("SELECT * FROM invoice_items WHERE invoice_id = ?").all(req.params.id);
    
    // Revert stock changes
    for (const item of items) {
      if (invoice.type === 'sales') {
        db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?").run(item.quantity, item.product_id);
      } else {
        db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(item.quantity, item.product_id);
      }
    }

    db.prepare("DELETE FROM invoice_items WHERE invoice_id = ?").run(req.params.id);
    db.prepare("DELETE FROM invoices WHERE id = ?").run(req.params.id);
  });

  try {
    transaction();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reports
app.get("/api/reports/summary", (req, res) => {
  const sales = db.prepare("SELECT SUM(total) as total FROM invoices WHERE type='sales'").get();
  const purchases = db.prepare("SELECT SUM(total) as total FROM invoices WHERE type='purchase'").get();
  const stockValue = db.prepare("SELECT SUM(stock * cost) as total FROM products").get();
  const lowStock = db.prepare("SELECT COUNT(*) as count FROM products WHERE stock <= min_stock").get();
  
  res.json({
    totalSales: sales.total || 0,
    totalPurchases: purchases.total || 0,
    stockValue: stockValue.total || 0,
    lowStockCount: lowStock.count || 0
  });
});

app.get("/api/reports/detailed", (req, res) => {
  const salesByMonth = db.prepare(`
    SELECT strftime('%Y-%m', date) as month, SUM(total) as total 
    FROM invoices 
    WHERE type='sales' 
    GROUP BY month 
    ORDER BY month DESC 
    LIMIT 6
  `).all();

  const topProducts = db.prepare(`
    SELECT p.name, SUM(ii.quantity) as total_qty, SUM(ii.subtotal) as total_sales
    FROM invoice_items ii
    JOIN products p ON ii.product_id = p.id
    JOIN invoices i ON ii.invoice_id = i.id
    WHERE i.type = 'sales'
    GROUP BY p.id
    ORDER BY total_sales DESC
    LIMIT 5
  `).all();

  const inventoryByCategory = db.prepare(`
    SELECT category, SUM(stock) as total_stock, SUM(stock * price) as total_value
    FROM products
    GROUP BY category
  `).all();

  res.json({ salesByMonth, topProducts, inventoryByCategory });
});

// Settings
app.get("/api/settings", (req, res) => {
  const settings = db.prepare("SELECT * FROM settings").all();
  const settingsObj = settings.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {});
  res.json(settingsObj);
});

app.post("/api/settings", (req, res) => {
  const { company_name, currency } = req.body;
  const upsert = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
  upsert.run('company_name', company_name);
  upsert.run('currency', currency);
  res.json({ success: true });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
