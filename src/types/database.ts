export type AvailabilityStatus = "available" | "out_of_stock" | "coming_soon";

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          is_active: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string;
          brand: string;
          name: string;
          slug: string;
          short_description: string;
          description: string;
          price: number | null;
          format: string | null;
          availability_status: AvailabilityStatus;
          is_published: boolean;
          is_featured: boolean;
          archived_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id: string;
          brand?: string;
          name: string;
          slug: string;
          short_description?: string;
          description?: string;
          price?: number | null;
          format?: string | null;
          availability_status?: AvailabilityStatus;
          is_published?: boolean;
          is_featured?: boolean;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string;
          brand?: string;
          name?: string;
          slug?: string;
          short_description?: string;
          description?: string;
          price?: number | null;
          format?: string | null;
          availability_status?: AvailabilityStatus;
          is_published?: boolean;
          is_featured?: boolean;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          storage_path: string;
          alt_text: string;
          display_order: number;
        };
        Insert: {
          id?: string;
          product_id: string;
          storage_path: string;
          alt_text?: string;
          display_order?: number;
        };
        Update: {
          id?: string;
          product_id?: string;
          storage_path?: string;
          alt_text?: string;
          display_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      site_content: {
        Row: {
          id: string;
          content_key: string;
          content_value: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          content_key: string;
          content_value?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          content_key?: string;
          content_value?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string;
          setting_key: string;
          setting_value: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          setting_key: string;
          setting_value?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          setting_key?: string;
          setting_value?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_users: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: "admin";
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string;
          role?: "admin";
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: "admin";
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type ProductImage = Database["public"]["Tables"]["product_images"]["Row"];
export type SiteContent = Database["public"]["Tables"]["site_content"]["Row"];
export type SiteSetting = Database["public"]["Tables"]["site_settings"]["Row"];
export type AdminUser = Database["public"]["Tables"]["admin_users"]["Row"];

export type ProductWithDetails = Product & {
  categories: Pick<Category, "id" | "name" | "slug" | "is_active"> | null;
  product_images: ProductImage[];
};
