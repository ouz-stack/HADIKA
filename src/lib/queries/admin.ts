import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/queries/public";
import type { Category, ProductImage, ProductWithDetails } from "@/types/database";

export type CategoryWithCounts = Category & {
  total_products: number;
  published_products: number;
};

export async function getAdminDashboardStats(): Promise<{
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  archivedProducts: number;
  outOfStockProducts: number;
  totalCategories: number;
  activeCategories: number;
  recentProducts: ProductWithDetails[];
}> {
  const supabase = await createClient();

  const [productsRes, categoriesRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        "*, categories(id, name, slug, is_active), product_images(id, product_id, storage_path, alt_text, display_order)"
      )
      .order("updated_at", { ascending: false }),
    supabase.from("categories").select("id, is_active"),
  ]);

  const products = (productsRes.data ?? []).map((p) => ({
    ...p,
    categories: p.categories ?? null,
    product_images: [...(p.product_images ?? [])].sort(
      (a, b) => a.display_order - b.display_order
    ),
  }));
  const categories = categoriesRes.data ?? [];

  const nonArchived = products.filter((p) => p.archived_at === null);

  return {
    totalProducts: nonArchived.length,
    publishedProducts: nonArchived.filter((p) => p.is_published).length,
    draftProducts: nonArchived.filter((p) => !p.is_published).length,
    archivedProducts: products.filter((p) => p.archived_at !== null).length,
    outOfStockProducts: nonArchived.filter(
      (p) => p.availability_status === "out_of_stock"
    ).length,
    totalCategories: categories.length,
    activeCategories: categories.filter((c) => c.is_active).length,
    recentProducts: nonArchived.slice(0, 5),
  };
}

export async function getAdminCategories(): Promise<CategoryWithCounts[]> {
  const supabase = await createClient();

  const [categoriesRes, productsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase.from("products").select("id, category_id, is_published, archived_at"),
  ]);

  const products = productsRes.data ?? [];

  return (categoriesRes.data ?? []).map((cat) => {
    const related = products.filter((p) => p.category_id === cat.id);
    const published = related.filter(
      (p) => p.is_published && p.archived_at === null
    );
    return {
      ...cat,
      total_products: related.length,
      published_products: published.length,
    };
  });
}

export async function getAdminProducts(): Promise<ProductWithDetails[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("products")
    .select(
      "*, categories(id, name, slug, is_active), product_images(id, product_id, storage_path, alt_text, display_order)"
    )
    .order("updated_at", { ascending: false });

  return (data ?? []).map((p) => ({
    ...p,
    categories: p.categories ?? null,
    product_images: ([...(p.product_images ?? [])] as ProductImage[]).sort(
      (a, b) => a.display_order - b.display_order
    ),
  }));
}

export async function getAdminProductById(
  id: string
): Promise<ProductWithDetails | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "*, categories(id, name, slug, is_active), product_images(id, product_id, storage_path, alt_text, display_order)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    ...data,
    categories: data.categories ?? null,
    product_images: [...(data.product_images ?? [])].sort(
      (a, b) => a.display_order - b.display_order
    ),
  };
}

export async function getAdminContentAndSettings(): Promise<{
  content: Record<string, string>;
  settings: Record<string, string>;
}> {
  const supabase = await createClient();

  const [contentRes, settingsRes] = await Promise.all([
    supabase.from("site_content").select("content_key, content_value"),
    supabase.from("site_settings").select("setting_key, setting_value"),
  ]);

  const content = { ...DEFAULT_SITE_CONTENT };
  for (const row of contentRes.data ?? []) {
    content[row.content_key] = row.content_value;
  }

  const settings = { ...DEFAULT_SITE_SETTINGS };
  for (const row of settingsRes.data ?? []) {
    settings[row.setting_key] = row.setting_value;
  }

  return { content, settings };
}
