/**
 * Cloud sync helpers – Supabase ↔ local IndexedDB
 *
 * Strategy: "local-first with cloud push"
 *  - All reads/writes go through IndexedDB first (existing db.ts).
 *  - After a successful local write, we mirror the data to Supabase
 *    if it is configured.
 *  - On startup (or when a user signs in) we can pull the latest
 *    cloud state and merge it locally.
 *
 * The app works 100% offline if Supabase is not configured.
 */

import { supabase, isSupabaseEnabled } from "./supabase";

// ── Projects ──────────────────────────────────────────────────────────────────

export async function syncProjectToCloud(project: any): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;

  const row = {
    id: project.id,
    name: project.name,
    description: project.description ?? null,
    script: project.script ?? null,
    created_at: project.createdAt,
    updated_at: project.updatedAt ?? null,
    // user_id is filled by Supabase RLS from auth.uid() – set it explicitly
    // when we have a logged-in user.
    user_id: (await supabase.auth.getUser()).data.user?.id ?? null,
  };

  const { error } = await supabase
    .from("projects")
    .upsert(row, { onConflict: "id" });

  if (error) {
    console.warn("[sync] Failed to sync project to cloud:", error.message);
  }
}

export async function fetchProjectsFromCloud(): Promise<any[]> {
  if (!isSupabaseEnabled() || !supabase) return [];

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("[sync] Failed to fetch projects from cloud:", error.message);
    return [];
  }

  // Convert snake_case back to camelCase to match the local schema
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    script: r.script,
    scenes: [], // scenes are stored separately; load on demand
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function deleteProjectFromCloud(id: string): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) {
    console.warn("[sync] Failed to delete project from cloud:", error.message);
  }
}

// ── Budget Categories ─────────────────────────────────────────────────────────

export async function syncBudgetCategoryToCloud(
  category: any,
  projectId: string,
): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;

  const { error } = await supabase.from("budget_categories").upsert(
    {
      id: category.id,
      project_id: projectId,
      name: category.name,
      planned_amount: category.plannedAmount,
      description: category.description ?? null,
    },
    { onConflict: "id" },
  );

  if (error) console.warn("[sync] budget_category upsert:", error.message);
}

export async function deleteBudgetCategoryFromCloud(id: string): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;
  const { error } = await supabase
    .from("budget_categories")
    .delete()
    .eq("id", id);
  if (error) console.warn("[sync] budget_category delete:", error.message);
}

// ── Budget Expenses ───────────────────────────────────────────────────────────

export async function syncBudgetExpenseToCloud(
  expense: any,
  projectId: string,
): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;

  const { error } = await supabase.from("budget_expenses").upsert(
    {
      id: expense.id,
      project_id: projectId,
      category_id: expense.categoryId,
      amount: expense.amount,
      description: expense.description,
      date: expense.date,
      vendor: expense.vendor ?? null,
      payment_method: expense.paymentMethod ?? null,
      approved: expense.approved ?? false,
      receipt: expense.receipt ?? null,
      scene_id: expense.sceneId ?? null,
      shot_id: expense.shotId ?? null,
    },
    { onConflict: "id" },
  );

  if (error) console.warn("[sync] budget_expense upsert:", error.message);
}

export async function deleteBudgetExpenseFromCloud(id: string): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;
  const { error } = await supabase
    .from("budget_expenses")
    .delete()
    .eq("id", id);
  if (error) console.warn("[sync] budget_expense delete:", error.message);
}

// ── Call Sheets ───────────────────────────────────────────────────────────────

export async function syncCallSheetToCloud(callSheet: any): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;

  const { error } = await supabase.from("call_sheets").upsert(
    {
      id: callSheet.id,
      project_id: callSheet.projectId,
      date: callSheet.date,
      day_number: callSheet.dayNumber,
      general_call_time: callSheet.generalCallTime,
      shooting_call_time: callSheet.shootingCallTime,
      estimated_wrap: callSheet.estimatedWrap,
      location: callSheet.location ?? null,
      weather_forecast: callSheet.weatherForecast ?? null,
      nearest_hospital: callSheet.nearestHospital ?? null,
      production_contact: callSheet.productionContact ?? null,
      notes: callSheet.notes ?? null,
      equipment_notes: callSheet.equipmentNotes ?? null,
      transport_notes: callSheet.transportNotes ?? null,
      safety_notes: callSheet.safetyNotes ?? null,
      status: callSheet.status,
      created_at: callSheet.created,
      updated_at: callSheet.updated ?? null,
    },
    { onConflict: "id" },
  );

  if (error) console.warn("[sync] call_sheet upsert:", error.message);
}

export async function deleteCallSheetFromCloud(id: string): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;
  const { error } = await supabase.from("call_sheets").delete().eq("id", id);
  if (error) console.warn("[sync] call_sheet delete:", error.message);
}
