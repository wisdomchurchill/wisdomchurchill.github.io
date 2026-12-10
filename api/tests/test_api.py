import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import create_app  # noqa: E402


@pytest.fixture
def client(tmp_path):
    app = create_app(str(tmp_path / "test.db"))
    app.testing = True
    return app.test_client()


def new_cart(client):
    return client.post("/api/carts").get_json()["id"]


def test_health(client):
    assert client.get("/api/health").get_json() == {"status": "ok"}


def test_categories_have_counts(client):
    cats = client.get("/api/categories").get_json()["categories"]
    assert len(cats) == 8
    assert sum(c["product_count"] for c in cats) == 36


def test_list_products_paginates(client):
    data = client.get("/api/products?per_page=10&page=2").get_json()
    assert data["total"] == 36 and data["pages"] == 4 and data["page"] == 2
    assert len(data["products"]) == 10


def test_search_and_filters(client):
    data = client.get("/api/products?q=headphones").get_json()
    assert data["total"] == 2
    cheap = client.get("/api/products?category=books&max_price=20&sort=price_asc").get_json()["products"]
    assert [p["price"] for p in cheap] == sorted(p["price"] for p in cheap)
    assert all(p["category"] == "books" and p["price"] <= 20 for p in cheap)


def test_bad_query_params(client):
    assert client.get("/api/products?sort=random").status_code == 400
    assert client.get("/api/products?per_page=500").status_code == 400
    assert client.get("/api/products?min_price=abc").status_code == 400


def test_product_detail_and_404(client):
    p = client.get("/api/products/p01").get_json()
    assert p["brand"] == "Sonora" and p["discount_percent"] == 28
    assert client.get("/api/products/nope").status_code == 404


def test_cart_add_merge_update_remove(client):
    cid = new_cart(client)
    client.post(f"/api/carts/{cid}/items", json={"product_id": "p08", "qty": 1})
    cart = client.post(f"/api/carts/{cid}/items", json={"product_id": "p08", "qty": 2}).get_json()
    assert cart["items"][0]["qty"] == 3 and cart["subtotal"] == 284.97
    cart = client.patch(f"/api/carts/{cid}/items/p08", json={"qty": 1}).get_json()
    assert cart["subtotal"] == 94.99
    cart = client.delete(f"/api/carts/{cid}/items/p08").get_json()
    assert cart["items"] == [] and cart["subtotal"] == 0


def test_cart_rejects_bad_quantities(client):
    cid = new_cart(client)
    assert client.post(f"/api/carts/{cid}/items", json={"product_id": "p08", "qty": 0}).status_code == 400
    assert client.post(f"/api/carts/{cid}/items", json={"product_id": "p08", "qty": "2"}).status_code == 400
    # p01 has 3 in stock
    assert client.post(f"/api/carts/{cid}/items", json={"product_id": "p01", "qty": 4}).status_code == 409


def test_order_totals_are_computed_on_server(client):
    cid = new_cart(client)
    client.post(f"/api/carts/{cid}/items", json={"product_id": "p08", "qty": 2})
    client.post(f"/api/carts/{cid}/items", json={"product_id": "p17", "qty": 1})
    res = client.post("/api/orders", json={"cart_id": cid, "name": "Ama Mensah", "email": "ama@example.com",
                                           "address": "12 Oxford Street, Accra", "speed": "fast", "total": 1})
    assert res.status_code == 201
    o = res.get_json()
    assert o["subtotal"] == 273.98 and o["delivery"] == 6.99 and o["tax"] == 13.70 and o["total"] == 294.67
    assert len(o["items"]) == 2 and o["status"] == "placed"
    assert client.get(f"/api/carts/{cid}").get_json()["items"] == []
    assert client.get("/api/products/p08").get_json()["stock"] == 38  # 40 in stock, 2 sold


def test_free_standard_delivery_over_threshold(client):
    cid = new_cart(client)
    client.post(f"/api/carts/{cid}/items", json={"product_id": "p11", "qty": 2})
    o = client.post("/api/orders", json={"cart_id": cid, "name": "K", "email": "k@example.com", "address": "Kumasi"}).get_json()
    assert o["delivery"] == 0


def test_order_validation(client):
    cid = new_cart(client)
    assert client.post("/api/orders", json={"cart_id": cid, "name": "A", "email": "a@b.co", "address": "x"}).status_code == 409
    client.post(f"/api/carts/{cid}/items", json={"product_id": "p11"})
    res = client.post("/api/orders", json={"cart_id": cid, "name": "A", "email": "not-an-email", "address": "x"})
    assert res.status_code == 400 and res.get_json()["field"] == "email"
    assert client.post("/api/orders", data="nope").status_code == 400
