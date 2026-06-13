/**
 * Database layer - Direct Supabase implementation
 * All data operations go directly to Supabase (no local IndexedDB)
 */

import { toast } from "@/components/ui/use-toast";
import { supabase, isSupabaseEnabled } from "./supabase";

// Generate a UUID v4
const generateUUID = (): string => {
  return crypto.randomUUID();
};

// Get current user ID
const getCurrentUserId = async (): Promise<string | null> => {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return data.user.id;
};

// Helper to check if Supabase is available
const ensureSupabase = () => {
  if (!isSupabaseEnabled() || !supabase) {
    toast({
      title: "Database Not Configured",
      description: "Please configure Supabase in your .env file.",
      variant: "destructive",
    });
    throw new Error("Supabase not configured");
  }
};

// ============================================================================
// PROJECTS
// ============================================================================

export const saveProject = async (project: any, silent: boolean = false): Promise<string> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) {
    toast({
      title: "Not Authenticated",
      description: "Please sign in to save projects.",
      variant: "destructive",
    });
    throw new Error("User not authenticated");
  }

  const projectToSave = { ...project };

  // If project doesn't have an ID, create one
  if (!projectToSave.id) {
    projectToSave.id = generateUUID();
    projectToSave.createdAt = new Date().toISOString();
  } else {
    projectToSave.updatedAt = new Date().toISOString();
  }

  const row = {
    id: projectToSave.id,
    user_id: userId,
    name: projectToSave.name,
    description: projectToSave.description ?? null,
    script: projectToSave.script ?? null,
    created_at: projectToSave.createdAt,
    updated_at: projectToSave.updatedAt ?? new Date().toISOString(),
  };

  try {
    const { error } = await supabase!
      .from("projects")
      .upsert(row, { onConflict: "id" });

    if (error) {
      console.error("[db] Failed to save project:", error);
      throw error;
    }

    if (!silent) {
      toast({
        title: "Project Saved",
        description: "Your project has been saved successfully.",
      });
    }

    return projectToSave.id;
  } catch (error) {
    toast({
      title: "Save Failed",
      description: "Could not save your project. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

export const getAllProjects = async (): Promise<any[]> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return [];

  try {
    const { data, error } = await supabase!
      .from("projects")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[db] Failed to fetch projects:", error);
      return [];
    }

    // Convert snake_case to camelCase
    return (data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      script: r.script,
      scenes: [],
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  } catch (error) {
    console.error("[db] Error fetching projects:", error);
    return [];
  }
};

export const getProjectById = async (id: string): Promise<any> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return null;

  try {
    const { data, error } = await supabase!
      .from("projects")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error) {
      console.error("[db] Failed to fetch project:", error);
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      description: data.description,
      script: data.script,
      scenes: [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  } catch (error) {
    console.error("[db] Error fetching project:", error);
    return null;
  }
};

export const deleteProject = async (id: string): Promise<void> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return;

  try {
    const { error } = await supabase!
      .from("projects")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;

    toast({
      title: "Project Deleted",
      description: "Your project has been deleted.",
    });
  } catch (error) {
    toast({
      title: "Delete Failed",
      description: "Could not delete the project. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

// ============================================================================
// SCENES
// ============================================================================

export const saveScene = async (scene: any, projectId: string): Promise<string> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("User not authenticated");

  const sceneToSave = { ...scene, projectId };

  if (!sceneToSave.id) {
    sceneToSave.id = generateUUID();
    sceneToSave.createdAt = new Date().toISOString();
  } else {
    sceneToSave.updatedAt = new Date().toISOString();
  }

  const row = {
    id: sceneToSave.id,
    project_id: projectId,
    user_id: userId,
    scene_number: sceneToSave.sceneNumber,
    heading: sceneToSave.heading,
    description: sceneToSave.description ?? null,
    location: sceneToSave.location ?? null,
    time_of_day: sceneToSave.timeOfDay ?? null,
    page_count: sceneToSave.pageCount ?? null,
    estimated_duration: sceneToSave.estimatedDuration ?? null,
    status: sceneToSave.status ?? "not_started",
    notes: sceneToSave.notes ?? null,
    order_index: sceneToSave.order ?? 0,
    created_at: sceneToSave.createdAt,
    updated_at: sceneToSave.updatedAt ?? new Date().toISOString(),
  };

  try {
    const { error } = await supabase!
      .from("scenes")
      .upsert(row, { onConflict: "id" });

    if (error) throw error;
    return sceneToSave.id;
  } catch (error) {
    toast({
      title: "Save Failed",
      description: "Could not save the scene. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

export const getScenesByProjectId = async (projectId: string): Promise<any[]> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return [];

  try {
    const { data, error } = await supabase!
      .from("scenes")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .order("order_index", { ascending: true });

    if (error) {
      console.error("[db] Error getting scenes:", error);
      return [];
    }

    return (data ?? []).map((r) => ({
      id: r.id,
      projectId: r.project_id,
      sceneNumber: r.scene_number,
      heading: r.heading,
      description: r.description,
      location: r.location,
      timeOfDay: r.time_of_day,
      pageCount: r.page_count,
      estimatedDuration: r.estimated_duration,
      status: r.status,
      notes: r.notes,
      order: r.order_index,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  } catch (error) {
    console.error("[db] Error getting scenes:", error);
    return [];
  }
};

// ============================================================================
// SHOTS
// ============================================================================

export const saveShot = async (shot: any, sceneId: string): Promise<string> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("User not authenticated");

  const shotToSave = { ...shot, sceneId };

  if (!shotToSave.id) {
    shotToSave.id = generateUUID();
    shotToSave.createdAt = new Date().toISOString();
  } else {
    shotToSave.updatedAt = new Date().toISOString();
  }

  const row = {
    id: shotToSave.id,
    scene_id: sceneId,
    user_id: userId,
    shot_number: shotToSave.shotNumber,
    type: shotToSave.type ?? null,
    description: shotToSave.description ?? null,
    camera_angle: shotToSave.cameraAngle ?? null,
    camera_movement: shotToSave.cameraMovement ?? null,
    lens: shotToSave.lens ?? null,
    frame_rate: shotToSave.frameRate ?? null,
    duration: shotToSave.duration ?? null,
    notes: shotToSave.notes ?? null,
    image_url: shotToSave.imageUrl ?? null,
    order_index: shotToSave.order ?? 0,
    created_at: shotToSave.createdAt,
    updated_at: shotToSave.updatedAt ?? new Date().toISOString(),
  };

  try {
    const { error } = await supabase!.from("shots").upsert(row, { onConflict: "id" });
    if (error) throw error;
    return shotToSave.id;
  } catch (error) {
    console.error("[db] Error saving shot:", error);
    throw error;
  }
};

export const getShotsBySceneId = async (sceneId: string): Promise<any[]> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return [];

  try {
    const { data, error } = await supabase!
      .from("shots")
      .select("*")
      .eq("scene_id", sceneId)
      .eq("user_id", userId)
      .order("order_index", { ascending: true });

    if (error) {
      console.error("[db] Error getting shots:", error);
      return [];
    }

    return (data ?? []).map((r) => ({
      id: r.id,
      sceneId: r.scene_id,
      shotNumber: r.shot_number,
      type: r.type,
      description: r.description,
      cameraAngle: r.camera_angle,
      cameraMovement: r.camera_movement,
      lens: r.lens,
      frameRate: r.frame_rate,
      duration: r.duration,
      notes: r.notes,
      imageUrl: r.image_url,
      order: r.order_index,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  } catch (error) {
    console.error("[db] Error getting shots:", error);
    return [];
  }
};

// ============================================================================
// COMPOSITIONS (Not in Supabase - stored locally for now)
// ============================================================================

// Compositions are complex canvas data - keeping them in localStorage for now
const COMPOSITIONS_KEY = "scene-forge:compositions";

export const saveComposition = async (composition: any): Promise<string> => {
  const compositionToSave = { ...composition };

  if (!compositionToSave.id) {
    compositionToSave.id = generateUUID();
  }

  try {
    const compositions = JSON.parse(localStorage.getItem(COMPOSITIONS_KEY) || "{}");
    compositions[compositionToSave.shotId] = compositionToSave;
    localStorage.setItem(COMPOSITIONS_KEY, JSON.stringify(compositions));
    return compositionToSave.id;
  } catch (error) {
    console.error("[db] Error saving composition:", error);
    throw error;
  }
};

export const getCompositionByShotId = async (shotId: string): Promise<any> => {
  try {
    const compositions = JSON.parse(localStorage.getItem(COMPOSITIONS_KEY) || "{}");
    return compositions[shotId] || null;
  } catch (error) {
    console.error("[db] Error getting composition:", error);
    return null;
  }
};

// ============================================================================
// BUDGET CATEGORIES
// ============================================================================

export const saveBudgetCategory = async (category: any, projectId: string): Promise<string> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("User not authenticated");

  const categoryToSave = { ...category, projectId };

  if (!categoryToSave.id) {
    categoryToSave.id = generateUUID();
  }

  const row = {
    id: categoryToSave.id,
    project_id: projectId,
    user_id: userId,
    name: categoryToSave.name,
    planned_amount: categoryToSave.plannedAmount,
    description: categoryToSave.description ?? null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  try {
    const { error } = await supabase!
      .from("budget_categories")
      .upsert(row, { onConflict: "id" });

    if (error) throw error;
    return categoryToSave.id;
  } catch (error) {
    toast({
      title: "Save Failed",
      description: "Could not save the budget category. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

export const getBudgetCategoriesByProjectId = async (projectId: string): Promise<any[]> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return [];

  try {
    const { data, error } = await supabase!
      .from("budget_categories")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", userId);

    if (error) {
      console.error("[db] Error getting budget categories:", error);
      return [];
    }

    return (data ?? []).map((r) => ({
      id: r.id,
      projectId: r.project_id,
      name: r.name,
      plannedAmount: r.planned_amount,
      description: r.description,
    }));
  } catch (error) {
    console.error("[db] Error getting budget categories:", error);
    return [];
  }
};

export const deleteBudgetCategory = async (id: string): Promise<void> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return;

  try {
    const { error } = await supabase!
      .from("budget_categories")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  } catch (error) {
    toast({
      title: "Delete Failed",
      description: "Could not delete the budget category. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

// ============================================================================
// BUDGET EXPENSES
// ============================================================================

export const saveBudgetExpense = async (expense: any, projectId: string): Promise<string> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("User not authenticated");

  const expenseToSave = { ...expense, projectId };

  if (!expenseToSave.id) {
    expenseToSave.id = generateUUID();
  }

  const row = {
    id: expenseToSave.id,
    category_id: expenseToSave.categoryId,
    user_id: userId,
    amount: expenseToSave.amount,
    description: expenseToSave.description,
    date: expenseToSave.date,
    vendor: expenseToSave.vendor ?? null,
    payment_method: expenseToSave.paymentMethod ?? null,
    approved: expenseToSave.approved ?? false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  try {
    const { error } = await supabase!
      .from("budget_expenses")
      .upsert(row, { onConflict: "id" });

    if (error) throw error;
    return expenseToSave.id;
  } catch (error) {
    toast({
      title: "Save Failed",
      description: "Could not save the expense. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

export const getBudgetExpensesByProjectId = async (projectId: string): Promise<any[]> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return [];

  try {
    // Get all categories for this project first
    const { data: categories } = await supabase!
      .from("budget_categories")
      .select("id")
      .eq("project_id", projectId)
      .eq("user_id", userId);

    if (!categories || categories.length === 0) return [];

    const categoryIds = categories.map((c) => c.id);

    // Get expenses for these categories
    const { data, error } = await supabase!
      .from("budget_expenses")
      .select("*")
      .in("category_id", categoryIds)
      .eq("user_id", userId);

    if (error) {
      console.error("[db] Error getting expenses:", error);
      return [];
    }

    return (data ?? []).map((r) => ({
      id: r.id,
      categoryId: r.category_id,
      amount: r.amount,
      description: r.description,
      date: r.date,
      vendor: r.vendor,
      paymentMethod: r.payment_method,
      approved: r.approved,
    }));
  } catch (error) {
    console.error("[db] Error getting expenses:", error);
    return [];
  }
};

export const getBudgetExpensesByCategoryId = async (categoryId: string): Promise<any[]> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return [];

  try {
    const { data, error } = await supabase!
      .from("budget_expenses")
      .select("*")
      .eq("category_id", categoryId)
      .eq("user_id", userId);

    if (error) {
      console.error("[db] Error getting expenses by category:", error);
      return [];
    }

    return (data ?? []).map((r) => ({
      id: r.id,
      categoryId: r.category_id,
      amount: r.amount,
      description: r.description,
      date: r.date,
      vendor: r.vendor,
      paymentMethod: r.payment_method,
      approved: r.approved,
    }));
  } catch (error) {
    console.error("[db] Error getting expenses by category:", error);
    return [];
  }
};

export const deleteBudgetExpense = async (id: string): Promise<void> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return;

  try {
    const { error } = await supabase!
      .from("budget_expenses")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  } catch (error) {
    toast({
      title: "Delete Failed",
      description: "Could not delete the expense. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

// ============================================================================
// CALL SHEETS
// ============================================================================

export const saveCallSheet = async (callSheet: any): Promise<string> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) throw new Error("User not authenticated");

  const callSheetToSave = { ...callSheet };

  if (!callSheetToSave.id) {
    callSheetToSave.id = generateUUID();
    callSheetToSave.created = new Date().toISOString();
  } else {
    callSheetToSave.updated = new Date().toISOString();
  }

  const row = {
    id: callSheetToSave.id,
    project_id: callSheetToSave.projectId,
    user_id: userId,
    date: callSheetToSave.date,
    day_number: callSheetToSave.dayNumber,
    general_call_time: callSheetToSave.generalCallTime,
    shooting_call_time: callSheetToSave.shootingCallTime,
    estimated_wrap: callSheetToSave.estimatedWrap,
    location: callSheetToSave.location ?? null,
    status: callSheetToSave.status,
    created_at: callSheetToSave.created,
    updated_at: callSheetToSave.updated ?? new Date().toISOString(),
  };

  try {
    const { error } = await supabase!
      .from("call_sheets")
      .upsert(row, { onConflict: "id" });

    if (error) throw error;
    return callSheetToSave.id;
  } catch (error) {
    toast({
      title: "Save Failed",
      description: "Could not save the call sheet. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

export const getCallSheetsByProjectId = async (projectId: string): Promise<any[]> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return [];

  try {
    const { data, error } = await supabase!
      .from("call_sheets")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .order("date", { ascending: false });

    if (error) {
      console.error("[db] Error getting call sheets:", error);
      return [];
    }

    return (data ?? []).map((r) => ({
      id: r.id,
      projectId: r.project_id,
      date: r.date,
      dayNumber: r.day_number,
      generalCallTime: r.general_call_time,
      shootingCallTime: r.shooting_call_time,
      estimatedWrap: r.estimated_wrap,
      location: r.location,
      status: r.status,
      created: r.created_at,
      updated: r.updated_at,
      scheduledScenes: [],
      crewCalls: [],
      castCalls: [],
      mealBreaks: [],
    }));
  } catch (error) {
    console.error("[db] Error getting call sheets:", error);
    return [];
  }
};

export const getCallSheetById = async (id: string): Promise<any> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return null;

  try {
    const { data, error } = await supabase!
      .from("call_sheets")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error) {
      console.error("[db] Error getting call sheet:", error);
      return null;
    }

    return {
      id: data.id,
      projectId: data.project_id,
      date: data.date,
      dayNumber: data.day_number,
      generalCallTime: data.general_call_time,
      shootingCallTime: data.shooting_call_time,
      estimatedWrap: data.estimated_wrap,
      location: data.location,
      status: data.status,
      created: data.created_at,
      updated: data.updated_at,
      scheduledScenes: [],
      crewCalls: [],
      castCalls: [],
      mealBreaks: [],
    };
  } catch (error) {
    console.error("[db] Error getting call sheet:", error);
    return null;
  }
};

export const deleteCallSheet = async (id: string): Promise<void> => {
  ensureSupabase();
  const userId = await getCurrentUserId();
  if (!userId) return;

  try {
    const { error } = await supabase!
      .from("call_sheets")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;

    // Delete related entities (handled by CASCADE in database)
    await deleteScheduledScenesByCallSheetId(id);
    await deleteCastCallsByCallSheetId(id);
    await deleteCrewCallsByCallSheetId(id);
    await deleteMealBreaksByCallSheetId(id);

    toast({
      title: "Call Sheet Deleted",
      description: "Call sheet has been permanently deleted.",
    });
  } catch (error) {
    toast({
      title: "Delete Failed",
      description: "Could not delete the call sheet. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

// ============================================================================
// CALL SHEET RELATED ENTITIES (localStorage for now - not critical for sync)
// ============================================================================

// These are stored locally as they're part of call sheet documents
// TODO: Add Supabase tables for these if needed

const SCHEDULED_SCENES_KEY = "scene-forge:scheduled-scenes";
const CREW_CALLS_KEY = "scene-forge:crew-calls";
const CAST_CALLS_KEY = "scene-forge:cast-calls";
const MEAL_BREAKS_KEY = "scene-forge:meal-breaks";

export const saveScheduledScene = async (
  scheduledScene: any,
  callSheetId: string
): Promise<string> => {
  const sceneToSave = { ...scheduledScene, callSheetId };
  if (!sceneToSave.id) {
    sceneToSave.id = generateUUID();
  }

  const scenes = JSON.parse(localStorage.getItem(SCHEDULED_SCENES_KEY) || "{}");
  if (!scenes[callSheetId]) scenes[callSheetId] = [];

  const index = scenes[callSheetId].findIndex((s: any) => s.id === sceneToSave.id);
  if (index >= 0) {
    scenes[callSheetId][index] = sceneToSave;
  } else {
    scenes[callSheetId].push(sceneToSave);
  }

  localStorage.setItem(SCHEDULED_SCENES_KEY, JSON.stringify(scenes));
  return sceneToSave.id;
};

export const getScheduledScenesByCallSheetId = async (callSheetId: string): Promise<any[]> => {
  const scenes = JSON.parse(localStorage.getItem(SCHEDULED_SCENES_KEY) || "{}");
  return scenes[callSheetId] || [];
};

export const deleteScheduledScene = async (id: string): Promise<void> => {
  const scenes = JSON.parse(localStorage.getItem(SCHEDULED_SCENES_KEY) || "{}");
  for (const callSheetId in scenes) {
    scenes[callSheetId] = scenes[callSheetId].filter((s: any) => s.id !== id);
  }
  localStorage.setItem(SCHEDULED_SCENES_KEY, JSON.stringify(scenes));
};

export const deleteScheduledScenesByCallSheetId = async (callSheetId: string): Promise<void> => {
  const scenes = JSON.parse(localStorage.getItem(SCHEDULED_SCENES_KEY) || "{}");
  delete scenes[callSheetId];
  localStorage.setItem(SCHEDULED_SCENES_KEY, JSON.stringify(scenes));
};

export const saveCrewCall = async (crewCall: any, callSheetId: string): Promise<string> => {
  const callToSave = { ...crewCall, callSheetId };
  if (!callToSave.id) {
    callToSave.id = generateUUID();
  }

  const calls = JSON.parse(localStorage.getItem(CREW_CALLS_KEY) || "{}");
  if (!calls[callSheetId]) calls[callSheetId] = [];

  const index = calls[callSheetId].findIndex((c: any) => c.id === callToSave.id);
  if (index >= 0) {
    calls[callSheetId][index] = callToSave;
  } else {
    calls[callSheetId].push(callToSave);
  }

  localStorage.setItem(CREW_CALLS_KEY, JSON.stringify(calls));
  return callToSave.id;
};

export const getCrewCallsByCallSheetId = async (callSheetId: string): Promise<any[]> => {
  const calls = JSON.parse(localStorage.getItem(CREW_CALLS_KEY) || "{}");
  return calls[callSheetId] || [];
};

export const deleteCrewCall = async (id: string): Promise<void> => {
  const calls = JSON.parse(localStorage.getItem(CREW_CALLS_KEY) || "{}");
  for (const callSheetId in calls) {
    calls[callSheetId] = calls[callSheetId].filter((c: any) => c.id !== id);
  }
  localStorage.setItem(CREW_CALLS_KEY, JSON.stringify(calls));
};

export const deleteCrewCallsByCallSheetId = async (callSheetId: string): Promise<void> => {
  const calls = JSON.parse(localStorage.getItem(CREW_CALLS_KEY) || "{}");
  delete calls[callSheetId];
  localStorage.setItem(CREW_CALLS_KEY, JSON.stringify(calls));
};

export const saveCastCall = async (castCall: any, callSheetId: string): Promise<string> => {
  const callToSave = { ...castCall, callSheetId };
  if (!callToSave.id) {
    callToSave.id = generateUUID();
  }

  const calls = JSON.parse(localStorage.getItem(CAST_CALLS_KEY) || "{}");
  if (!calls[callSheetId]) calls[callSheetId] = [];

  const index = calls[callSheetId].findIndex((c: any) => c.id === callToSave.id);
  if (index >= 0) {
    calls[callSheetId][index] = callToSave;
  } else {
    calls[callSheetId].push(callToSave);
  }

  localStorage.setItem(CAST_CALLS_KEY, JSON.stringify(calls));
  return callToSave.id;
};

export const getCastCallsByCallSheetId = async (callSheetId: string): Promise<any[]> => {
  const calls = JSON.parse(localStorage.getItem(CAST_CALLS_KEY) || "{}");
  return calls[callSheetId] || [];
};

export const deleteCastCall = async (id: string): Promise<void> => {
  const calls = JSON.parse(localStorage.getItem(CAST_CALLS_KEY) || "{}");
  for (const callSheetId in calls) {
    calls[callSheetId] = calls[callSheetId].filter((c: any) => c.id !== id);
  }
  localStorage.setItem(CAST_CALLS_KEY, JSON.stringify(calls));
};

export const deleteCastCallsByCallSheetId = async (callSheetId: string): Promise<void> => {
  const calls = JSON.parse(localStorage.getItem(CAST_CALLS_KEY) || "{}");
  delete calls[callSheetId];
  localStorage.setItem(CAST_CALLS_KEY, JSON.stringify(calls));
};

export const saveMealBreak = async (mealBreak: any, callSheetId: string): Promise<string> => {
  const breakToSave = { ...mealBreak, callSheetId };
  if (!breakToSave.id) {
    breakToSave.id = generateUUID();
  }

  const breaks = JSON.parse(localStorage.getItem(MEAL_BREAKS_KEY) || "{}");
  if (!breaks[callSheetId]) breaks[callSheetId] = [];

  const index = breaks[callSheetId].findIndex((b: any) => b.id === breakToSave.id);
  if (index >= 0) {
    breaks[callSheetId][index] = breakToSave;
  } else {
    breaks[callSheetId].push(breakToSave);
  }

  localStorage.setItem(MEAL_BREAKS_KEY, JSON.stringify(breaks));
  return breakToSave.id;
};

export const getMealBreaksByCallSheetId = async (callSheetId: string): Promise<any[]> => {
  const breaks = JSON.parse(localStorage.getItem(MEAL_BREAKS_KEY) || "{}");
  return breaks[callSheetId] || [];
};

export const deleteMealBreak = async (id: string): Promise<void> => {
  const breaks = JSON.parse(localStorage.getItem(MEAL_BREAKS_KEY) || "{}");
  for (const callSheetId in breaks) {
    breaks[callSheetId] = breaks[callSheetId].filter((b: any) => b.id !== id);
  }
  localStorage.setItem(MEAL_BREAKS_KEY, JSON.stringify(breaks));
};

export const deleteMealBreaksByCallSheetId = async (callSheetId: string): Promise<void> => {
  const breaks = JSON.parse(localStorage.getItem(MEAL_BREAKS_KEY) || "{}");
  delete breaks[callSheetId];
  localStorage.setItem(MEAL_BREAKS_KEY, JSON.stringify(breaks));
};
