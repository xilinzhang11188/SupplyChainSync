import sqlite3
from passlib.context import CryptContext

# Connect to database
conn = sqlite3.connect('scm_inventory.db')
cursor = conn.cursor()

# Get all users
cursor.execute("SELECT id, name, email, role, assigned_location, hashed_password FROM users")
users = cursor.fetchall()

print("=== Users in Database ===")
for user in users:
    print(f"\nID: {user[0]}")
    print(f"Name: {user[1]}")
    print(f"Email: {user[2]}")
    print(f"Role: {user[3]}")
    print(f"Location: {user[4]}")
    print(f"Hashed Password: {user[5][:50]}...")

# Test password verification
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

print("\n\n=== Password Verification Test ===")
test_email = input("Enter email to test: ")
test_password = input("Enter password to test: ")

cursor.execute("SELECT hashed_password FROM users WHERE email = ?", (test_email,))
result = cursor.fetchone()

if result:
    hashed_password = result[0]
    is_valid = pwd_context.verify(test_password, hashed_password)
    print(f"\nPassword verification result: {is_valid}")
    
    # Also test hashing the password and comparing
    new_hash = pwd_context.hash(test_password)
    print(f"New hash would be: {new_hash[:50]}...")
    print(f"Stored hash is: {hashed_password[:50]}...")
else:
    print(f"No user found with email: {test_email}")

conn.close()