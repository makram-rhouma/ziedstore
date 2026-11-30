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
      addresses: {
        Row: {
          address: string
          city: string | null
          created_at: string
          delegation: string | null
          first_name: string
          governorate: string
          id: string
          is_default: boolean
          label: string | null
          last_name: string
          phone: string
          phone2: string | null
          user_id: string
        }
        Insert: {
          address: string
          city?: string | null
          created_at?: string
          delegation?: string | null
          first_name: string
          governorate: string
          id?: string
          is_default?: boolean
          label?: string | null
          last_name: string
          phone: string
          phone2?: string | null
          user_id: string
        }
        Update: {
          address?: string
          city?: string | null
          created_at?: string
          delegation?: string | null
          first_name?: string
          governorate?: string
          id?: string
          is_default?: boolean
          label?: string | null
          last_name?: string
          phone?: string
          phone2?: string | null
          user_id?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          badge: string | null
          cta_href: string | null
          cta_label: string | null
          ends_at: string | null
          id: string
          image_url: string | null
          is_active: boolean
          placement: string
          position: number
          starts_at: string | null
          subtitle: string | null
          title: string | null
        }
        Insert: {
          badge?: string | null
          cta_href?: string | null
          cta_label?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          placement: string
          position?: number
          starts_at?: string | null
          subtitle?: string | null
          title?: string | null
        }
        Update: {
          badge?: string | null
          cta_href?: string | null
          cta_label?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          placement?: string
          position?: number
          starts_at?: string | null
          subtitle?: string | null
          title?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          name: string
          position: number
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          name: string
          position?: number
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          position?: number
          slug?: string
        }
        Relationships: []
      }
      features: {
        Row: {
          icon: string
          id: string
          is_active: boolean
          position: number
          subtitle: string | null
          title: string
        }
        Insert: {
          icon: string
          id?: string
          is_active?: boolean
          position?: number
          subtitle?: string | null
          title: string
        }
        Update: {
          icon?: string
          id?: string
          is_active?: boolean
          position?: number
          subtitle?: string | null
          title?: string
        }
        Relationships: []
      }
      hero_slides: {
        Row: {
          cta_href: string | null
          cta_label: string | null
          eyebrow: string | null
          highlight: string | null
          id: string
          image_mobile_url: string | null
          image_url: string | null
          is_active: boolean
          position: number
          subtitle: string | null
          title: string
        }
        Insert: {
          cta_href?: string | null
          cta_label?: string | null
          eyebrow?: string | null
          highlight?: string | null
          id?: string
          image_mobile_url?: string | null
          image_url?: string | null
          is_active?: boolean
          position?: number
          subtitle?: string | null
          title: string
        }
        Update: {
          cta_href?: string | null
          cta_label?: string | null
          eyebrow?: string | null
          highlight?: string | null
          id?: string
          image_mobile_url?: string | null
          image_url?: string | null
          is_active?: boolean
          position?: number
          subtitle?: string | null
          title?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
        }
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      order_calls: {
        Row: {
          admin_id: string | null
          created_at: string
          id: string
          note: string | null
          order_id: string
          outcome: string
        }
        Insert: {
          admin_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          order_id: string
          outcome: string
        }
        Update: {
          admin_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          order_id?: string
          outcome?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_calls_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          color_name: string | null
          id: string
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          size: string | null
          unit_price: number
          variant_id: string | null
        }
        Insert: {
          color_name?: string | null
          id?: string
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          size?: string | null
          unit_price: number
          variant_id?: string | null
        }
        Update: {
          color_name?: string | null
          id?: string
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          size?: string | null
          unit_price?: number
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          order_id: string
          status: string
        }
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          order_id: string
          status: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          call_attempts: number
          carrier: string
          city: string
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          customer_name: string
          delegation: string | null
          delivered_at: string | null
          discount: number
          email: string | null
          first_name: string | null
          governorate: string
          id: string
          internal_note: string | null
          invoice_number: string | null
          last_name: string | null
          note: string | null
          order_number: string
          package_count: number
          payment_method: string
          phone: string
          phone2: string | null
          postal_code: string | null
          promo_code: string | null
          shipped_at: string | null
          shipping_fee: number
          status: string
          subtotal: number
          total: number
          tracking_number: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address: string
          call_attempts?: number
          carrier?: string
          city: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          customer_name: string
          delegation?: string | null
          delivered_at?: string | null
          discount?: number
          email?: string | null
          first_name?: string | null
          governorate: string
          id?: string
          internal_note?: string | null
          invoice_number?: string | null
          last_name?: string | null
          note?: string | null
          order_number?: string
          package_count?: number
          payment_method?: string
          phone: string
          phone2?: string | null
          postal_code?: string | null
          promo_code?: string | null
          shipped_at?: string | null
          shipping_fee?: number
          status?: string
          subtotal: number
          total: number
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string
          call_attempts?: number
          carrier?: string
          city?: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          customer_name?: string
          delegation?: string | null
          delivered_at?: string | null
          discount?: number
          email?: string | null
          first_name?: string | null
          governorate?: string
          id?: string
          internal_note?: string | null
          invoice_number?: string | null
          last_name?: string | null
          note?: string | null
          order_number?: string
          package_count?: number
          payment_method?: string
          phone?: string
          phone2?: string | null
          postal_code?: string | null
          promo_code?: string | null
          shipped_at?: string | null
          shipping_fee?: number
          status?: string
          subtotal?: number
          total?: number
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_promo_code_fkey"
            columns: ["promo_code"]
            isOneToOne: false
            referencedRelation: "promo_codes"
            referencedColumns: ["code"]
          },
        ]
      }
      pages: {
        Row: {
          content: string
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_images: {
        Row: {
          color_name: string | null
          id: string
          position: number
          product_id: string
          url: string
        }
        Insert: {
          color_name?: string | null
          id?: string
          position?: number
          product_id: string
          url: string
        }
        Update: {
          color_name?: string | null
          id?: string
          position?: number
          product_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          color_hex: string
          color_name: string
          id: string
          product_id: string
          size: string
          sku: string | null
          stock: number
        }
        Insert: {
          color_hex?: string
          color_name: string
          id?: string
          product_id: string
          size: string
          sku?: string | null
          stock?: number
        }
        Update: {
          color_hex?: string
          color_name?: string
          id?: string
          product_id?: string
          size?: string
          sku?: string | null
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          compare_at_price: number | null
          created_at: string
          description: string | null
          details: string | null
          gender: string | null
          id: string
          is_featured: boolean
          is_published: boolean
          model_3d_url: string | null
          name: string
          price: number
          slug: string
          spin_images: string[]
          updated_at: string
          weight_grams: number | null
        }
        Insert: {
          category_id?: string | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          details?: string | null
          gender?: string | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          model_3d_url?: string | null
          name: string
          price: number
          slug: string
          spin_images?: string[]
          updated_at?: string
          weight_grams?: number | null
        }
        Update: {
          category_id?: string | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          details?: string | null
          gender?: string | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          model_3d_url?: string | null
          name?: string
          price?: number
          slug?: string
          spin_images?: string[]
          updated_at?: string
          weight_grams?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          role?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string
          expires_at: string | null
          is_active: boolean
          kind: string
          min_order: number
          value: number
        }
        Insert: {
          code: string
          created_at?: string
          expires_at?: string | null
          is_active?: boolean
          kind: string
          min_order?: number
          value: number
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string | null
          is_active?: boolean
          kind?: string
          min_order?: number
          value?: number
        }
        Relationships: []
      }
      reviews: {
        Row: {
          author_name: string
          comment: string | null
          created_at: string
          id: string
          is_approved: boolean
          product_id: string
          rating: number
          user_id: string | null
        }
        Insert: {
          author_name: string
          comment?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          product_id: string
          rating: number
          user_id?: string | null
        }
        Update: {
          author_name?: string
          comment?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          product_id?: string
          rating?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      store_settings: {
        Row: {
          address: string | null
          announcement: string | null
          carrier_name: string
          carrier_phone: string | null
          email: string | null
          facebook_url: string | null
          favicon_url: string | null
          free_shipping_threshold: number
          id: number
          instagram_url: string | null
          logo_url: string | null
          low_stock_threshold: number
          matricule_fiscal: string | null
          phone: string | null
          return_days: number
          rne: string | null
          shipping_fee: number
          slogan: string | null
          store_name: string
          theme_event: string
          tiktok_url: string | null
          updated_at: string
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          announcement?: string | null
          carrier_name?: string
          carrier_phone?: string | null
          email?: string | null
          facebook_url?: string | null
          favicon_url?: string | null
          free_shipping_threshold?: number
          id?: number
          instagram_url?: string | null
          logo_url?: string | null
          low_stock_threshold?: number
          matricule_fiscal?: string | null
          phone?: string | null
          return_days?: number
          rne?: string | null
          shipping_fee?: number
          slogan?: string | null
          store_name?: string
          theme_event?: string
          tiktok_url?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          announcement?: string | null
          carrier_name?: string
          carrier_phone?: string | null
          email?: string | null
          facebook_url?: string | null
          favicon_url?: string | null
          free_shipping_threshold?: number
          id?: number
          instagram_url?: string | null
          logo_url?: string | null
          low_stock_threshold?: number
          matricule_fiscal?: string | null
          phone?: string | null
          return_days?: number
          rne?: string | null
          shipping_fee?: number
          slogan?: string | null
          store_name?: string
          theme_event?: string
          tiktok_url?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          created_at: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_comptes: {
        Args: never
        Returns: {
          created_at: string
          email: string
          full_name: string
          id: string
          role: string
        }[]
      }
      admin_definir_role: {
        Args: { p_email: string; p_role: string }
        Returns: undefined
      }
      admin_set_order_items: {
        Args: { p_items: Json; p_order_id: string; p_shipping_fee?: number }
        Returns: undefined
      }
      apercu_promo: {
        Args: { p_code: string; p_subtotal: number }
        Returns: {
          code: string
          discount: number
          min_order: number
        }[]
      }
      assign_invoice_number: { Args: { p_order_id: string }; Returns: string }
      create_order: {
        Args: {
          p_address: string
          p_city: string
          p_delegation?: string
          p_email?: string
          p_first_name: string
          p_governorate: string
          p_items: Json
          p_last_name: string
          p_note?: string
          p_phone: string
          p_phone2: string
          p_promo_code?: string
        }
        Returns: {
          out_order_id: string
          out_order_number: string
          out_total: number
        }[]
      }
      is_admin: { Args: never; Returns: boolean }
      log_call: {
        Args: { p_note?: string; p_order_id: string; p_outcome: string }
        Returns: undefined
      }
      meilleures_ventes: {
        Args: { p_limit?: number }
        Returns: {
          product_id: string
          quantite: number
        }[]
      }
      track_order: {
        Args: { p_order_number: string; p_phone: string }
        Returns: {
          created_at: string
          order_number: string
          status: string
          total: number
          tracking_number: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
