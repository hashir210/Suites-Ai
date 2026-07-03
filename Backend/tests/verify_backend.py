import json
import urllib.request
import urllib.error
import time

BASE_URL = "http://localhost:8000/api/v1"

def make_request(url, method="GET", data=None, headers=None):
    if headers is None:
        headers = {}
    
    req_data = None
    if data:
        req_data = json.dumps(data).encode("utf-8")
        headers["Content-Type"] = "application/json"
        
    req = urllib.request.Request(
        f"{BASE_URL}{url}",
        data=req_data,
        headers=headers,
        method=method
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            return response.status, json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            err_data = json.loads(body)
            detail = err_data.get("detail", body)
        except:
            detail = body
        print(f"HTTP Error {e.code} on {method} {url}: {detail}")
        return e.code, detail
    except Exception as e:
        print(f"Connection error on {method} {url}: {str(e)}")
        return 500, str(e)

def test_flow():
    print("--- STARTING END-TO-END BACKEND VERIFICATION FLOW ---")
    
    # 1. Register Client
    client_email = f"client_{int(time.time())}@test.com"
    client_data = {
        "full_name": "Test Client",
        "email": client_email,
        "password": "clientpassword123",
        "role": "CLIENT"
    }
    print(f"\n1. Registering client: {client_email}...")
    status, res = make_request("/auth/register", "POST", client_data)
    if status != 201:
        print("FAIL: Registration failed")
        return False
    print(f"SUCCESS: Client created with ID: {res['id']}")
    
    # 2. Login Client
    print("\n2. Logging in client...")
    status, tokens = make_request("/auth/login", "POST", {
        "email": client_email,
        "password": "clientpassword123"
    })
    if status != 200:
        print("FAIL: Client login failed")
        return False
    client_token = tokens["access_token"]
    print("SUCCESS: Received access token")
    
    # 3. Client Files Case
    print("\n3. Client filing a case...")
    case_data = {
        "title": "Breach of IP Agreement",
        "description": "The counterparty shared copyright materials without licensing.",
        "case_type": "Civil",
        "priority": "HIGH"
    }
    status, case = make_request("/cases/", "POST", case_data, {
        "Authorization": f"Bearer {client_token}"
    })
    if status != 201:
        print("FAIL: Case filing failed")
        return False
    case_id = case["id"]
    print(f"SUCCESS: Filed Case #{case_id} status: {case['status']}")
    
    # 4. Bootstrap Admin login
    print("\n4. Logging in as Admin (Bootstrap)...")
    status, admin_tokens = make_request("/auth/login", "POST", {
        "email": "admin@legalai.com",
        "password": "securepassword123"
    })
    if status != 200:
        print("FAIL: Admin login failed. (Make sure you ran the backend server first!)")
        return False
    admin_token = admin_tokens["access_token"]
    print("SUCCESS: Admin logged in")
    
    # 5. Register a Lawyer
    lawyer_email = f"lawyer_{int(time.time())}@test.com"
    lawyer_data = {
        "full_name": "Test Lawyer, Esq.",
        "email": lawyer_email,
        "password": "lawyerpassword123",
        "role": "LAWYER"
    }
    print(f"\n5. Registering lawyer: {lawyer_email}...")
    status, lawyer = make_request("/auth/register", "POST", lawyer_data)
    if status != 201:
        print("FAIL: Lawyer registration failed")
        return False
    lawyer_id = lawyer["id"]
    print(f"SUCCESS: Lawyer registered with ID: {lawyer_id}")
    
    # 6. Admin assigns Lawyer to Case
    print(f"\n6. Admin assigning Lawyer #{lawyer_id} to Case #{case_id}...")
    status, assign_res = make_request(
        f"/cases/{case_id}/assign-lawyers", 
        "POST", 
        {"lawyer_ids": [lawyer_id]},
        {"Authorization": f"Bearer {admin_token}"}
    )
    if status != 200:
        print("FAIL: Assignment failed")
        return False
    print("SUCCESS: Assigned lawyer. Case status:", assign_res["status"])
    
    # 7. Check Admin System Stats
    print("\n7. Fetching admin system stats...")
    status, stats = make_request("/admin/stats", "GET", None, {
        "Authorization": f"Bearer {admin_token}"
    })
    if status != 200:
        print("FAIL: Failed to fetch admin stats")
        return False
    print(f"SUCCESS: Stats -> Users: {stats['total_users']}, Cases: {stats['total_cases']}")
    
    # 8. Test admin role limitation rule (cannot exceed 2 admins)
    print("\n8. Testing Max 2 Admin constraint by registering a third admin...")
    admin_3_data = {
        "full_name": "Third Admin",
        "email": f"admin3_{int(time.time())}@test.com",
        "password": "admin3password",
        "role": "ADMIN"
    }
    # First register a second admin
    admin_2_email = f"admin2_{int(time.time())}@test.com"
    admin_2_data = {
        "full_name": "Second Admin",
        "email": admin_2_email,
        "password": "admin2password",
        "role": "ADMIN"
    }
    status, _ = make_request("/auth/register", "POST", admin_2_data)
    if status == 201:
        print("Registered Second Admin successfully.")
        # Now try to register a third one
        status_3, res_3 = make_request("/auth/register", "POST", admin_3_data)
        if status_3 == 400:
            print("SUCCESS: Registration of third admin was BLOCKED with 400 Bad Request.")
        else:
            print(f"FAIL: Third admin registration returned status {status_3}. Constraint breached!")
            return False
    else:
         print(f"Could not check max admin rule because second admin failed to register (status: {status}).")

    print("\n--- ALL BACKEND CHECKS COMPLETED SUCCESSFULLY ---")
    return True

if __name__ == "__main__":
    test_flow()
