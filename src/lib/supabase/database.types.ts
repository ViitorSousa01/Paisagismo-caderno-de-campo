export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      attachments: {
        Row: {
          caption: string | null
          captured_at: string | null
          created_at: string
          created_by: string
          green_area_id: string | null
          id: string
          latitude: number | null
          longitude: number | null
          storage_path: string
          work_order_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          captured_at?: string | null
          created_at?: string
          created_by: string
          green_area_id?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          storage_path: string
          work_order_id?: string | null
          workspace_id: string
        }
        Update: {
          caption?: string | null
          captured_at?: string | null
          created_at?: string
          created_by?: string
          green_area_id?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          storage_path?: string
          work_order_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attachments_workspace_area_fkey"
            columns: ["workspace_id", "green_area_id"]
            isOneToOne: false
            referencedRelation: "green_areas"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "attachments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attachments_workspace_order_fkey"
            columns: ["workspace_id", "work_order_id"]
            isOneToOne: false
            referencedRelation: "work_orders"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      clients: {
        Row: {
          client_type: string
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          client_type?: string
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          client_type?: string
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      field_entries: {
        Row: {
          author_id: string
          created_at: string
          entry_type: string
          green_area_id: string | null
          id: string
          latitude: number | null
          longitude: number | null
          notes: string
          observed_at: string
          updated_at: string
          work_order_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          created_at?: string
          entry_type?: string
          green_area_id?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          notes: string
          observed_at?: string
          updated_at?: string
          work_order_id?: string | null
          workspace_id: string
        }
        Update: {
          author_id?: string
          created_at?: string
          entry_type?: string
          green_area_id?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          notes?: string
          observed_at?: string
          updated_at?: string
          work_order_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "field_entries_workspace_area_fkey"
            columns: ["workspace_id", "green_area_id"]
            isOneToOne: false
            referencedRelation: "green_areas"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "field_entries_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_entries_workspace_order_fkey"
            columns: ["workspace_id", "work_order_id"]
            isOneToOne: false
            referencedRelation: "work_orders"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      green_areas: {
        Row: {
          area_m2: number | null
          area_type: string
          created_at: string
          id: string
          irrigation: string | null
          latitude: number | null
          longitude: number | null
          name: string
          notes: string | null
          site_id: string
          sunlight: string | null
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          area_m2?: number | null
          area_type?: string
          created_at?: string
          id?: string
          irrigation?: string | null
          latitude?: number | null
          longitude?: number | null
          name: string
          notes?: string | null
          site_id: string
          sunlight?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          area_m2?: number | null
          area_type?: string
          created_at?: string
          id?: string
          irrigation?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          notes?: string | null
          site_id?: string
          sunlight?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "green_areas_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "green_areas_workspace_site_fkey"
            columns: ["workspace_id", "site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      maintenance_routines: {
        Row: {
          created_at: string
          created_by: string
          green_area_id: string | null
          id: string
          interval_days: number
          is_active: boolean
          next_due: string
          title: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          green_area_id?: string | null
          id?: string
          interval_days?: number
          is_active?: boolean
          next_due: string
          title: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          green_area_id?: string | null
          id?: string
          interval_days?: number
          is_active?: boolean
          next_due?: string
          title?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_routines_workspace_area_fkey"
            columns: ["workspace_id", "green_area_id"]
            isOneToOne: false
            referencedRelation: "green_areas"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "maintenance_routines_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      material_movements: {
        Row: {
          created_at: string
          created_by: string
          id: string
          material_id: string
          note: string | null
          quantity_delta: number
          work_order_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          material_id: string
          note?: string | null
          quantity_delta: number
          work_order_id?: string | null
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          material_id?: string
          note?: string | null
          quantity_delta?: number
          work_order_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_movements_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_movements_workspace_material_fkey"
            columns: ["workspace_id", "material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "material_movements_workspace_order_fkey"
            columns: ["workspace_id", "work_order_id"]
            isOneToOne: false
            referencedRelation: "work_orders"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      materials: {
        Row: {
          id: string
          minimum_quantity: number
          name: string
          quantity: number
          unit: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          minimum_quantity?: number
          name: string
          quantity?: number
          unit?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          id?: string
          minimum_quantity?: number
          name?: string
          quantity?: number
          unit?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "materials_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          created_at?: string
          full_name?: string
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      quotes: {
        Row: {
          area_m2: number
          created_at: string
          created_by: string
          created_on: string
          hourly_cost: number
          id: string
          labor_hours: number
          markup_percent: number
          material_volume_m3: number
          title: string
          total_amount: number
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          area_m2?: number
          created_at?: string
          created_by: string
          created_on?: string
          hourly_cost?: number
          id?: string
          labor_hours?: number
          markup_percent?: number
          material_volume_m3?: number
          title: string
          total_amount?: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          area_m2?: number
          created_at?: string
          created_by?: string
          created_on?: string
          hourly_cost?: number
          id?: string
          labor_hours?: number
          markup_percent?: number
          material_volume_m3?: number
          title?: string
          total_amount?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      sites: {
        Row: {
          address: string | null
          client_id: string | null
          created_at: string
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          notes: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          notes?: string | null
          workspace_id: string
        }
        Update: {
          address?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          notes?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sites_workspace_client_fkey"
            columns: ["workspace_id", "client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "sites_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          current_period_end: string | null
          plan: string
          provider: string | null
          provider_customer_id: string | null
          provider_subscription_id: string | null
          status: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          current_period_end?: string | null
          plan?: string
          provider?: string | null
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          current_period_end?: string | null
          plan?: string
          provider?: string | null
          provider_customer_id?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      work_orders: {
        Row: {
          actual_minutes: number | null
          assigned_to: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          estimated_minutes: number | null
          green_area_id: string | null
          id: string
          priority: Database["public"]["Enums"]["work_order_priority"]
          scheduled_for: string | null
          site_id: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["work_order_status"]
          title: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          actual_minutes?: number | null
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          estimated_minutes?: number | null
          green_area_id?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["work_order_priority"]
          scheduled_for?: string | null
          site_id?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["work_order_status"]
          title: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          actual_minutes?: number | null
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          estimated_minutes?: number | null
          green_area_id?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["work_order_priority"]
          scheduled_for?: string | null
          site_id?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["work_order_status"]
          title?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_orders_workspace_area_fkey"
            columns: ["workspace_id", "green_area_id"]
            isOneToOne: false
            referencedRelation: "green_areas"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "work_orders_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_orders_workspace_site_fkey"
            columns: ["workspace_id", "site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          invited_by: string | null
          joined_at: string
          role: Database["public"]["Enums"]["workspace_role"]
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          invited_by?: string | null
          joined_at?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          user_id: string
          workspace_id: string
        }
        Update: {
          invited_by?: string | null
          joined_at?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
          slug: string | null
          workspace_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
          slug?: string | null
          workspace_type?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          slug?: string | null
          workspace_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_workspace_role: {
        Args: {
          allowed_roles: Database["public"]["Enums"]["workspace_role"][]
          target_workspace: string
        }
        Returns: boolean
      }
      is_workspace_member: {
        Args: { target_workspace: string }
        Returns: boolean
      }
    }
    Enums: {
      work_order_priority: "low" | "normal" | "high" | "urgent"
      work_order_status:
        | "draft"
        | "planned"
        | "in_progress"
        | "blocked"
        | "completed"
        | "cancelled"
      workspace_role: "owner" | "admin" | "supervisor" | "worker" | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      work_order_priority: ["low", "normal", "high", "urgent"],
      work_order_status: [
        "draft",
        "planned",
        "in_progress",
        "blocked",
        "completed",
        "cancelled",
      ],
      workspace_role: ["owner", "admin", "supervisor", "worker", "viewer"],
    },
  },
} as const
