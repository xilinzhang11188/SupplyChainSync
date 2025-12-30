"""Migration script to add assigned_location column to users table"""
import sqlite3

def migrate():
    conn = sqlite3.connect('scmsync.db')
    cursor = conn.cursor()
    
    try:
        # Check if column exists
        cursor.execute("PRAGMA table_info(users)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'assigned_location' not in columns:
            print("Adding assigned_location column to users table...")
            cursor.execute("ALTER TABLE users ADD COLUMN assigned_location VARCHAR")
            conn.commit()
            print("Migration completed successfully!")
        else:
            print("Column assigned_location already exists. No migration needed.")
    
    except Exception as e:
        print(f"Error during migration: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()