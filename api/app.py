"""Bazaarly API: a small REST back end for the Bazaarly store demo.

Products, carts and orders, stored in SQLite. Prices and totals are always
worked out on the server, never trusted from the client. There is no payment
step: orders are recorded with status "placed".

Run:   python app.py          (serves on http://127.0.0.1:5000)
Test:  python -m pytest -q
"""
import json
import os
import re
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from flask import Flask, g, jsonify, request

HERE = Path(__file__).parent
TAX_RATE = 0.05
FREE_DELIVERY_FROM = 35.00
DELIVERY = {"standard": (4.99, 4), "fast": (6.99, 1), "pickup": (0.00, 2)}
EMAIL_RE = re.compile(r"^\S+@\S+\.\S+$")

SCHEMA = """
CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, brand TEXT NOT NULL,
  category TEXT NOT NULL REFERENCES categories(id),
  price REAL NOT NULL, list_price REAL, rating REAL, review_count INTEGER,
  stock INTEGER NOT NULL, fast_delivery INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS carts (id TEXT PRIMARY KEY, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS cart_items (
  cart_id TEXT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL CHECK (qty > 0),
  PRIMARY KEY (cart_id, product_id)
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, created_at TEXT NOT NULL, status TEXT NOT NULL,
  name TEXT NOT NULL, email TEXT NOT NULL, address TEXT NOT NULL,
  speed TEXT NOT NULL, subtotal REAL NOT NULL, delivery REAL NOT NULL,
  tax REAL NOT NULL, total REAL NOT NULL, eta TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL, title TEXT NOT NULL, unit_price REAL NOT NULL, qty INTEGER NOT NULL
);
"""


class ApiError(Exception):
    def __init__(self, status, message, field=None):
        super().__init__(message)
        self.status, self.message, self.field = status, message, field


def create_app(db_path=None):
    app = Flask(__name__)
    app.config["DB_PATH"] = db_path or os.environ.get("BAZAARLY_DB", str(HERE / "bazaarly.db"))

    # ---------- database ----------
    def db():
        if "db" not in g:
            g.db = sqlite3.connect(app.config["DB_PATH"])
            g.db.row_factory = sqlite3.Row
            g.db.execute("PRAGMA foreign_keys = ON")
        return g.db

    @app.teardown_appcontext
    def close_db(_exc):
        conn = g.pop("db", None)
        if conn is not None:
            conn.close()

    def init_db():
        conn = sqlite3.connect(app.config["DB_PATH"])
        conn.executescript(SCHEMA)
        if conn.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 0:
            seed = json.loads((HERE / "products.json").read_text())
            conn.executemany("INSERT INTO categories VALUES (:id, :name)", seed["categories"])
            conn.executemany(
                "INSERT INTO products VALUES (:id, :title, :brand, :category, :price, :list_price,"
                " :rating, :review_count, :stock, :fast_delivery)",
                seed["products"],
            )
        conn.commit()
        conn.close()

    init_db()

    # ---------- helpers ----------
    def product_json(row):
        d = dict(row)
        d["fast_delivery"] = bool(d["fast_delivery"])
        d["discount_percent"] = round((1 - d["price"] / d["list_price"]) * 100) if d["list_price"] else 0
        return d

    def body():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            raise ApiError(400, "Send a JSON object in the request body.")
        return data

    def int_arg(name, default, lo, hi):
        raw = request.args.get(name, default)
        try:
            val = int(raw)
        except (TypeError, ValueError):
            raise ApiError(400, f"'{name}' must be a whole number.", name)
        if not lo <= val <= hi:
            raise ApiError(400, f"'{name}' must be between {lo} and {hi}.", name)
        return val

    def get_product(pid):
        row = db().execute("SELECT * FROM products WHERE id = ?", (pid,)).fetchone()
        if row is None:
            raise ApiError(404, f"No product with id '{pid}'.")
        return row

    def get_cart(cid):
        if db().execute("SELECT 1 FROM carts WHERE id = ?", (cid,)).fetchone() is None:
            raise ApiError(404, f"No cart with id '{cid}'.")

    def cart_json(cid):
        rows = db().execute(
            "SELECT p.id, p.title, p.price, p.stock, ci.qty FROM cart_items ci"
            " JOIN products p ON p.id = ci.product_id WHERE ci.cart_id = ? ORDER BY p.title",
            (cid,),
        ).fetchall()
        items = [{**dict(r), "line_total": round(r["price"] * r["qty"], 2)} for r in rows]
        subtotal = round(sum(i["line_total"] for i in items), 2)
        return {"id": cid, "items": items, "item_count": sum(i["qty"] for i in items), "subtotal": subtotal}

    def valid_qty(value, stock):
        if not isinstance(value, int) or isinstance(value, bool) or value < 1:
            raise ApiError(400, "'qty' must be a whole number of at least 1.", "qty")
        if value > min(stock, 10):
            raise ApiError(409, f"Only {min(stock, 10)} of this item can be added.", "qty")
        return value

    # ---------- errors & CORS ----------
    @app.errorhandler(ApiError)
    def handle_api_error(err):
        payload = {"error": err.message}
        if err.field:
            payload["field"] = err.field
        return jsonify(payload), err.status

    @app.errorhandler(404)
    def not_found(_e):
        return jsonify({"error": "Endpoint not found."}), 404

    @app.errorhandler(405)
    def bad_method(_e):
        return jsonify({"error": "Method not allowed on this endpoint."}), 405

    @app.after_request
    def cors(resp):
        resp.headers["Access-Control-Allow-Origin"] = "*"
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE, OPTIONS"
        return resp

    # ---------- routes ----------
    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    @app.get("/api/categories")
    def categories():
        rows = db().execute(
            "SELECT c.id, c.name, COUNT(p.id) AS product_count FROM categories c"
            " LEFT JOIN products p ON p.category = c.id GROUP BY c.id ORDER BY c.name"
        ).fetchall()
        return {"categories": [dict(r) for r in rows]}

    @app.get("/api/products")
    def products():
        where, params = [], []
        q = request.args.get("q", "").strip()
        if q:
            for word in q.lower().split():
                where.append("(LOWER(title) LIKE ? OR LOWER(brand) LIKE ?)")
                params += [f"%{word}%", f"%{word}%"]
        if request.args.get("category"):
            where.append("category = ?")
            params.append(request.args["category"])
        for arg, op in (("min_price", ">="), ("max_price", "<=")):
            if request.args.get(arg):
                try:
                    params.append(float(request.args[arg]))
                except ValueError:
                    raise ApiError(400, f"'{arg}' must be a number.", arg)
                where.append(f"price {op} ?")
        if request.args.get("fast") in ("1", "true"):
            where.append("fast_delivery = 1")
        sorts = {"featured": "review_count DESC", "price_asc": "price ASC", "price_desc": "price DESC", "rating": "rating DESC, review_count DESC"}
        sort = request.args.get("sort", "featured")
        if sort not in sorts:
            raise ApiError(400, f"'sort' must be one of: {', '.join(sorts)}.", "sort")
        page = int_arg("page", 1, 1, 10_000)
        per_page = int_arg("per_page", 12, 1, 50)
        clause = (" WHERE " + " AND ".join(where)) if where else ""
        total = db().execute(f"SELECT COUNT(*) FROM products{clause}", params).fetchone()[0]
        rows = db().execute(
            f"SELECT * FROM products{clause} ORDER BY {sorts[sort]}, id LIMIT ? OFFSET ?",
            params + [per_page, (page - 1) * per_page],
        ).fetchall()
        return {
            "products": [product_json(r) for r in rows],
            "page": page, "per_page": per_page, "total": total,
            "pages": max(1, -(-total // per_page)),
        }

    @app.get("/api/products/<pid>")
    def product(pid):
        return product_json(get_product(pid))

    @app.post("/api/carts")
    def new_cart():
        cid = uuid.uuid4().hex[:12]
        db().execute("INSERT INTO carts VALUES (?, ?)", (cid, datetime.now(timezone.utc).isoformat()))
        db().commit()
        return cart_json(cid), 201

    @app.get("/api/carts/<cid>")
    def cart(cid):
        get_cart(cid)
        return cart_json(cid)

    @app.post("/api/carts/<cid>/items")
    def add_item(cid):
        get_cart(cid)
        data = body()
        p = get_product(data.get("product_id"))
        existing = db().execute("SELECT qty FROM cart_items WHERE cart_id = ? AND product_id = ?", (cid, p["id"])).fetchone()
        qty = valid_qty(data.get("qty", 1), p["stock"])
        new_qty = valid_qty(qty + (existing["qty"] if existing else 0), p["stock"])
        db().execute(
            "INSERT INTO cart_items VALUES (?, ?, ?) ON CONFLICT(cart_id, product_id) DO UPDATE SET qty = excluded.qty",
            (cid, p["id"], new_qty),
        )
        db().commit()
        return cart_json(cid), 201

    @app.patch("/api/carts/<cid>/items/<pid>")
    def update_item(cid, pid):
        get_cart(cid)
        p = get_product(pid)
        qty = valid_qty(body().get("qty"), p["stock"])
        cur = db().execute("UPDATE cart_items SET qty = ? WHERE cart_id = ? AND product_id = ?", (qty, cid, pid))
        if cur.rowcount == 0:
            raise ApiError(404, "That product is not in this cart.")
        db().commit()
        return cart_json(cid)

    @app.delete("/api/carts/<cid>/items/<pid>")
    def remove_item(cid, pid):
        get_cart(cid)
        cur = db().execute("DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?", (cid, pid))
        if cur.rowcount == 0:
            raise ApiError(404, "That product is not in this cart.")
        db().commit()
        return cart_json(cid)

    @app.post("/api/orders")
    def place_order():
        data = body()
        cid = data.get("cart_id", "")
        get_cart(cid)
        for field in ("name", "email", "address"):
            if not str(data.get(field, "")).strip():
                raise ApiError(400, f"'{field}' is required.", field)
        if not EMAIL_RE.match(data["email"].strip()):
            raise ApiError(400, "'email' must look like name@example.com.", "email")
        speed = data.get("speed", "standard")
        if speed not in DELIVERY:
            raise ApiError(400, f"'speed' must be one of: {', '.join(DELIVERY)}.", "speed")
        c = cart_json(cid)
        if not c["items"]:
            raise ApiError(409, "The cart is empty.")
        for item in c["items"]:
            if item["qty"] > item["stock"]:
                raise ApiError(409, f"Only {item['stock']} of '{item['title']}' left in stock.")

        fee, days = DELIVERY[speed]
        if speed == "standard" and c["subtotal"] >= FREE_DELIVERY_FROM:
            fee = 0.0
        tax = round(c["subtotal"] * TAX_RATE, 2)
        total = round(c["subtotal"] + fee + tax, 2)
        now = datetime.now(timezone.utc)
        oid = "BZ-" + uuid.uuid4().hex[:8].upper()
        conn = db()
        conn.execute(
            "INSERT INTO orders VALUES (?, ?, 'placed', ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (oid, now.isoformat(), data["name"].strip(), data["email"].strip(), data["address"].strip(),
             speed, c["subtotal"], fee, tax, total, (now + timedelta(days=days)).date().isoformat()),
        )
        conn.executemany(
            "INSERT INTO order_items VALUES (?, ?, ?, ?, ?)",
            [(oid, i["id"], i["title"], i["price"], i["qty"]) for i in c["items"]],
        )
        conn.executemany("UPDATE products SET stock = stock - ? WHERE id = ?", [(i["qty"], i["id"]) for i in c["items"]])
        conn.execute("DELETE FROM cart_items WHERE cart_id = ?", (cid,))
        conn.commit()
        return order(oid), 201

    @app.get("/api/orders/<oid>")
    def order(oid):
        row = db().execute("SELECT * FROM orders WHERE id = ?", (oid,)).fetchone()
        if row is None:
            raise ApiError(404, f"No order with id '{oid}'.")
        items = db().execute("SELECT product_id, title, unit_price, qty FROM order_items WHERE order_id = ?", (oid,)).fetchall()
        return {**dict(row), "items": [dict(i) for i in items]}

    return app


if __name__ == "__main__":
    create_app().run(debug=True)
