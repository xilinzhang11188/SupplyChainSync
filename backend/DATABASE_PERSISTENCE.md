# Database Persistence Guide

## Overview
SCMSync uses SQLite for data storage. This document explains how data persistence works and how to ensure your data is preserved.

## Database Location
- **File**: `scmsync.db`
- **Path**: `SCMSync/backend/scmsync.db`
- **Type**: SQLite database

## Data Persistence

### ✅ What's Preserved
- User accounts and credentials
- Inventory items
- Forecasts
- Calculations
- All application data

### 🔒 Database Protection
The database file (`scmsync.db`) is now **tracked by git** to ensure data persistence across:
- Git operations (pull, push, clone)
- System restarts
- Application restarts

## Important Notes

### Database File Management
1. **DO NOT DELETE** the `scmsync.db` file - this contains all your data
2. The database is automatically created on first run if it doesn't exist
3. The database schema is automatically updated on application startup

### Backup Recommendations
For production use, consider:
1. Regular backups of `scmsync.db`
2. Using a more robust database (PostgreSQL, MySQL) for production
3. Implementing automated backup scripts

### Migration to Production Database
To migrate from SQLite to a production database:

1. Update `.env` file:
```env
DATABASE_URL=postgresql://user:password@localhost/scmsync
```

2. Install database driver:
```bash
pip install psycopg2-binary  # For PostgreSQL
# or
pip install pymysql  # For MySQL
```

3. Run migrations to create tables in the new database

## Troubleshooting

### Data Loss Issues
If you experience data loss:

1. **Check if database file exists**:
   ```bash
   ls -la scmsync.db
   ```

2. **Verify .env configuration**:
   - Ensure `DATABASE_URL=sqlite:///./scmsync.db` is set correctly
   - Check that the path is relative to the backend directory

3. **Check file permissions**:
   - Ensure the application has read/write access to `scmsync.db`

4. **Review git status**:
   ```bash
   git status scmsync.db
   ```
   - The file should be tracked (not ignored)

### Database Corruption
If the database becomes corrupted:

1. Stop the application
2. Backup the corrupted `scmsync.db` file
3. Delete the corrupted file
4. Restart the application (a new database will be created)
5. Re-register users and re-enter data

## Development vs Production

### Development (Current Setup)
- SQLite database
- File-based storage
- Simple, no additional setup required
- Suitable for single-user or small team use

### Production Recommendations
- Use PostgreSQL or MySQL
- Implement proper backup strategies
- Use database migrations (Alembic)
- Set up database replication for high availability

## Configuration

The database configuration is managed through environment variables in `.env`:

```env
DATABASE_URL=sqlite:///./scmsync.db
```

For other databases:
```env
# PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/scmsync

# MySQL
DATABASE_URL=mysql://user:password@localhost:3306/scmsync
```

## Support

If you continue to experience data loss issues:
1. Check the application logs
2. Verify the database file exists and has correct permissions
3. Ensure the `.env` file is properly configured
4. Contact support with details about when data loss occurs