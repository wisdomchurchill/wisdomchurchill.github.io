# Bazaarly API

A small REST back end for the Bazaarly store demo, written in Python with Flask and SQLite.

- Products with search, category and price filters, sorting and pagination
- Carts: create, add items (quantities merge), update, remove
- Orders: validated input, totals (delivery, 5% tax) worked out on the server, stock reduced
- JSON errors with the field that caused them, and CORS so a front end can call it
- 11 pytest tests

No payment step: orders are saved with status `placed`.

## Run it

```bash
cd api
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py                 # http://127.0.0.1:5000/api/products
python -m pytest -q           # run the tests
```

The database file `bazaarly.db` is created and filled from `products.json` on first run.

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/categories` | Categories with product counts |
| GET | `/api/products` | List products. Query: `q`, `category`, `min_price`, `max_price`, `fast=1`, `sort` (`featured`, `price_asc`, `price_desc`, `rating`), `page`, `per_page` (max 50) |
| GET | `/api/products/<id>` | One product |
| POST | `/api/carts` | Create a cart |
| GET | `/api/carts/<id>` | Cart with line totals and subtotal |
| POST | `/api/carts/<id>/items` | Add `{ "product_id": "p08", "qty": 2 }` |
| PATCH | `/api/carts/<id>/items/<product_id>` | Set quantity `{ "qty": 1 }` |
| DELETE | `/api/carts/<id>/items/<product_id>` | Remove an item |
| POST | `/api/orders` | Place an order `{ "cart_id", "name", "email", "address", "speed": "standard" \| "fast" \| "pickup" }` |
| GET | `/api/orders/<id>` | Order with its items |

## Example

```bash
curl -X POST localhost:5000/api/carts
curl -X POST localhost:5000/api/carts/<cart_id>/items -H "Content-Type: application/json" -d '{"product_id":"p08","qty":2}'
curl -X POST localhost:5000/api/orders -H "Content-Type: application/json" \
  -d '{"cart_id":"<cart_id>","name":"Ama Mensah","email":"ama@example.com","address":"12 Oxford Street, Accra","speed":"fast"}'
```
