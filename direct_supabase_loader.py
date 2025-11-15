#!/usr/bin/env python3
"""
Direct Supabase insertion from your existing JSON files
No need for backend server - connects directly to Supabase
"""

import json
import sys
import os
from pathlib import Path
from dotenv import load_dotenv
import uuid

# Load environment variables
load_dotenv(".env.local")

try:
    from supabase import create_client, Client
except ImportError:
    print("❌ supabase not installed. Run: pip install supabase python-dotenv")
    sys.exit(1)

class DirectSupabaseLoader:
    """Direct loader for Supabase without backend"""
    
    def __init__(self):
        """Initialize Supabase client"""
        self.url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
        self.key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        
        if not self.url or not self.key:
            raise ValueError("Missing Supabase credentials in .env.local")
        
        self.client = create_client(self.url, self.key)
        print(f"✅ Connected to Supabase")
    
    def load_results_json(self):
        """Load and insert from results.json"""
        print("\n📂 Loading results.json...")
        
        try:
            with open("results.json") as f:
                results = json.load(f)
            
            print(f"📊 Found {len(results)} items in results.json")
            
            # Transform
            clauses = []
            for i, item in enumerate(results):
                # Normalize fields and ensure numeric types where appropriate
                confidence_val = item.get("confidence", 0)
                try:
                    confidence_val = float(confidence_val)
                except Exception:
                    confidence_val = 0.0

                clause = {
                    "id": item.get("reg_id", f"result_{i}"),
                    "title": item.get("label", "Unknown"),
                    "text": item.get("source_line", "")[:500] if item.get("source_line") else "",
                    "type": "IR",
                    "status": "Compliant" if item.get("label") == "allowed" else "Missing",
                    "confidence": confidence_val,
                    "findings": int(len(item.get("gaps", []))),
                    "linked_sections": None,
                    "regulation_text": None,
                    "data": item
                }
                if clause["id"]:  # Only add if ID exists
                    clauses.append(clause)
            
            if clauses:
                self._insert_clauses(clauses, "results.json")
                return len(clauses)
            else:
                print("❌ No valid clauses found")
                return 0
        
        except FileNotFoundError:
            print("❌ results.json not found")
            return 0
    
    def load_realregs(self):
        """Load and insert from sample_data/realregs2.json"""
        print("\n📂 Loading sample_data/realregs2.json...")
        
        try:
            with open("sample_data/realregs2.json") as f:
                regulations = json.load(f)
            
            print(f"📊 Found {len(regulations)} items in realregs2.json")
            
            clauses = []
            for reg in regulations:
                # Normalize confidence
                conf = reg.get("analysis", {}).get("importance_score", 0.5)
                try:
                    conf = float(conf)
                except Exception:
                    conf = 0.5

                clause = {
                    "id": reg.get("id"),
                    "title": reg.get("title", "")[:100],
                    "text": reg.get("text", "")[:500],
                    "type": "IR",
                    "status": "Inconclusive",
                    "confidence": conf,
                    "findings": 0,
                    "linked_sections": reg.get("section", ""),
                    "regulation_text": reg.get("text", "")[:1000],
                    "data": reg
                }
                if clause["id"]:
                    clauses.append(clause)
            
            if clauses:
                self._insert_clauses(clauses, "realregs2.json")
                return len(clauses)
            else:
                print("❌ No valid clauses found")
                return 0
        
        except FileNotFoundError:
            print("❌ sample_data/realregs2.json not found")
            return 0
    
    def _insert_clauses(self, clauses, source):
        """Insert clauses into Supabase"""
        print(f"\n📤 Inserting {len(clauses)} clauses from {source}...")
        
        try:
            # Ensure IDs are valid UUIDs for tables where `id` is a UUID PK.
            # If an ID is not a valid UUID, replace it with a generated UUID
            # and keep the original id inside the `data` payload for traceability.
            normalized = []
            for c in clauses:
                original_id = c.get("id")
                new_c = c.copy()
                # Ensure data preserves original id
                try:
                    if isinstance(new_c.get("data"), dict):
                        new_c["data"]["original_id"] = original_id
                except Exception:
                    pass

                valid_uuid = True
                try:
                    # If original_id is None or empty, this will throw
                    uuid.UUID(str(original_id))
                except Exception:
                    valid_uuid = False

                if not valid_uuid:
                    new_uuid = str(uuid.uuid4())
                    print(f"↩️  Replacing non-UUID id '{original_id}' with generated UUID {new_uuid}")
                    new_c["id"] = new_uuid

                # Ensure types for confidence and findings
                try:
                    new_c["confidence"] = float(new_c.get("confidence", 0))
                except Exception:
                    new_c["confidence"] = 0.0
                try:
                    new_c["findings"] = int(new_c.get("findings", 0))
                except Exception:
                    new_c["findings"] = 0

                normalized.append(new_c)

            # Use upsert to handle duplicates
            response = self.client.table("audit_clauses").upsert(normalized).execute()
            
            print(f"✅ Successfully inserted {len(response.data)} clauses!")
            
            # Show sample
            if response.data:
                print("\n📋 Sample inserted clauses:")
                for clause in response.data[:3]:
                    print(f"   - {clause['id']}: {clause['status']} (confidence: {clause['confidence']})")
            
            return len(response.data)
        
        except Exception as e:
            print(f"❌ Error inserting clauses: {e}")
            return 0
    
    def load_all(self):
        """Load all available JSON files"""
        print("\n" + "="*60)
        print("Loading All AI Results into Supabase")
        print("="*60)
        
        total = 0
        total += self.load_results_json()
        total += self.load_realregs()
        
        return total

def main():
    print("="*60)
    print("Direct Supabase Loader - No Backend Required")
    print("="*60)
    
    try:
        loader = DirectSupabaseLoader()
    except ValueError as e:
        print(f"❌ {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Connection error: {e}")
        sys.exit(1)
    
    print("\n📋 Options:")
    print("1. Load results.json")
    print("2. Load sample_data/realregs2.json")
    print("3. Load all files")
    print("4. Exit")
    
    choice = input("\nSelect option (1-4): ").strip()
    
    total = 0
    if choice == "1":
        total = loader.load_results_json()
    elif choice == "2":
        total = loader.load_realregs()
    elif choice == "3":
        total = loader.load_all()
    elif choice == "4":
        print("👋 Exiting...")
        sys.exit(0)
    else:
        print("❌ Invalid option")
        sys.exit(1)
    
    print("\n" + "="*60)
    print(f"✅ Done! Inserted {total} clauses total")
    print("="*60)

if __name__ == "__main__":
    main()
