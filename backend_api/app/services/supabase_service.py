"""Supabase service for database operations"""

import os
from supabase import create_client, Client
from datetime import datetime
import json

class SupabaseService:
    """Service for Supabase database operations"""
    
    _instance: Client = None
    
    @classmethod
    def get_client(cls) -> Client:
        """Get or create Supabase client"""
        if cls._instance is None:
            url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
            key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
            
            if not url or not key:
                raise ValueError("Missing Supabase credentials in environment variables")
            
            cls._instance = create_client(url, key)
        
        return cls._instance
    
    @staticmethod
    def insert_clauses(clauses_data: list) -> dict:
        """
        Insert regulation clauses into Supabase
        
        Args:
            clauses_data: List of clause objects with AI-generated data
            
        Returns:
            dict with inserted count and results
        """
        client = SupabaseService.get_client()
        
        try:
            # Transform and validate data
            records = []
            for clause in clauses_data:
                record = {
                    "id": clause.get("id"),
                    "type": clause.get("type", "IR"),
                    "status": clause.get("status", "Inconclusive"),
                    "confidence": clause.get("confidence"),
                    "linked_sections": clause.get("linked_sections"),
                    "findings": clause.get("findings", 0),
                    "regulation_text": clause.get("regulation_text") or clause.get("text"),
                    "data": clause  # Store full JSON in data column
                }
                records.append(record)
            
            # Insert records (upsert to handle duplicates)
            response = client.table("clauses").upsert(records).execute()
            
            return {
                "success": True,
                "inserted_count": len(response.data),
                "records": response.data
            }
        
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    @staticmethod
    def insert_audit_findings(audit_id: str, user_id: str, findings_data: dict) -> dict:
        """
        Insert audit findings into Supabase
        
        Args:
            audit_id: Audit identifier
            user_id: User identifier
            findings_data: AI-generated findings data
            
        Returns:
            dict with insertion results
        """
        client = SupabaseService.get_client()
        
        try:
            record = {
                "id": audit_id,
                "user_id": user_id,
                "title": findings_data.get("title", "AI Audit Analysis"),
                "status": findings_data.get("status", "completed"),
                "organization": findings_data.get("organization", ""),
                "audit_type": findings_data.get("audit_type", "compliance"),
                "start_date": findings_data.get("start_date"),
                "end_date": findings_data.get("end_date"),
                "data": findings_data  # Store full JSON analysis
            }
            
            response = client.table("audits").insert(record).execute()
            
            return {
                "success": True,
                "audit_id": response.data[0].get("id"),
                "record": response.data[0]
            }
        
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    @staticmethod
    def get_clauses(filters: dict = None) -> dict:
        """
        Retrieve clauses from Supabase
        
        Args:
            filters: Optional filters for querying
            
        Returns:
            dict with clauses data
        """
        client = SupabaseService.get_client()
        
        try:
            query = client.table("clauses").select("*")
            
            if filters:
                if "type" in filters:
                    query = query.eq("type", filters["type"])
                if "status" in filters:
                    query = query.eq("status", filters["status"])
            
            response = query.execute()
            
            return {
                "success": True,
                "count": len(response.data),
                "clauses": response.data
            }
        
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    @staticmethod
    def update_clause(clause_id: str, updates: dict) -> dict:
        """
        Update a clause in Supabase
        
        Args:
            clause_id: Clause identifier
            updates: Dictionary of fields to update
            
        Returns:
            dict with update results
        """
        client = SupabaseService.get_client()
        
        try:
            updates["updated_at"] = datetime.utcnow().isoformat()
            response = client.table("clauses").update(updates).eq("id", clause_id).execute()
            
            return {
                "success": True,
                "updated": response.data
            }
        
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
