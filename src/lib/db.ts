import { toast } from "@/components/ui/use-toast";
import {
  syncProjectToCloud,
  deleteProjectFromCloud,
  syncBudgetCategoryToCloud,
  deleteBudgetCategoryFromCloud,
  syncBudgetExpenseToCloud,
  deleteBudgetExpenseFromCloud,
  syncCallSheetToCloud,
  deleteCallSheetFromCloud,
  syncSceneToCloud,
  deleteSceneFromCloud,
  syncShotToCloud,
  deleteShotFromCloud,
} from "./sync";

// Generate a UUID v4
const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Database name and version
const DB_NAME = "SceneForgeDB";
const DB_VERSION = 4; // Increased version to trigger onupgradeneeded for call sheet features

// Define store names
export const STORES = {
  PROJECTS: "projects",
  SCENES: "scenes",
  SHOTS: "shots",
  COMPOSITIONS: "compositions",
  BUDGET_CATEGORIES: "budgetCategories",
  BUDGET_EXPENSES: "budgetExpenses",
  CALL_SHEETS: "callSheets",
  CREW_CALLS: "crewCalls",
  CAST_CALLS: "castCalls",
  MEAL_BREAKS: "mealBreaks",
  SCHEDULED_SCENES: "scheduledScenes",
};

// Initialize database
export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      console.error("Database error:", request.error);
      toast({
        title: "Database Error",
        description: "Could not open the database. Please try again.",
        variant: "destructive",
      });
      reject(request.error);
    };

    request.onsuccess = (event) => {
      const db = request.result;
      console.log("Database opened successfully");
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const db = request.result;

      // Create stores
      if (!db.objectStoreNames.contains(STORES.PROJECTS)) {
        const projectStore = db.createObjectStore(STORES.PROJECTS, {
          keyPath: "id",
        });
        projectStore.createIndex("createdAt", "createdAt", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.SCENES)) {
        const sceneStore = db.createObjectStore(STORES.SCENES, {
          keyPath: "id",
        });
        sceneStore.createIndex("projectId", "projectId", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.SHOTS)) {
        const shotStore = db.createObjectStore(STORES.SHOTS, { keyPath: "id" });
        shotStore.createIndex("sceneId", "sceneId", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.COMPOSITIONS)) {
        const compositionStore = db.createObjectStore(STORES.COMPOSITIONS, {
          keyPath: "id",
        });
        compositionStore.createIndex("shotId", "shotId", { unique: false });
      }

      // Budget tracking stores
      if (!db.objectStoreNames.contains(STORES.BUDGET_CATEGORIES)) {
        const budgetCategoryStore = db.createObjectStore(
          STORES.BUDGET_CATEGORIES,
          { keyPath: "id" },
        );
        budgetCategoryStore.createIndex("projectId", "projectId", {
          unique: false,
        });
      }

      if (!db.objectStoreNames.contains(STORES.BUDGET_EXPENSES)) {
        const budgetExpenseStore = db.createObjectStore(
          STORES.BUDGET_EXPENSES,
          { keyPath: "id" },
        );
        budgetExpenseStore.createIndex("projectId", "projectId", {
          unique: false,
        });
        budgetExpenseStore.createIndex("categoryId", "categoryId", {
          unique: false,
        });
        budgetExpenseStore.createIndex("date", "date", { unique: false });
      }

      // Call Sheet related stores
      if (!db.objectStoreNames.contains(STORES.CALL_SHEETS)) {
        const callSheetStore = db.createObjectStore(STORES.CALL_SHEETS, {
          keyPath: "id",
        });
        callSheetStore.createIndex("projectId", "projectId", { unique: false });
        callSheetStore.createIndex("date", "date", { unique: false });
        callSheetStore.createIndex("status", "status", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.SCHEDULED_SCENES)) {
        const scheduledSceneStore = db.createObjectStore(
          STORES.SCHEDULED_SCENES,
          { keyPath: "id" },
        );
        scheduledSceneStore.createIndex("callSheetId", "callSheetId", {
          unique: false,
        });
        scheduledSceneStore.createIndex("sceneId", "sceneId", {
          unique: false,
        });
      }

      if (!db.objectStoreNames.contains(STORES.CREW_CALLS)) {
        const crewCallStore = db.createObjectStore(STORES.CREW_CALLS, {
          keyPath: "id",
        });
        crewCallStore.createIndex("callSheetId", "callSheetId", {
          unique: false,
        });
        crewCallStore.createIndex("department", "department", {
          unique: false,
        });
      }

      if (!db.objectStoreNames.contains(STORES.CAST_CALLS)) {
        const castCallStore = db.createObjectStore(STORES.CAST_CALLS, {
          keyPath: "id",
        });
        castCallStore.createIndex("callSheetId", "callSheetId", {
          unique: false,
        });
        castCallStore.createIndex("castMemberId", "castMemberId", {
          unique: false,
        });
      }

      if (!db.objectStoreNames.contains(STORES.MEAL_BREAKS)) {
        const mealBreakStore = db.createObjectStore(STORES.MEAL_BREAKS, {
          keyPath: "id",
        });
        mealBreakStore.createIndex("callSheetId", "callSheetId", {
          unique: false,
        });
      }
    };
  });
};

// Generic function to perform a database operation
const dbOperation = async <T>(
  storeName: string,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);

      const request = operation(store);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        console.error(`Error in ${storeName} operation:`, request.error);
        reject(request.error);
      };

      transaction.oncomplete = () => db.close();
    });
  } catch (error) {
    console.error(`DB operation failed on ${storeName}:`, error);
    throw error;
  }
};

// Save a project
export const saveProject = async (project: any, silent: boolean = false): Promise<string> => {
  const projectToSave = { ...project };

  // If project doesn't have an ID, create one
  if (!projectToSave.id) {
    projectToSave.id = generateUUID();
    projectToSave.createdAt = new Date().toISOString();
  } else {
    projectToSave.updatedAt = new Date().toISOString();
  }

  try {
    await dbOperation(STORES.PROJECTS, "readwrite", (store) => {
      return store.put(projectToSave);
    });

    // Mirror to Supabase (fire-and-forget – local is source of truth)
    syncProjectToCloud(projectToSave).catch((error) => {
      console.error("[db] Project sync failed:", error);
    });

    // Only show toast if not silent (for manual saves)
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

// Get all projects
export const getAllProjects = async (): Promise<any[]> => {
  return dbOperation(STORES.PROJECTS, "readonly", (store) => {
    return store.getAll();
  });
};

// Get a project by ID
export const getProjectById = async (id: string): Promise<any> => {
  return dbOperation(STORES.PROJECTS, "readonly", (store) => {
    return store.get(id);
  });
};

// Delete a project
export const deleteProject = async (id: string): Promise<void> => {
  try {
    await dbOperation(STORES.PROJECTS, "readwrite", (store) => {
      return store.delete(id);
    });

    // Mirror delete to cloud
    deleteProjectFromCloud(id).catch((e) =>
      console.error("[db] Delete project sync failed:", e),
    );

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

// Save a scene
export const saveScene = async (
  scene: any,
  projectId: string,
): Promise<string> => {
  const sceneToSave = { ...scene, projectId };

  if (!sceneToSave.id) {
    sceneToSave.id = generateUUID();
    sceneToSave.createdAt = new Date().toISOString();
  } else {
    sceneToSave.updatedAt = new Date().toISOString();
  }

  try {
    await dbOperation(STORES.SCENES, "readwrite", (store) => {
      return store.put(sceneToSave);
    });

    // Sync to cloud
    syncSceneToCloud(sceneToSave, projectId).catch((e) =>
      console.error("[db] Scene sync failed:", e),
    );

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

// Get scenes by project ID
export const getScenesByProjectId = async (
  projectId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.SCENES, "readonly", (store) => {
      const index = store.index("projectId");
      return index.getAll(projectId);
    });
  } catch (error) {
    console.error("Error getting scenes:", error);
    return [];
  }
};

// Save a shot
export const saveShot = async (shot: any, sceneId: string): Promise<string> => {
  const shotToSave = { ...shot, sceneId };

  if (!shotToSave.id) {
    shotToSave.id = generateUUID();
    shotToSave.createdAt = new Date().toISOString();
  } else {
    shotToSave.updatedAt = new Date().toISOString();
  }

  try {
    await dbOperation(STORES.SHOTS, "readwrite", (store) => {
      return store.put(shotToSave);
    });

    // Sync to cloud
    syncShotToCloud(shotToSave, sceneId).catch((e) =>
      console.error("[db] Shot sync failed:", e),
    );

    return shotToSave.id;
  } catch (error) {
    console.error("Error saving shot:", error);
    throw error;
  }
};

// Get shots by scene ID
export const getShotsBySceneId = async (sceneId: string): Promise<any[]> => {
  try {
    return dbOperation(STORES.SHOTS, "readonly", (store) => {
      const index = store.index("sceneId");
      return index.getAll(sceneId);
    });
  } catch (error) {
    console.error("Error getting shots:", error);
    return [];
  }
};

// Save a composition
export const saveComposition = async (composition: any): Promise<string> => {
  const compositionToSave = { ...composition };

  if (!compositionToSave.id) {
    compositionToSave.id = generateUUID();
  }

  try {
    await dbOperation(STORES.COMPOSITIONS, "readwrite", (store) => {
      return store.put(compositionToSave);
    });
    return compositionToSave.id;
  } catch (error) {
    console.error("Error saving composition:", error);
    throw error;
  }
};

// Get composition by shot ID
export const getCompositionByShotId = async (shotId: string): Promise<any> => {
  try {
    return dbOperation(STORES.COMPOSITIONS, "readonly", (store) => {
      const index = store.index("shotId");
      return index.get(shotId);
    });
  } catch (error) {
    console.error("Error getting composition:", error);
    return null;
  }
};

// Budget Category Functions
export const saveBudgetCategory = async (
  category: any,
  projectId: string,
): Promise<string> => {
  const categoryToSave = { ...category, projectId };

  if (!categoryToSave.id) {
    categoryToSave.id = generateUUID();
  }

  try {
    await dbOperation(STORES.BUDGET_CATEGORIES, "readwrite", (store) => {
      return store.put(categoryToSave);
    });

    syncBudgetCategoryToCloud(categoryToSave, projectId).catch((e) =>
      console.error("[db] Budget category sync failed:", e),
    );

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

export const getBudgetCategoriesByProjectId = async (
  projectId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.BUDGET_CATEGORIES, "readonly", (store) => {
      const index = store.index("projectId");
      return index.getAll(projectId);
    });
  } catch (error) {
    console.error("Error getting budget categories:", error);
    return [];
  }
};

export const deleteBudgetCategory = async (id: string): Promise<void> => {
  try {
    await dbOperation(STORES.BUDGET_CATEGORIES, "readwrite", (store) => {
      return store.delete(id);
    });
    deleteBudgetCategoryFromCloud(id).catch((e) =>
      console.error("[db] Delete budget category failed:", e),
    );
  } catch (error) {
    toast({
      title: "Delete Failed",
      description: "Could not delete the budget category. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

// Budget Expense Functions
export const saveBudgetExpense = async (
  expense: any,
  projectId: string,
): Promise<string> => {
  const expenseToSave = { ...expense, projectId };

  if (!expenseToSave.id) {
    expenseToSave.id = generateUUID();
  }

  try {
    await dbOperation(STORES.BUDGET_EXPENSES, "readwrite", (store) => {
      return store.put(expenseToSave);
    });

    syncBudgetExpenseToCloud(expenseToSave, expenseToSave.categoryId).catch(
      (e) => console.error("[db] Budget expense sync failed:", e),
    );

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

export const getBudgetExpensesByProjectId = async (
  projectId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.BUDGET_EXPENSES, "readonly", (store) => {
      const index = store.index("projectId");
      return index.getAll(projectId);
    });
  } catch (error) {
    console.error("Error getting expenses:", error);
    return [];
  }
};

export const getBudgetExpensesByCategoryId = async (
  categoryId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.BUDGET_EXPENSES, "readonly", (store) => {
      const index = store.index("categoryId");
      return index.getAll(categoryId);
    });
  } catch (error) {
    console.error("Error getting expenses by category:", error);
    return [];
  }
};

export const deleteBudgetExpense = async (id: string): Promise<void> => {
  try {
    await dbOperation(STORES.BUDGET_EXPENSES, "readwrite", (store) => {
      return store.delete(id);
    });
    deleteBudgetExpenseFromCloud(id).catch((e) =>
      console.error("[db] Delete expense failed:", e),
    );
  } catch (error) {
    toast({
      title: "Delete Failed",
      description: "Could not delete the expense. Please try again.",
      variant: "destructive",
    });
    throw error;
  }
};

// Call Sheet functions
export const saveCallSheet = async (callSheet: any): Promise<string> => {
  const callSheetToSave = { ...callSheet };

  if (!callSheetToSave.id) {
    callSheetToSave.id = generateUUID();
    callSheetToSave.created = new Date().toISOString();
  } else {
    callSheetToSave.updated = new Date().toISOString();
  }

  try {
    await dbOperation(STORES.CALL_SHEETS, "readwrite", (store) => {
      return store.put(callSheetToSave);
    });

    syncCallSheetToCloud(callSheetToSave).catch((e) =>
      console.error("[db] Call sheet sync failed:", e),
    );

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

export const getCallSheetsByProjectId = async (
  projectId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.CALL_SHEETS, "readonly", (store) => {
      const index = store.index("projectId");
      return index.getAll(projectId);
    });
  } catch (error) {
    console.error("Error getting call sheets:", error);
    return [];
  }
};

export const getCallSheetById = async (id: string): Promise<any> => {
  try {
    return dbOperation(STORES.CALL_SHEETS, "readonly", (store) => {
      return store.get(id);
    });
  } catch (error) {
    console.error("Error getting call sheet:", error);
    return null;
  }
};

export const deleteCallSheet = async (id: string): Promise<void> => {
  try {
    await dbOperation(STORES.CALL_SHEETS, "readwrite", (store) => {
      return store.delete(id);
    });

    // Delete related entities (scheduled scenes, cast calls, crew calls, meal breaks)
    await deleteScheduledScenesByCallSheetId(id);
    await deleteCastCallsByCallSheetId(id);
    await deleteCrewCallsByCallSheetId(id);
    await deleteMealBreaksByCallSheetId(id);

    deleteCallSheetFromCloud(id).catch((e) =>
      console.error("[db] Delete call sheet failed:", e),
    );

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

// Scheduled Scene functions
export const saveScheduledScene = async (
  scheduledScene: any,
  callSheetId: string,
): Promise<string> => {
  const sceneToSave = { ...scheduledScene, callSheetId };

  if (!sceneToSave.id) {
    sceneToSave.id = generateUUID();
  }

  try {
    await dbOperation(STORES.SCHEDULED_SCENES, "readwrite", (store) => {
      return store.put(sceneToSave);
    });
    return sceneToSave.id;
  } catch (error) {
    console.error("Error saving scheduled scene:", error);
    throw error;
  }
};

export const getScheduledScenesByCallSheetId = async (
  callSheetId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.SCHEDULED_SCENES, "readonly", (store) => {
      const index = store.index("callSheetId");
      return index.getAll(callSheetId);
    });
  } catch (error) {
    console.error("Error getting scheduled scenes:", error);
    return [];
  }
};

export const deleteScheduledScene = async (id: string): Promise<void> => {
  try {
    await dbOperation(STORES.SCHEDULED_SCENES, "readwrite", (store) => {
      return store.delete(id);
    });
  } catch (error) {
    console.error("Error deleting scheduled scene:", error);
    throw error;
  }
};

export const deleteScheduledScenesByCallSheetId = async (
  callSheetId: string,
): Promise<void> => {
  try {
    const scenes = await getScheduledScenesByCallSheetId(callSheetId);
    for (const scene of scenes) {
      await deleteScheduledScene(scene.id);
    }
  } catch (error) {
    console.error("Error deleting scheduled scenes by call sheet ID:", error);
    throw error;
  }
};

// Crew Call functions
export const saveCrewCall = async (
  crewCall: any,
  callSheetId: string,
): Promise<string> => {
  const callToSave = { ...crewCall, callSheetId };

  if (!callToSave.id) {
    callToSave.id = generateUUID();
  }

  try {
    await dbOperation(STORES.CREW_CALLS, "readwrite", (store) => {
      return store.put(callToSave);
    });
    return callToSave.id;
  } catch (error) {
    console.error("Error saving crew call:", error);
    throw error;
  }
};

export const getCrewCallsByCallSheetId = async (
  callSheetId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.CREW_CALLS, "readonly", (store) => {
      const index = store.index("callSheetId");
      return index.getAll(callSheetId);
    });
  } catch (error) {
    console.error("Error getting crew calls:", error);
    return [];
  }
};

export const deleteCrewCall = async (id: string): Promise<void> => {
  try {
    await dbOperation(STORES.CREW_CALLS, "readwrite", (store) => {
      return store.delete(id);
    });
  } catch (error) {
    console.error("Error deleting crew call:", error);
    throw error;
  }
};

export const deleteCrewCallsByCallSheetId = async (
  callSheetId: string,
): Promise<void> => {
  try {
    const calls = await getCrewCallsByCallSheetId(callSheetId);
    for (const call of calls) {
      await deleteCrewCall(call.id);
    }
  } catch (error) {
    console.error("Error deleting crew calls by call sheet ID:", error);
    throw error;
  }
};

// Cast Call functions
export const saveCastCall = async (
  castCall: any,
  callSheetId: string,
): Promise<string> => {
  const callToSave = { ...castCall, callSheetId };

  if (!callToSave.id) {
    callToSave.id = generateUUID();
  }

  try {
    await dbOperation(STORES.CAST_CALLS, "readwrite", (store) => {
      return store.put(callToSave);
    });
    return callToSave.id;
  } catch (error) {
    console.error("Error saving cast call:", error);
    throw error;
  }
};

export const getCastCallsByCallSheetId = async (
  callSheetId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.CAST_CALLS, "readonly", (store) => {
      const index = store.index("callSheetId");
      return index.getAll(callSheetId);
    });
  } catch (error) {
    console.error("Error getting cast calls:", error);
    return [];
  }
};

export const deleteCastCall = async (id: string): Promise<void> => {
  try {
    await dbOperation(STORES.CAST_CALLS, "readwrite", (store) => {
      return store.delete(id);
    });
  } catch (error) {
    console.error("Error deleting cast call:", error);
    throw error;
  }
};

export const deleteCastCallsByCallSheetId = async (
  callSheetId: string,
): Promise<void> => {
  try {
    const calls = await getCastCallsByCallSheetId(callSheetId);
    for (const call of calls) {
      await deleteCastCall(call.id);
    }
  } catch (error) {
    console.error("Error deleting cast calls by call sheet ID:", error);
    throw error;
  }
};

// Meal Break functions
export const saveMealBreak = async (
  mealBreak: any,
  callSheetId: string,
): Promise<string> => {
  const breakToSave = { ...mealBreak, callSheetId };

  if (!breakToSave.id) {
    breakToSave.id = generateUUID();
  }

  try {
    await dbOperation(STORES.MEAL_BREAKS, "readwrite", (store) => {
      return store.put(breakToSave);
    });
    return breakToSave.id;
  } catch (error) {
    console.error("Error saving meal break:", error);
    throw error;
  }
};

export const getMealBreaksByCallSheetId = async (
  callSheetId: string,
): Promise<any[]> => {
  try {
    return dbOperation(STORES.MEAL_BREAKS, "readonly", (store) => {
      const index = store.index("callSheetId");
      return index.getAll(callSheetId);
    });
  } catch (error) {
    console.error("Error getting meal breaks:", error);
    return [];
  }
};

export const deleteMealBreak = async (id: string): Promise<void> => {
  try {
    await dbOperation(STORES.MEAL_BREAKS, "readwrite", (store) => {
      return store.delete(id);
    });
  } catch (error) {
    console.error("Error deleting meal break:", error);
    throw error;
  }
};

export const deleteMealBreaksByCallSheetId = async (
  callSheetId: string,
): Promise<void> => {
  try {
    const breaks = await getMealBreaksByCallSheetId(callSheetId);
    for (const breakItem of breaks) {
      await deleteMealBreak(breakItem.id);
    }
  } catch (error) {
    console.error("Error deleting meal breaks by call sheet ID:", error);
    throw error;
  }
};
