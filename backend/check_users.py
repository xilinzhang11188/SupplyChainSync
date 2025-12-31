"""
Script to check all users in the database
"""
import sqlite3
import os

# Get the database path
db_path = os.path.join(os.path.dirname(__file__), 'scmsync.db')

def check_users():
    """Check all users in the database"""
    try:
        # Connect to the database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Get all users
        cursor.execute("""
            SELECT id, name, email, role, assigned_location 
            FROM users
        """)
        
        users = cursor.fetchall()
        
        if not users:
            print("No users found in the database.")
        else:
            print(f"Found {len(users)} user(s) in the database:\n")
            print(f"{'Name':<25} {'Email':<30} {'Role':<20} {'Location':<20}")
            print("-" * 95)
            for user in users:
                user_id, name, email, role, location = user
                location_str = location if location else "(none)"
                print(f"{name:<25} {email:<30} {role:<20} {location_str:<20}")
        
        conn.close()
        
    except sqlite3.Error as e:
        print(f"Database error: {e}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Checking users in database...\n")
    check_users()