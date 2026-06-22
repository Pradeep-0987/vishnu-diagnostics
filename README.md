# Vishnu Diagnostics — Dynamic Price List System

## Project Structure

```
vishnu-diagnostics/
├── backend/
│   ├── server.js        ← Express API server
│   ├── tests.json       ← JSON database (169 tests from price list PDF)
│   └── package.json
└── frontend/
    ├── index.html       ← Patient-facing booking page
    └── admin.html       ← Admin dashboard
```

---

## Quick Start

### 1. Install & start the backend

```bash
cd backend
npm install
npm start
```

The API will run at **http://localhost:3001**

### 2. Open the frontend

Open `frontend/index.html` and `frontend/admin.html` directly in a browser,
**or** serve them via the backend (it serves the frontend folder as static files):

```
http://localhost:3001/          → Patient booking page
http://localhost:3001/admin.html → Admin dashboard
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tests` | List all tests (supports `?search=` and `?category=`) |
| GET | `/api/tests/categories` | List all unique categories |
| GET | `/api/tests/:id` | Get a single test by ID |
| POST | `/api/tests` | Add a new test |
| PUT | `/api/tests/:id` | Update a test (name, price, method, sampleType, tat, category) |
| DELETE | `/api/tests/:id` | Delete a test |

### Example: Add a new test

```bash
curl -X POST http://localhost:3001/api/tests \
  -H "Content-Type: application/json" \
  -d '{"name":"Serum Zinc","price":850,"method":"AAS","sampleType":"1-2 ml Serum","tat":"2 Days","category":"Biochemistry"}'
```

### Example: Update price

```bash
curl -X PUT http://localhost:3001/api/tests/t001 \
  -H "Content-Type: application/json" \
  -d '{"price":550}'
```

---

## How It Works

1. **`tests.json`** is the source of truth — all 169 tests from the Vishnu Diagnostics price list PDF, with fields: `id`, `name`, `price`, `method`, `sampleType`, `tat`, `category`.

2. **`server.js`** exposes a REST API over `tests.json`. Every create/update/delete is immediately persisted to disk.

3. **`frontend/index.html`** fetches tests from `GET /api/tests` on load — no hardcoding. Category filter dropdown is also populated dynamically.

4. **`frontend/admin.html`** uses `POST/PUT/DELETE /api/tests` to manage the test list. "Save All Price Changes" syncs all inline-edited prices to the API in one click.

---

## Categories

Tests are automatically grouped into these categories (from the price list):

Allergy · Biochemistry · Blood · Cancer Markers · Cardiac · Coagulation ·
Diabetes · Genetics · Histopathology · Hormone · Immunology · Kidney · Liver ·
Microbiology · Molecular · Serology · Thyroid · Vitamin

---

## Extending to MongoDB

To use MongoDB instead of the flat JSON file, install `mongoose` and replace the
`readDB` / `writeDB` helpers in `server.js` with a Mongoose model. The route
handlers don't need to change.
