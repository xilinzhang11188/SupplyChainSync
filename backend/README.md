# SCMSync Backend API

FastAPI-based backend for Supply Chain Management & Synchronization system.

## Features

- **Authentication**: JWT-based authentication with role-based access control
- **Inventory Management**: CRUD operations for inventory items across multiple locations
- **Sales Forecasts**: Manage sales forecasts for products
- **Cost Calculations**: Track and calculate costs for inventory shortages
- **Activity Logs**: Comprehensive logging of all inventory changes
- **User Management**: Admin-controlled user management with roles (Admin, Editor, Viewer)

## Tech Stack

- **FastAPI**: Modern, fast web framework for building APIs
- **SQLAlchemy**: SQL toolkit and ORM
- **Pydantic**: Data validation using Python type annotations
- **JWT**: JSON Web Tokens for authentication
- **SQLite**: Database (easily switchable to PostgreSQL/MySQL)

## Data Persistence

**IMPORTANT**: Your data (users, inventory, forecasts) is stored in `scmsync.db` and is now **permanently preserved**.

- ✅ The database file is tracked by git
- ✅ Your account and data will persist across restarts
- ✅ No automatic cleanup or deletion occurs

For detailed information about database management and backups, see [`DATABASE_PERSISTENCE.md`](DATABASE_PERSISTENCE.md).

## Setup

### Prerequisites

- Python 3.8+
- pip

### Installation

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env` with your settings (especially SECRET_KEY for production)

5. Seed the database:
```bash
python seed_data.py
```

### Running the Server

Development mode with auto-reload:
```bash
uvicorn main:app --reload
```

Or using Python directly:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

## API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Default Test Credentials

After seeding the database, you can use these credentials:

- **Admin**: maria@supplysync.com / password
- **Editor**: carlos@supplysync.com / password
- **Viewer**: sarah@supplysync.com / password

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login and get access token
- `GET /api/auth/me` - Get current user info

### Inventory
- `GET /api/inventory` - Get all inventory items (with filters)
- `GET /api/inventory/{id}` - Get specific item
- `POST /api/inventory` - Create new item (Admin/Editor)
- `PUT /api/inventory/{id}` - Update item (Admin/Editor)
- `DELETE /api/inventory/{id}` - Delete item (Admin)
- `GET /api/inventory/{id}/logs` - Get item history

### Forecasts
- `GET /api/forecasts` - Get all forecasts
- `GET /api/forecasts/{id}` - Get specific forecast
- `POST /api/forecasts` - Create forecast (Admin/Editor)
- `PUT /api/forecasts/{id}` - Update forecast (Admin/Editor)
- `DELETE /api/forecasts/{id}` - Delete forecast (Admin)

### Cost Calculations
- `GET /api/calculations` - Get all calculations
- `GET /api/calculations/{id}` - Get specific calculation
- `POST /api/calculations` - Create calculation (Admin/Editor)
- `DELETE /api/calculations/{id}` - Delete calculation (Admin)

### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/{id}` - Get specific user (Admin)
- `POST /api/users` - Create user (Admin)
- `PUT /api/users/{id}` - Update user (Admin)
- `DELETE /api/users/{id}` - Delete user (Admin)

### Logs
- `GET /api/logs` - Get activity logs (with filters)

## Role-Based Access Control

- **Admin**: Full access to all endpoints including user management
- **Editor**: Can create, read, and update inventory, forecasts, and calculations across all locations
- **LocationEditor**: Can create, read, and update inventory only for their assigned location. Can also manage forecasts and calculations
- **Viewer**: Read-only access to all data. Cannot create, update, or delete any resources

## Database Schema

### Users
- id, name, email, hashed_password, role, avatar

### Inventory Items
- id, name, location, type, quantity, reorder_threshold, unit_cost, notes, last_updated

### Inventory Logs
- id, item_id, item_name, user_id, user_name, action, previous_quantity, new_quantity, timestamp, note

### Sales Forecasts
- id, product_id, product_name, period, target_units, status

### Cost Calculations
- id, item_id, item_name, units_short, sales_price, expedite_cost, clv_risk, total_cost, timestamp

## Development

### Project Structure
```
backend/
├── app/
│   ├── models/          # SQLAlchemy models
│   ├── routers/         # API route handlers
│   ├── schemas/         # Pydantic schemas
│   ├── utils/           # Utility functions (auth, etc.)
│   ├── config.py        # Configuration
│   └── database.py      # Database setup
├── main.py              # FastAPI application
├── seed_data.py         # Database seeding script
├── requirements.txt     # Python dependencies
└── .env.example         # Environment variables template
```

### Adding New Features

1. Create model in `app/models/`
2. Create schema in `app/schemas/`
3. Create router in `app/routers/`
4. Register router in `main.py`

## Production Deployment

1. Change `SECRET_KEY` in `.env` to a secure random string
2. Use a production database (PostgreSQL recommended)
3. Set `DATABASE_URL` in `.env`
4. Use a production ASGI server like Gunicorn with Uvicorn workers:
```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

## License

MIT