"""Test script for deployed Firebase Function"""
import requests
import json
import time
import os

# Your deployed function URL
BASE_URL = "https://moe-compliance-api-67l2d3runa-uc.a.run.app"

def test_health_check():
    """Test basic connectivity"""
    print("\n🔍 Testing health check endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/api/ping", timeout=10)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False

def test_upload_moe():
    """Test uploading MOE document"""
    print("\n📤 Uploading MOE document...")
    
    # Check if MOE file exists
    moe_path = "sample_data/books/moe_real_parsed.json"
    if not os.path.exists(moe_path):
        print(f"   ⚠️ MOE file not found at {moe_path}, using minimal test data")
        # Create minimal test MOE
        test_moe = {
            "sections": [
                {
                    "number": "1.1",
                    "text": "This is a test MOE section about maintenance facilities and office accommodation for staff."
                }
            ]
        }
        
        try:
            response = requests.post(
                f"{BASE_URL}/api/moe/upload",
                json=test_moe,
                timeout=30
            )
            
            print(f"   Status: {response.status_code}")
            
            if response.status_code in [200, 201]:
                data = response.json()
                print(f"   ✅ MOE uploaded!")
                print(f"   MOE ID: {data.get('moe_id')}")
                return data.get('moe_id')
            else:
                print(f"   ❌ Error: {response.text}")
                return None
        except Exception as e:
            print(f"   ❌ Error: {e}")
            return None
    
    # Upload actual MOE file
    try:
        with open(moe_path, 'r', encoding='utf-8') as f:
            files = {'file': ('moe.json', f, 'application/json')}
            response = requests.post(
                f"{BASE_URL}/api/moe/upload",
                files=files,
                timeout=30
            )
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code in [200, 201]:
            data = response.json()
            print(f"   ✅ MOE uploaded!")
            print(f"   MOE ID: {data.get('moe_id')}")
            return data.get('moe_id')
        else:
            print(f"   ❌ Error: {response.text}")
            return None
            
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return None

def test_start_audit(moe_id):
    """Test starting an audit with sample requirements"""
    print("\n🚀 Testing audit start...")
    
    # Sample requirement
    requirements = [
        {
            "id": "145.A.30(e)",
            "text": "Aircraft maintenance staff should be provided with an office accommodation or a crew room, as appropriate, and an area suitable for the study of maintenance instructions and completion of maintenance records."
        }
    ]
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/audits",
            json={
                "moe_id": moe_id,
                "requirements": requirements
            },
            timeout=30
        )
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Audit started!")
            print(f"   Audit ID: {data.get('audit_id')}")
            print(f"   Status: {data.get('status')}")
            return data.get('audit_id')
        else:
            print(f"   ❌ Error: {response.text}")
            return None
            
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return None

def test_check_progress(audit_id):
    """Test progress polling"""
    print(f"\n📊 Checking progress for audit {audit_id}...")
    
    max_attempts = 60  # 10 minutes max (10 second intervals)
    attempt = 0
    
    while attempt < max_attempts:
        try:
            response = requests.get(
                f"{BASE_URL}/api/audits/{audit_id}/progress",
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                status = data.get('status')
                
                if status == 'COMPLETED':
                    print(f"   ✅ Audit completed!")
                    print(f"   Processed: {data.get('completed')}/{data.get('total')} requirements")
                    print(f"   Coverage: {data.get('coverage_percentage', 0):.1f}%")
                    print(f"   MOE Coverage: {data.get('moe_coverage_percentage', 0):.1f}%")
                    return True
                elif status == 'FAILED':
                    print(f"   ❌ Audit failed: {data.get('error')}")
                    return False
                else:
                    # Still processing
                    completed = data.get('completed', 0)
                    total = data.get('total', 0)
                    coverage = data.get('moe_coverage_percentage', 0)
                    print(f"   ⏳ Processing... {completed}/{total} ({coverage:.1f}% MOE coverage)")
                    time.sleep(10)
                    attempt += 1
            else:
                print(f"   ❌ Error: {response.status_code} - {response.text}")
                return False
                
        except Exception as e:
            print(f"   ❌ Error: {e}")
            return False
    
    print(f"   ⚠️ Timeout after {max_attempts * 10} seconds")
    return False

def test_get_results(audit_id):
    """Test getting final results"""
    print(f"\n📄 Getting results for audit {audit_id}...")
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/audits/{audit_id}",
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Results retrieved!")
            print(f"\n   Summary:")
            print(f"   - Status: {data.get('status')}")
            print(f"   - Total Requirements: {len(data.get('results', []))}")
            print(f"   - Coverage: {data.get('coverage_report', {}).get('coverage_percentage', 0):.1f}%")
            
            # Show first result
            results = data.get('results', [])
            if results:
                first = results[0]
                print(f"\n   First Result:")
                print(f"   - Regulation: {first.get('regulation_id')}")
                print(f"   - Compliant: {first.get('compliant')}")
                print(f"   - Explanation: {first.get('explanation', 'N/A')[:100]}...")
            
            return True
        else:
            print(f"   ❌ Error: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return False

def main():
    print("=" * 60)
    print("🧪 TESTING DEPLOYED FIREBASE FUNCTION")
    print("=" * 60)
    print(f"URL: {BASE_URL}")
    
    # Test 1: Health check
    if not test_health_check():
        print("\n❌ Health check failed. Stopping tests.")
        return
    
    # Test 2: Upload MOE
    moe_id = test_upload_moe()
    if not moe_id:
        print("\n❌ Failed to upload MOE. Stopping tests.")
        return
    
    # Test 3: Start audit
    audit_id = test_start_audit(moe_id)
    if not audit_id:
        print("\n❌ Failed to start audit. Stopping tests.")
        return
    
    # Test 4: Check progress
    if not test_check_progress(audit_id):
        print("\n❌ Progress check failed. Stopping tests.")
        return
    
    # Test 5: Get results
    test_get_results(audit_id)
    
    print("\n" + "=" * 60)
    print("✅ ALL TESTS COMPLETED!")
    print("=" * 60)

if __name__ == "__main__":
    main()
