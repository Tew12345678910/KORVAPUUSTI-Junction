export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      audits: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          user_id: string;
          title: string;
          status: "draft" | "in-progress" | "completed";
          organization: string;
          audit_type: string;
          start_date: string;
          end_date: string | null;
          data: Json;
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          user_id: string;
          title: string;
          status?: "draft" | "in-progress" | "completed";
          organization: string;
          audit_type: string;
          start_date: string;
          end_date?: string | null;
          data?: Json;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          user_id?: string;
          title?: string;
          status?: "draft" | "in-progress" | "completed";
          organization?: string;
          audit_type?: string;
          start_date?: string;
          end_date?: string | null;
          data?: Json;
        };
      };
      audit_files: {
        Row: {
          id: string;
          created_at: string;
          audit_id: string;
          file_name: string;
          file_path: string;
          file_url: string;
          file_size: number;
          file_type: string;
          uploaded_by: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          audit_id: string;
          file_name: string;
          file_path: string;
          file_url: string;
          file_size: number;
          file_type: string;
          uploaded_by?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          audit_id?: string;
          file_name?: string;
          file_path?: string;
          file_url?: string;
          file_size?: number;
          file_type?: string;
          uploaded_by?: string | null;
        };
      };
      clauses: {
        Row: {
          id: string;
          type: "IR" | "AMC" | "GM";
          status: "Compliant" | "Partial" | "Missing" | "Inconclusive";
          confidence: string | null;
          linked_sections: string | null;
          findings: number;
          regulation_text: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          type: "IR" | "AMC" | "GM";
          status?: "Compliant" | "Partial" | "Missing" | "Inconclusive";
          confidence?: string | null;
          linked_sections?: string | null;
          findings?: number;
          regulation_text?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          type?: "IR" | "AMC" | "GM";
          status?: "Compliant" | "Partial" | "Missing" | "Inconclusive";
          confidence?: string | null;
          linked_sections?: string | null;
          findings?: number;
          regulation_text?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          email: string;
          role: "auditor" | "organisation";
          full_name: string | null;
          avatar_url: string | null;
        };
        Insert: {
          id: string;
          created_at?: string;
          updated_at?: string;
          email: string;
          role: "auditor" | "organisation";
          full_name?: string | null;
          avatar_url?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          email?: string;
          role?: "auditor" | "organisation";
          full_name?: string | null;
          avatar_url?: string | null;
        };
      };
      regulations: {
        Row: {
          id: string;
          title: string;
          text: string;
          section: string | null;
          version: string;
          source: string | null;
          parsed: Json | null;
          analysis: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          title: string;
          text: string;
          section?: string | null;
          version: string;
          source?: string | null;
          parsed?: Json | null;
          analysis?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          text?: string;
          section?: string | null;
          version?: string;
          source?: string | null;
          parsed?: Json | null;
          analysis?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
