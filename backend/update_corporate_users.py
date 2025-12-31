"""
Script to update existing Corporate users to Admin role
Run this after deploying the frontend changes to fix existing accounts
"""
import sqlite3
import os

# Get the database path
db_path = os.path.join(os.path.dirname(__file__), 'scmsync.db')

def update_corporate_users():
    """Update all users with assigned_location='Corporate' to have Admin role"""
    try:
        # Connect to the database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Find users with Corporate location
        cursor.execute("""
            SELECT id, name, email, role, assigned_location 
            FROM users 
            WHERE assigned_location = 'Corporate'
        """)
        
        corporate_users = cursor.fetchall()
        
        if not corporate_users:
            print("No Corporate users found in the database.")
            return
        
        print(f"Found {len(corporate_users)} Corporate user(s):")
        for user in corporate_users:
            user_id, name, email, role, location = user
            print(f"  - {name} ({email}) - Current role: {role}")
        
        # Update their roles to Admin
        cursor.execute("""
            UPDATE users 
            SET role = 'Admin' 
            WHERE assigned_location = 'Corporate'
        """)
        
        rows_updated = cursor.rowcount
        conn.commit()
        
        print(f"\n✓ Successfully updated {rows_updated} user(s) to Admin role")
        
        # Verify the update
        cursor.execute("""
            SELECT id, name, email, role, assigned_location 
            FROM users 
            WHERE assigned_location = 'Corporate'
        """)
        
        updated_users = cursor.fetchall()
        print("\nUpdated users:")
        for user in updated_users:
            user_id, name, email, role, location = user
            print(f"  - {name} ({email}) - New role: {role}")
        
        conn.close()
        
    except sqlite3.Error as e:
        print(f"Database error: {e}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Updating Corporate users to Admin role...\n")
    update_corporate_users()