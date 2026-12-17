import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Database } from "@/lib/supabase/database.types";

export type Course = Database["public"]["Tables"]["courses"]["Row"];
export type Plan = Database["public"]["Tables"]["plans"]["Row"];

export const CATALOG_TAG = "catalog";

/** Published courses, ordered for display. Cached and shared by all visitors. */
export async function getCourses(): Promise<Course[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const { data, error } = await createPublicClient()
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw new Error(`Failed to load courses: ${error.message}`);
  return data;
}

export async function getCourse(slug: string): Promise<Course | null> {
  const courses = await getCourses();
  return courses.find((c) => c.slug === slug) ?? null;
}

export async function getPlans(): Promise<Plan[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  const { data, error } = await createPublicClient()
    .from("plans")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(`Failed to load plans: ${error.message}`);
  return data;
}

/** Monthly price = hours × hourly rate (PRD P2). */
export const monthlyPrice = (plan: Pick<Plan, "hourly_rate_usd">, hours: number) =>
  Math.round(hours * Number(plan.hourly_rate_usd) * 100) / 100;
