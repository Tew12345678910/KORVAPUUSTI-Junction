#!/usr/bin/env python3
"""
Test script to insert AI-generated JSON data into Supabase
"""

import json
import requests
import sys

# API base URL
API_URL = "http://localhost:3000/api"

def test_insert_clauses():
    """Test inserting clauses into Supabase"""
    
    # Sample AI-generated regulation data (similar to your results.json structure)
    clauses_data = {
        "clauses": [
            {
                "id": "145.A.7(a)(10)",
                "title": "Regulation 145.A.7(a)(10)",
                "text": "Any amendments that are not included in the scope of the procedure referred to in point (a)(10), as well as any amendments related to the changes listed in point 145.A.85(a), shall be approved by the competent authority.",
                "type": "IR",
                "status": "Compliant",
                "confidence": 0.95,
                "linked_sections": "145.A.85(a)",
                "findings": 0,
                "regulation_text": "EASA Regulation EU No 1321/2014"
            },
            {
                "id": "145.A.15",
                "title": "Application for an organisation certificate",
                "text": "An application for a certificate or an amendment to an existing certificate in accordance with this Annex shall be made in a form and manner established by the competent authority.",
                "type": "IR",
                "status": "Partial",
                "confidence": 0.78,
                "linked_sections": "145.A.1, 145.A.20",
                "findings": 3,
                "regulation_text": "EASA Regulation EU No 1321/2014"
            },
            {
                "id": "145.A.20",
                "title": "Personnel requirements",
                "text": "The organisation shall ensure that all personnel are adequately qualified and trained.",
                "type": "IR",
                "status": "Missing",
                "confidence": 0.45,
                "linked_sections": "145.A.21",
                "findings": 5,
                "regulation_text": "EASA Regulation EU No 1321/2014"
            }
        ]
    }
    
    print("📤 Inserting clauses into Supabase...")
    print(f"Endpoint: POST {API_URL}/supabase/insert-clauses")
    
    try:
        response = requests.post(
            f"{API_URL}/supabase/insert-clauses",
            json=clauses_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"Status Code: {response.status_code}")
        result = response.json()
        print(f"Response: {json.dumps(result, indent=2)}")
        
        if response.status_code == 201:
            print("✅ Successfully inserted clauses!")
            return True
        else:
            print("❌ Failed to insert clauses")
            return False
    
    except requests.exceptions.ConnectionError:
        print("❌ Connection error: Make sure the backend server is running")
        print(f"   Run: cd backend_api && python run.py")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_get_clauses():
    """Test retrieving clauses from Supabase"""
    
    print("\n📥 Retrieving clauses from Supabase...")
    print(f"Endpoint: GET {API_URL}/supabase/get-clauses")
    
    try:
        response = requests.get(f"{API_URL}/supabase/get-clauses")
        
        print(f"Status Code: {response.status_code}")
        result = response.json()
        
        if response.status_code == 200:
            print(f"✅ Retrieved {result.get('count')} clauses")
            print(json.dumps(result, indent=2))
            return True
        else:
            print("❌ Failed to retrieve clauses")
            return False
    
    except requests.exceptions.ConnectionError:
        print("❌ Connection error: Make sure the backend server is running")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_get_clauses_filtered():
    """Test retrieving filtered clauses"""
    
    print("\n🔍 Retrieving clauses with filters...")
    print(f"Endpoint: GET {API_URL}/supabase/get-clauses?status=Compliant")
    
    try:
        response = requests.get(f"{API_URL}/supabase/get-clauses?status=Compliant")
        
        print(f"Status Code: {response.status_code}")
        result = response.json()
        
        if response.status_code == 200:
            print(f"✅ Retrieved {result.get('count')} compliant clauses")
            for clause in result.get('clauses', [])[:3]:  # Show first 3
                print(f"  - {clause.get('id')}: {clause.get('status')}")
            return True
        else:
            print("❌ Failed to retrieve filtered clauses")
            return False
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_update_clause():
    """Test updating a clause"""
    
    clause_id = "145.A.7(a)(10)"
    update_data = {
        "status": "Compliant",
        "confidence": 0.98,
        "findings": 0
    }
    
    print(f"\n✏️  Updating clause {clause_id}...")
    print(f"Endpoint: PATCH {API_URL}/supabase/update-clause/{clause_id}")
    
    try:
        response = requests.patch(
            f"{API_URL}/supabase/update-clause/{clause_id}",
            json=update_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"Status Code: {response.status_code}")
        result = response.json()
        
        if response.status_code == 200:
            print("✅ Successfully updated clause!")
            print(json.dumps(result, indent=2))
            return True
        else:
            print("❌ Failed to update clause")
            return False
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def main():
    """Run all tests"""
    print("=" * 60)
    print("Supabase Integration Test Suite")
    print("=" * 60)
    
    print("\n⚠️  Make sure your backend server is running!")
    print("   Command: cd backend_api && python run.py")
    print("\n" + "=" * 60 + "\n")
    
    # Run tests
    results = {
        "Insert Clauses": test_insert_clauses(),
        "Get Clauses": test_get_clauses(),
        "Get Clauses Filtered": test_get_clauses_filtered(),
        "Update Clause": test_update_clause()
    }
    
    # Summary
    print("\n" + "=" * 60)
    print("Test Summary:")
    print("=" * 60)
    for test_name, passed in results.items():
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{test_name}: {status}")
    
    passed_count = sum(1 for v in results.values() if v)
    total_count = len(results)
    print(f"\nTotal: {passed_count}/{total_count} tests passed")

if __name__ == "__main__":
    main()
