export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      audits: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          title: string
          status: 'draft' | 'in-progress' | 'completed'
          organization: string
          audit_type: string
          start_date: string
          end_date: string | null
          data: Json
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          title: string
          status?: 'draft' | 'in-progress' | 'completed'
          organization: string
          audit_type: string
          start_date: string
          end_date?: string | null
          data?: Json
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          title?: string
          status?: 'draft' | 'in-progress' | 'completed'
          organization?: string
          audit_type?: string
          start_date?: string
          end_date?: string | null
          data?: Json
        }
      }
      profiles: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          email: string
          role: 'auditor' | 'organisation'
          full_name: string | null
          avatar_url: string | null
        }
        Insert: {
          id: string
          created_at?: string
          updated_at?: string
          email: string
          role: 'auditor' | 'organisation'
          full_name?: string | null
          avatar_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          email?: string
          role?: 'auditor' | 'organisation'
          full_name?: string | null
          avatar_url?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
