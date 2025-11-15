#!/usr/bin/env python3
"""
Quick loader to insert existing AI results JSON into Supabase
"""

import json
import sys
import os
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent))

from backend_api.app.services.supabase_service import SupabaseService

def load_from_results_json():
    """Load and insert data from results.json"""
    print("📂 Loading from results.json...")
    
    try:
        with open("results.json") as f:
            results = json.load(f)
        
        # Transform results to clause format
        clauses = []
        for item in results[:50]:  # Limit to first 50 for testing
            clause = {
                "id": item.get("reg_id", f"reg_{len(clauses)}"),
                "title": item.get("label", "Unknown"),
                "text": item.get("source_line", ""),
                "type": "IR",
                "status": "Compliant" if item.get("label") == "allowed" else "Missing",
                "confidence": item.get("confidence", 0),
                "findings": len(item.get("gaps", [])),
                "linked_sections": json.dumps(item.get("evidence_matches", [])[:3]) if item.get("evidence_matches") else None
            }
            clauses.append(clause)
        
        print(f"✅ Transformed {len(clauses)} items from results.json")
        return clauses
    
    except FileNotFoundError:
        print("❌ results.json not found")
        return None

def load_from_realregs():
    """Load and insert data from sample_data/realregs2.json"""
    print("📂 Loading from sample_data/realregs2.json...")
    
    try:
        with open("sample_data/realregs2.json") as f:
            regulations = json.load(f)
        
        clauses = []
        for reg in regulations[:30]:  # Limit to first 30
            clause = {
                "id": reg.get("id", f"reg_{len(clauses)}"),
                "title": reg.get("title", ""),
                "text": reg.get("text", ""),
                "type": reg.get("analysis", {}).get("regulation_type", "IR"),
                "status": "Inconclusive",
                "confidence": float(reg.get("analysis", {}).get("importance_score", 0.5)),
                "findings": 0,
                "linked_sections": reg.get("section", "")
            }
            clauses.append(clause)
        
        print(f"✅ Transformed {len(clauses)} items from realregs2.json")
        return clauses
    
    except FileNotFoundError:
        print("❌ sample_data/realregs2.json not found")
        return None

def insert_clauses(clauses):
    """Insert clauses into Supabase"""
    if not clauses:
        print("❌ No clauses to insert")
        return
    
    print(f"\n📤 Inserting {len(clauses)} clauses into Supabase...")
    
    try:
        result = SupabaseService.insert_clauses(clauses)
        
        if result.get("success"):
            print(f"✅ Successfully inserted {result.get('inserted_count')} clauses!")
            print(f"   Response: {result}")
        else:
            print(f"❌ Insertion failed: {result.get('error')}")
    
    except Exception as e:
        print(f"❌ Error during insertion: {e}")

def main():
    """Main function"""
    print("=" * 60)
    print("Supabase AI Results Loader")
    print("=" * 60)
    
    print("\n📋 Available options:")
    print("1. Load from results.json")
    print("2. Load from sample_data/realregs2.json")
    print("3. Load both")
    print("4. Exit")
    
    choice = input("\nSelect option (1-4): ").strip()
    
    if choice == "1":
        clauses = load_from_results_json()
        if clauses:
            insert_clauses(clauses)
    
    elif choice == "2":
        clauses = load_from_realregs()
        if clauses:
            insert_clauses(clauses)
    
    elif choice == "3":
        print("\n--- Loading results.json ---")
        clauses1 = load_from_results_json()
        if clauses1:
            insert_clauses(clauses1)
        
        print("\n--- Loading realregs2.json ---")
        clauses2 = load_from_realregs()
        if clauses2:
            insert_clauses(clauses2)
    
    elif choice == "4":
        print("👋 Exiting...")
        sys.exit(0)
    
    else:
        print("❌ Invalid option")
        sys.exit(1)
    
    print("\n✅ Done!")

if __name__ == "__main__":
    main()
