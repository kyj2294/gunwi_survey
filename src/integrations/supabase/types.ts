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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      central_laws: {
        Row: {
          amendment_date: string | null
          category: string | null
          content: string
          created_at: string
          embedding: string | null
          enactment_date: string | null
          id: string
          law_number: string | null
          law_type: string | null
          metadata: Json | null
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          amendment_date?: string | null
          category?: string | null
          content: string
          created_at?: string
          embedding?: string | null
          enactment_date?: string | null
          id?: string
          law_number?: string | null
          law_type?: string | null
          metadata?: Json | null
          status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          amendment_date?: string | null
          category?: string | null
          content?: string
          created_at?: string
          embedding?: string | null
          enactment_date?: string | null
          id?: string
          law_number?: string | null
          law_type?: string | null
          metadata?: Json | null
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string | null
          id: string
          metadata: Json | null
          role: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      contacts: {
        Row: {
          address: string | null
          business_hours: string | null
          created_at: string
          department: string
          description: string | null
          email: string | null
          id: string
          is_active: boolean | null
          phone: string | null
          section: string | null
          tags: string[] | null
          updated_at: string
          website: string | null
        }
        Insert: {
          address?: string | null
          business_hours?: string | null
          created_at?: string
          department: string
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          phone?: string | null
          section?: string | null
          tags?: string[] | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          business_hours?: string | null
          created_at?: string
          department?: string
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          phone?: string | null
          section?: string | null
          tags?: string[] | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      documents_a: {
        Row: {
          content: string | null
          embedding: string | null
          id: number
          metadata: Json | null
        }
        Insert: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Update: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Relationships: []
      }
      documents_parking: {
        Row: {
          content: string | null
          embedding: string | null
          id: number
          metadata: Json | null
        }
        Insert: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Update: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Relationships: []
      }
      documents_test: {
        Row: {
          content: string | null
          embedding: string | null
          id: number
          metadata: Json | null
        }
        Insert: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Update: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Relationships: []
      }
      local_laws: {
        Row: {
          amendment_date: string | null
          category: string | null
          content: string
          created_at: string
          embedding: string | null
          enactment_date: string | null
          id: string
          law_number: string | null
          metadata: Json | null
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          amendment_date?: string | null
          category?: string | null
          content: string
          created_at?: string
          embedding?: string | null
          enactment_date?: string | null
          id?: string
          law_number?: string | null
          metadata?: Json | null
          status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          amendment_date?: string | null
          category?: string | null
          content?: string
          created_at?: string
          embedding?: string | null
          enactment_date?: string | null
          id?: string
          law_number?: string | null
          metadata?: Json | null
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      local_laws_chunks: {
        Row: {
          chunk_index: number
          content: string
          created_at: string
          embedding: string | null
          id: string
          metadata: Json | null
          parent_id: string
        }
        Insert: {
          chunk_index: number
          content: string
          created_at?: string
          embedding?: string | null
          id?: string
          metadata?: Json | null
          parent_id: string
        }
        Update: {
          chunk_index?: number
          content?: string
          created_at?: string
          embedding?: string | null
          id?: string
          metadata?: Json | null
          parent_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "local_laws_chunks_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "local_laws"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          id: string
          key: string
          updated_at: string | null
          updated_by: string | null
          value: string
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: string
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      test_vectordb: {
        Row: {
          content: string | null
          embedding: string | null
          id: number
        }
        Insert: {
          content?: string | null
          embedding?: string | null
          id?: number
        }
        Update: {
          content?: string | null
          embedding?: string | null
          id?: number
        }
        Relationships: []
      }
      uploaded_documents: {
        Row: {
          content: string | null
          created_at: string | null
          embedding: string | null
          file_path: string
          file_size: number | null
          file_type: string | null
          id: string
          metadata: Json | null
          title: string
          updated_at: string | null
          uploaded_by: string
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          embedding?: string | null
          file_path: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          metadata?: Json | null
          title: string
          updated_at?: string | null
          uploaded_by: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          embedding?: string | null
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          metadata?: Json | null
          title?: string
          updated_at?: string | null
          uploaded_by?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weather_data: {
        Row: {
          bf: number | null
          ca_mid: number | null
          ca_tot: number | null
          ch_min: number | null
          created_at: string | null
          ct: string | null
          ct_low: number | null
          ct_mid: number | null
          ct_top: number | null
          gst_tm: string | null
          gst_wd: number | null
          gst_ws: number | null
          hm: number | null
          id: number
          ir: number | null
          ix: number | null
          pa: number | null
          pr: number | null
          ps: number | null
          pt: number | null
          pv: number | null
          rn: number | null
          rn_day: number | null
          rn_int: number | null
          rn_jun: number | null
          sd_day: number | null
          sd_hr3: number | null
          sd_tot: number | null
          si: number | null
          ss: number | null
          st_gd: number | null
          st_sea: number | null
          stn: number | null
          ta: number | null
          td: number | null
          te_005: number | null
          te_01: number | null
          te_02: number | null
          te_03: number | null
          tm: string | null
          ts: number | null
          vs: number | null
          wc: number | null
          wd: number | null
          wh: number | null
          wp: number | null
          ws: number | null
          ww: string | null
        }
        Insert: {
          bf?: number | null
          ca_mid?: number | null
          ca_tot?: number | null
          ch_min?: number | null
          created_at?: string | null
          ct?: string | null
          ct_low?: number | null
          ct_mid?: number | null
          ct_top?: number | null
          gst_tm?: string | null
          gst_wd?: number | null
          gst_ws?: number | null
          hm?: number | null
          id?: never
          ir?: number | null
          ix?: number | null
          pa?: number | null
          pr?: number | null
          ps?: number | null
          pt?: number | null
          pv?: number | null
          rn?: number | null
          rn_day?: number | null
          rn_int?: number | null
          rn_jun?: number | null
          sd_day?: number | null
          sd_hr3?: number | null
          sd_tot?: number | null
          si?: number | null
          ss?: number | null
          st_gd?: number | null
          st_sea?: number | null
          stn?: number | null
          ta?: number | null
          td?: number | null
          te_005?: number | null
          te_01?: number | null
          te_02?: number | null
          te_03?: number | null
          tm?: string | null
          ts?: number | null
          vs?: number | null
          wc?: number | null
          wd?: number | null
          wh?: number | null
          wp?: number | null
          ws?: number | null
          ww?: string | null
        }
        Update: {
          bf?: number | null
          ca_mid?: number | null
          ca_tot?: number | null
          ch_min?: number | null
          created_at?: string | null
          ct?: string | null
          ct_low?: number | null
          ct_mid?: number | null
          ct_top?: number | null
          gst_tm?: string | null
          gst_wd?: number | null
          gst_ws?: number | null
          hm?: number | null
          id?: never
          ir?: number | null
          ix?: number | null
          pa?: number | null
          pr?: number | null
          ps?: number | null
          pt?: number | null
          pv?: number | null
          rn?: number | null
          rn_day?: number | null
          rn_int?: number | null
          rn_jun?: number | null
          sd_day?: number | null
          sd_hr3?: number | null
          sd_tot?: number | null
          si?: number | null
          ss?: number | null
          st_gd?: number | null
          st_sea?: number | null
          stn?: number | null
          ta?: number | null
          td?: number | null
          te_005?: number | null
          te_01?: number | null
          te_02?: number | null
          te_03?: number | null
          tm?: string | null
          ts?: number | null
          vs?: number | null
          wc?: number | null
          wd?: number | null
          wh?: number | null
          wp?: number | null
          ws?: number | null
          ww?: string | null
        }
        Relationships: []
      }
      weather_observations: {
        Row: {
          bf: number | null
          ca_mid: number | null
          ca_tot: number | null
          ch_min: number | null
          ct: string | null
          ct_low: number | null
          ct_mid: number | null
          ct_top: number | null
          gst_tm: string | null
          gst_wd: number | null
          gst_ws: number | null
          hm: number | null
          inserted_at: string | null
          ir: number | null
          ix: number | null
          pa: number | null
          pr: number | null
          ps: number | null
          pt: number | null
          pv: number | null
          rn: number | null
          rn_day: number | null
          rn_int: number | null
          rn_jun: number | null
          sd_day: number | null
          sd_hr3: number | null
          sd_tot: number | null
          si: number | null
          ss: number | null
          st_gd: number | null
          st_sea: number | null
          stn: number | null
          ta: number | null
          td: number | null
          te_005: number | null
          te_01: number | null
          te_02: number | null
          te_03: number | null
          tm: string | null
          ts: number | null
          vs: number | null
          wc: number | null
          wd: number | null
          wh: number | null
          wp: number | null
          ws: number | null
          ww: string | null
        }
        Insert: {
          bf?: number | null
          ca_mid?: number | null
          ca_tot?: number | null
          ch_min?: number | null
          ct?: string | null
          ct_low?: number | null
          ct_mid?: number | null
          ct_top?: number | null
          gst_tm?: string | null
          gst_wd?: number | null
          gst_ws?: number | null
          hm?: number | null
          inserted_at?: string | null
          ir?: number | null
          ix?: number | null
          pa?: number | null
          pr?: number | null
          ps?: number | null
          pt?: number | null
          pv?: number | null
          rn?: number | null
          rn_day?: number | null
          rn_int?: number | null
          rn_jun?: number | null
          sd_day?: number | null
          sd_hr3?: number | null
          sd_tot?: number | null
          si?: number | null
          ss?: number | null
          st_gd?: number | null
          st_sea?: number | null
          stn?: number | null
          ta?: number | null
          td?: number | null
          te_005?: number | null
          te_01?: number | null
          te_02?: number | null
          te_03?: number | null
          tm?: string | null
          ts?: number | null
          vs?: number | null
          wc?: number | null
          wd?: number | null
          wh?: number | null
          wp?: number | null
          ws?: number | null
          ww?: string | null
        }
        Update: {
          bf?: number | null
          ca_mid?: number | null
          ca_tot?: number | null
          ch_min?: number | null
          ct?: string | null
          ct_low?: number | null
          ct_mid?: number | null
          ct_top?: number | null
          gst_tm?: string | null
          gst_wd?: number | null
          gst_ws?: number | null
          hm?: number | null
          inserted_at?: string | null
          ir?: number | null
          ix?: number | null
          pa?: number | null
          pr?: number | null
          ps?: number | null
          pt?: number | null
          pv?: number | null
          rn?: number | null
          rn_day?: number | null
          rn_int?: number | null
          rn_jun?: number | null
          sd_day?: number | null
          sd_hr3?: number | null
          sd_tot?: number | null
          si?: number | null
          ss?: number | null
          st_gd?: number | null
          st_sea?: number | null
          stn?: number | null
          ta?: number | null
          td?: number | null
          te_005?: number | null
          te_01?: number | null
          te_02?: number | null
          te_03?: number | null
          tm?: string | null
          ts?: number | null
          vs?: number | null
          wc?: number | null
          wd?: number | null
          wh?: number | null
          wp?: number | null
          ws?: number | null
          ww?: string | null
        }
        Relationships: []
      }
      규모별사망자수: {
        Row: {
          "2004년 사망자수": number | null
          "2005년 사망자수": number | null
          "2006년 사망자수": number | null
          "2007년 사망자수": number | null
          "2008년 사망자수": number | null
          "2009년 사망자수": number | null
          "2010년 사망자수": number | null
          "2011년 사망자수": number | null
          "2012년 사망자수": number | null
          "2013년 사망자수": number | null
          "2014년 사망자수": number | null
          "2015년 사망자수": number | null
          "2016년 사망자수": number | null
          "2017년 사망자수": number | null
          "2018년 사망자수": number | null
          "2019년 사망자수": number | null
          "2020년 사망자수": number | null
          "2021년 사망자수": number | null
          "2022년 사망자수": number | null
          "2023년 사망자수": number | null
          구분: string | null
        }
        Insert: {
          "2004년 사망자수"?: number | null
          "2005년 사망자수"?: number | null
          "2006년 사망자수"?: number | null
          "2007년 사망자수"?: number | null
          "2008년 사망자수"?: number | null
          "2009년 사망자수"?: number | null
          "2010년 사망자수"?: number | null
          "2011년 사망자수"?: number | null
          "2012년 사망자수"?: number | null
          "2013년 사망자수"?: number | null
          "2014년 사망자수"?: number | null
          "2015년 사망자수"?: number | null
          "2016년 사망자수"?: number | null
          "2017년 사망자수"?: number | null
          "2018년 사망자수"?: number | null
          "2019년 사망자수"?: number | null
          "2020년 사망자수"?: number | null
          "2021년 사망자수"?: number | null
          "2022년 사망자수"?: number | null
          "2023년 사망자수"?: number | null
          구분?: string | null
        }
        Update: {
          "2004년 사망자수"?: number | null
          "2005년 사망자수"?: number | null
          "2006년 사망자수"?: number | null
          "2007년 사망자수"?: number | null
          "2008년 사망자수"?: number | null
          "2009년 사망자수"?: number | null
          "2010년 사망자수"?: number | null
          "2011년 사망자수"?: number | null
          "2012년 사망자수"?: number | null
          "2013년 사망자수"?: number | null
          "2014년 사망자수"?: number | null
          "2015년 사망자수"?: number | null
          "2016년 사망자수"?: number | null
          "2017년 사망자수"?: number | null
          "2018년 사망자수"?: number | null
          "2019년 사망자수"?: number | null
          "2020년 사망자수"?: number | null
          "2021년 사망자수"?: number | null
          "2022년 사망자수"?: number | null
          "2023년 사망자수"?: number | null
          구분?: string | null
        }
        Relationships: []
      }
      질병관리청검역정보: {
        Row: {
          검역소: string | null
          검역일: string | null
          구분: string | null
          "내국인 승객수": string | null
          "내국인 승무원수": number | null
          "외국인 승객수": string | null
          "외국인 승무원수": string | null
          "운송수단 검역수": number | null
          출발국가: string | null
          환승객수: string | null
        }
        Insert: {
          검역소?: string | null
          검역일?: string | null
          구분?: string | null
          "내국인 승객수"?: string | null
          "내국인 승무원수"?: number | null
          "외국인 승객수"?: string | null
          "외국인 승무원수"?: string | null
          "운송수단 검역수"?: number | null
          출발국가?: string | null
          환승객수?: string | null
        }
        Update: {
          검역소?: string | null
          검역일?: string | null
          구분?: string | null
          "내국인 승객수"?: string | null
          "내국인 승무원수"?: number | null
          "외국인 승객수"?: string | null
          "외국인 승무원수"?: string | null
          "운송수단 검역수"?: number | null
          출발국가?: string | null
          환승객수?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      match_documents: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_documents_: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_documents_2: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_documents_3: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_documents_a: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_documents_fire_fight: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_documents_test: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_documents2: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      search_central_laws: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
          query_text?: string
        }
        Returns: {
          category: string
          content: string
          id: string
          law_number: string
          law_type: string
          metadata: Json
          similarity: number
          tags: string[]
          title: string
        }[]
      }
      search_documents: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          content: string
          id: string
          similarity: number
          title: string
        }[]
      }
      search_handover_documents: {
        Args: {
          filter_department?: string
          filter_job_position?: string
          match_count?: number
          match_threshold?: number
          query_embedding: string
          query_text?: string
        }
        Returns: {
          content: string
          department: string
          document_type: string
          id: string
          job_position: string
          metadata: Json
          similarity: number
          tags: string[]
          title: string
        }[]
      }
      search_local_laws: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
          query_text?: string
        }
        Returns: {
          category: string
          content: string
          id: string
          law_number: string
          metadata: Json
          similarity: number
          tags: string[]
          title: string
        }[]
      }
      search_minwon_chunks_with_parent: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
          query_text?: string
        }
        Returns: {
          chunk_content: string
          chunk_id: string
          chunk_index: number
          metadata: Json
          parent_content: string
          parent_id: string
          parent_title: string
          similarity: number
        }[]
      }
      search_minwon_manual: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
          query_text?: string
        }
        Returns: {
          category: string
          content: string
          department: string
          id: string
          metadata: Json
          similarity: number
          tags: string[]
          title: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
