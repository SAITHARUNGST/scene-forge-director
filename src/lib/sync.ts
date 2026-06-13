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
  if (!isSupabaseEnabled() || !supabase) {
    console.log("[sync] Supabase not enabled - skipping cloud sync");
    return;
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      console.warn("[sync] No authenticated user - skipping cloud sync", {
        error: userError,
        hasUser: !!userData.user,
      });
      return;
    }

    const row = {
      id: project.id,
      name: project.name,
      description: project.description ?? null,
      script: project.script ?? null,
      created_at: project.createdAt,
      updated_at: project.updatedAt ?? new Date().toISOString(),
      user_id: userData.user.id,
    };

    console.log("[sync] Syncing project to cloud:", {
      id: row.id,
      name: row.name,
      userId: row.user_id,
    });

    const { error } = await supabase
      .from("projects")
      .upsert(row, { onConflict: "id" });

    if (error) {
      console.error("[sync] Failed to sync project to cloud:", {
        error,
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
        projectId: row.id,
      });
    } else {
      console.log("[sync] ✓ Project synced successfully:", row.id);
    }
  } catch (error) {
    console.error("[sync] Exception during project sync:", error);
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
  if (!isSupabaseEnabled() || !supabase) {
    console.log("[sync] Supabase not enabled - skipping budget category sync");
    return;
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      console.warn(
        "[sync] No authenticated user - skipping budget category sync",
      );
      return;
    }

    const { error } = await supabase.from("budget_categories").upsert(
      {
        id: category.id,
        project_id: projectId,
        user_id: userData.user.id,
        name: category.name,
        planned_amount: category.plannedAmount,
        description: category.description ?? null,
        created_at: category.createdAt || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (error) {
      console.error("[sync] Failed to sync budget category:", error);
    } else {
      console.log("[sync] ✓ Budget category synced:", category.id);
    }
  } catch (error) {
    console.error("[sync] Exception during budget category sync:", error);
  }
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
  categoryId: string,
): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) {
    console.log("[sync] Supabase not enabled - skipping budget expense sync");
    return;
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      console.warn(
        "[sync] No authenticated user - skipping budget expense sync",
      );
      return;
    }

    const { error } = await supabase.from("budget_expenses").upsert(
      {
        id: expense.id,
        category_id: categoryId,
        user_id: userData.user.id,
        amount: expense.amount,
        description: expense.description,
        date: expense.date,
        vendor: expense.vendor ?? null,
        payment_method: expense.paymentMethod ?? null,
        approved: expense.approved ?? false,
        created_at: expense.createdAt || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (error) {
      console.error("[sync] Failed to sync budget expense:", error);
    } else {
      console.log("[sync] ✓ Budget expense synced:", expense.id);
    }
  } catch (error) {
    console.error("[sync] Exception during budget expense sync:", error);
  }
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
  if (!isSupabaseEnabled() || !supabase) {
    console.log("[sync] Supabase not enabled - skipping call sheet sync");
    return;
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      console.warn("[sync] No authenticated user - skipping call sheet sync");
      return;
    }

    const { error } = await supabase.from("call_sheets").upsert(
      {
        id: callSheet.id,
        project_id: callSheet.projectId,
        user_id: userData.user.id,
        date: callSheet.date,
        day_number: callSheet.dayNumber,
        general_call_time: callSheet.generalCallTime,
        shooting_call_time: callSheet.shootingCallTime,
        estimated_wrap: callSheet.estimatedWrap,
        location: callSheet.location ?? null,
        status: callSheet.status,
        created_at: callSheet.created || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (error) {
      console.error("[sync] Failed to sync call sheet:", error);
    } else {
      console.log("[sync] ✓ Call sheet synced:", callSheet.id);
    }
  } catch (error) {
    console.error("[sync] Exception during call sheet sync:", error);
  }
}

export async function deleteCallSheetFromCloud(id: string): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;
  const { error } = await supabase.from("call_sheets").delete().eq("id", id);
  if (error) console.warn("[sync] call_sheet delete:", error.message);
}

// ── Scenes ────────────────────────────────────────────────────────────────────

export async function syncSceneToCloud(
  scene: any,
  projectId: string,
): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) {
    console.log("[sync] Supabase not enabled - skipping scene sync");
    return;
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      console.warn("[sync] No authenticated user - skipping scene sync");
      return;
    }

    const { error } = await supabase.from("scenes").upsert(
      {
        id: scene.id,
        project_id: projectId,
        user_id: userData.user.id,
        scene_number: scene.sceneNumber,
        heading: scene.heading,
        description: scene.description ?? null,
        location: scene.location ?? null,
        time_of_day: scene.timeOfDay ?? null,
        page_count: scene.pageCount ?? null,
        estimated_duration: scene.estimatedDuration ?? null,
        status: scene.status ?? "not_started",
        notes: scene.notes ?? null,
        order_index: scene.order ?? 0,
        created_at: scene.createdAt || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (error) {
      console.error("[sync] Failed to sync scene:", error);
    } else {
      console.log("[sync] ✓ Scene synced:", scene.id);
    }
  } catch (error) {
    console.error("[sync] Exception during scene sync:", error);
  }
}

export async function deleteSceneFromCloud(id: string): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;
  const { error } = await supabase.from("scenes").delete().eq("id", id);
  if (error) console.warn("[sync] scene delete:", error.message);
}

// ── Shots ─────────────────────────────────────────────────────────────────────

export async function syncShotToCloud(
  shot: any,
  sceneId: string,
): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) {
    console.log("[sync] Supabase not enabled - skipping shot sync");
    return;
  }

  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      console.warn("[sync] No authenticated user - skipping shot sync");
      return;
    }

    const { error } = await supabase.from("shots").upsert(
      {
        id: shot.id,
        scene_id: sceneId,
        user_id: userData.user.id,
        shot_number: shot.shotNumber,
        type: shot.type ?? null,
        description: shot.description ?? null,
        camera_angle: shot.cameraAngle ?? null,
        camera_movement: shot.cameraMovement ?? null,
        lens: shot.lens ?? null,
        frame_rate: shot.frameRate ?? null,
        duration: shot.duration ?? null,
        notes: shot.notes ?? null,
        image_url: shot.imageUrl ?? null,
        order_index: shot.order ?? 0,
        created_at: shot.createdAt || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (error) {
      console.error("[sync] Failed to sync shot:", error);
    } else {
      console.log("[sync] ✓ Shot synced:", shot.id);
    }
  } catch (error) {
    console.error("[sync] Exception during shot sync:", error);
  }
}

export async function deleteShotFromCloud(id: string): Promise<void> {
  if (!isSupabaseEnabled() || !supabase) return;
  const { error } = await supabase.from("shots").delete().eq("id", id);
  if (error) console.warn("[sync] shot delete:", error.message);
}
