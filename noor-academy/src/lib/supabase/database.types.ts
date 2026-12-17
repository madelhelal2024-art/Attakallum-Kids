
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "children": {
                  Row: {
                    "birth_year": number | null,"created_at": string,"first_name": string,"id": string,"parent_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "birth_year"?: number | null,"created_at"?: string,"first_name": string,"id"?: string,"parent_id": string,"updated_at"?: string
                  }
                  Update: {
                    "birth_year"?: number | null,"created_at"?: string,"first_name"?: string,"id"?: string,"parent_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "children_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"courses": {
                  Row: {
                    "age_max": number | null,"age_min": number | null,"audience": Database["public"]['Enums']["course_audience"],"created_at": string,"description_ar": string,"description_en": string,"duration_weeks": number,"id": string,"is_published": boolean,"level_ar": string,"level_en": string,"price_from_usd": number,"session_minutes": number,"sessions_per_week": number,"slug": string,"sort_order": number,"summary_ar": string,"summary_en": string,"title_ar": string,"title_en": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "age_max"?: number | null,"age_min"?: number | null,"audience": Database["public"]['Enums']["course_audience"],"created_at"?: string,"description_ar": string,"description_en": string,"duration_weeks": number,"id"?: string,"is_published"?: boolean,"level_ar": string,"level_en": string,"price_from_usd": number,"session_minutes"?: number,"sessions_per_week"?: number,"slug": string,"sort_order"?: number,"summary_ar": string,"summary_en": string,"title_ar": string,"title_en": string,"updated_at"?: string
                  }
                  Update: {
                    "age_max"?: number | null,"age_min"?: number | null,"audience"?: Database["public"]['Enums']["course_audience"],"created_at"?: string,"description_ar"?: string,"description_en"?: string,"duration_weeks"?: number,"id"?: string,"is_published"?: boolean,"level_ar"?: string,"level_en"?: string,"price_from_usd"?: number,"session_minutes"?: number,"sessions_per_week"?: number,"slug"?: string,"sort_order"?: number,"summary_ar"?: string,"summary_en"?: string,"title_ar"?: string,"title_en"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"plans": {
                  Row: {
                    "code": string,"created_at": string,"hourly_rate_usd": number,"hours_max": number,"hours_min": number,"id": string,"is_active": boolean,"is_featured": boolean,"name_ar": string,"name_en": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"hourly_rate_usd": number,"hours_max": number,"hours_min": number,"id"?: string,"is_active"?: boolean,"is_featured"?: boolean,"name_ar": string,"name_en": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"hourly_rate_usd"?: number,"hours_max"?: number,"hours_min"?: number,"id"?: string,"is_active"?: boolean,"is_featured"?: boolean,"name_ar"?: string,"name_en"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"email": string,"full_name": string,"id": string,"locale": string,"phone": string | null,"role": Database["public"]['Enums']["app_role"],"timezone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email"?: string,"full_name"?: string,"id": string,"locale"?: string,"phone"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"timezone"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"locale"?: string,"phone"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"timezone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"trial_bookings": {
                  Row: {
                    "booked_by": string,"child_id": string | null,"confirmation_email_sent_at": string | null,"course_id": string,"created_at": string,"id": string,"meeting_url": string | null,"notes": string | null,"preferred_start": string,"requested_plan": string | null,"status": Database["public"]['Enums']["booking_status"],"student_timezone": string,"teacher_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "booked_by": string,"child_id"?: string | null,"confirmation_email_sent_at"?: string | null,"course_id": string,"created_at"?: string,"id"?: string,"meeting_url"?: string | null,"notes"?: string | null,"preferred_start": string,"requested_plan"?: string | null,"status"?: Database["public"]['Enums']["booking_status"],"student_timezone": string,"teacher_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "booked_by"?: string,"child_id"?: string | null,"confirmation_email_sent_at"?: string | null,"course_id"?: string,"created_at"?: string,"id"?: string,"meeting_url"?: string | null,"notes"?: string | null,"preferred_start"?: string,"requested_plan"?: string | null,"status"?: Database["public"]['Enums']["booking_status"],"student_timezone"?: string,"teacher_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "trial_bookings_booked_by_fkey"
      columns: ["booked_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "trial_bookings_child_id_booked_by_fkey"
      columns: ["child_id","booked_by"]
isOneToOne: false
      referencedRelation: "children"
      referencedColumns: ["id","parent_id"]
    },{
      foreignKeyName: "trial_bookings_course_id_fkey"
      columns: ["course_id"]
isOneToOne: false
      referencedRelation: "courses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "trial_bookings_requested_plan_fkey"
      columns: ["requested_plan"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "trial_bookings_teacher_id_fkey"
      columns: ["teacher_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "set_user_role":
{ Args: { "new_role": Database["public"]['Enums']["app_role"],"target_user": string }; Returns: undefined
                           }
          }
          Enums: {
            "app_role": "student"|"parent"|"teacher"|"academic_admin"|"system_admin","booking_status": "pending"|"confirmed"|"completed"|"cancelled"|"no_show","course_audience": "kids"|"adults"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "app_role": ["student", "parent", "teacher", "academic_admin", "system_admin"],"booking_status": ["pending", "confirmed", "completed", "cancelled", "no_show"],"course_audience": ["kids", "adults"]
          }
        }
} as const
