export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// Regulation Reference Type
export interface RegulationReference {
  regulationId: string;
  title: string;
  clause: string;
  description: string;
  link?: string;
}

// Highlight Data Type for PDF rendering
export interface HighlightData {
  highlightId: string;
  searchText: string;
  occurrenceIndex?: number;
}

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
          organization_name: string;
          regulation_id: string | null;
          regulation_name: string;
          moe_version: string | null;
          status: "draft" | "in_progress" | "completed" | "archived";
          start_date: string | null;
          end_date: string | null;
          total_clauses: number;
          compliant_clauses: number;
          partial_clauses: number;
          missing_clauses: number;
          inconclusive_clauses: number;
          coverage_percentage: number | null;
          ai_confidence_level: number | null;
          notes: string | null;
          metadata: Json | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          user_id: string;
          title: string;
          organization_name: string;
          regulation_id?: string | null;
          regulation_name: string;
          moe_version?: string | null;
          status?: "draft" | "in_progress" | "completed" | "archived";
          start_date?: string | null;
          end_date?: string | null;
          total_clauses?: number;
          compliant_clauses?: number;
          partial_clauses?: number;
          missing_clauses?: number;
          inconclusive_clauses?: number;
          coverage_percentage?: number | null;
          ai_confidence_level?: number | null;
          notes?: string | null;
          metadata?: Json | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          user_id?: string;
          title?: string;
          organization_name?: string;
          regulation_id?: string | null;
          regulation_name?: string;
          moe_version?: string | null;
          status?: "draft" | "in_progress" | "completed" | "archived";
          start_date?: string | null;
          end_date?: string | null;
          total_clauses?: number;
          compliant_clauses?: number;
          partial_clauses?: number;
          missing_clauses?: number;
          inconclusive_clauses?: number;
          coverage_percentage?: number | null;
          ai_confidence_level?: number | null;
          notes?: string | null;
          metadata?: Json | null;
        };
      };
      audit_clauses: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          audit_id: string;
          clause_id: string;
          clause_reference: string;
          status: "Compliant" | "Partial" | "Missing" | "Inconclusive";
          confidence_level: number | null;
          findings_count: number;
          severity: "High" | "Medium" | "Low" | "Info" | null;
          linked_moe_sections: string[] | null;
          regulation_text: string | null;
          ai_analysis: string | null;
          auditor_notes: string | null;
          metadata: Json | null;
          // PDF Findings fields
          issue_type: "gap" | "contradiction" | "none" | null;
          page_number: number | null;
          section_id: string | null;
          section_title: string | null;
          char_start: number | null;
          char_end: number | null;
          excerpt: string | null;
          ai_explanation: string | null;
          confidence: number | null;
          has_issue: boolean;
          is_compliant: boolean;
          semantic_score: number | null;
          highlight_data: Json | null; // HighlightData
          regulation_references: Json | null; // RegulationReference[]
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          audit_id: string;
          clause_id: string;
          clause_reference: string;
          status?: "Compliant" | "Partial" | "Missing" | "Inconclusive";
          confidence_level?: number | null;
          findings_count?: number;
          severity?: "High" | "Medium" | "Low" | "Info" | null;
          linked_moe_sections?: string[] | null;
          regulation_text?: string | null;
          ai_analysis?: string | null;
          auditor_notes?: string | null;
          metadata?: Json | null;
          // PDF Findings fields
          issue_type?: "gap" | "contradiction" | "none" | null;
          page_number?: number | null;
          section_id?: string | null;
          section_title?: string | null;
          char_start?: number | null;
          char_end?: number | null;
          excerpt?: string | null;
          ai_explanation?: string | null;
          confidence?: number | null;
          has_issue?: boolean;
          is_compliant?: boolean;
          semantic_score?: number | null;
          highlight_data?: Json | null;
          regulation_references?: Json | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          audit_id?: string;
          clause_id?: string;
          clause_reference?: string;
          status?: "Compliant" | "Partial" | "Missing" | "Inconclusive";
          confidence_level?: number | null;
          findings_count?: number;
          severity?: "High" | "Medium" | "Low" | "Info" | null;
          linked_moe_sections?: string[] | null;
          regulation_text?: string | null;
          ai_analysis?: string | null;
          auditor_notes?: string | null;
          metadata?: Json | null;
          // PDF Findings fields
          issue_type?: "gap" | "contradiction" | "none" | null;
          page_number?: number | null;
          section_id?: string | null;
          section_title?: string | null;
          char_start?: number | null;
          char_end?: number | null;
          excerpt?: string | null;
          ai_explanation?: string | null;
          confidence?: number | null;
          has_issue?: boolean;
          is_compliant?: boolean;
          semantic_score?: number | null;
          highlight_data?: Json | null;
          regulation_references?: Json | null;
        };
      };
      audit_file: {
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
