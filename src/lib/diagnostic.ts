/**
 * Supabase sync diagnostic utilities
 */

import { supabase, isSupabaseEnabled } from "./supabase";

export async function runSupabaseDiagnostics(): Promise<void> {
  console.group("🔍 Supabase Diagnostics");

  // 1. Check if Supabase is enabled
  const enabled = isSupabaseEnabled();
  console.log("1. Supabase enabled:", enabled);

  if (!enabled || !supabase) {
    console.warn("❌ Supabase is not configured. Check your .env file.");
    console.groupEnd();
    return;
  }

  try {
    // 2. Check authentication
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    console.log("2. Session check:", {
      hasSession: !!sessionData.session,
      error: sessionError
    });

    const { data: userData, error: userError } = await supabase.auth.getUser();
    console.log("3. User check:", {
      hasUser: !!userData.user,
      userId: userData.user?.id,
      email: userData.user?.email,
      error: userError,
    });

    if (!userData.user) {
      console.warn("⚠️ No authenticated user found. Please sign in.");
    }

    // 3. Test table access
    const tables = [
      "projects",
      "scenes",
      "shots",
      "budget_categories",
      "budget_expenses",
      "call_sheets",
    ];

    for (const table of tables) {
      console.group(`Testing ${table} table`);

      // Test SELECT
      const { data: selectData, error: selectError } = await supabase
        .from(table)
        .select("*")
        .limit(1);

      console.log("  SELECT:", {
        success: !selectError,
        rowCount: selectData?.length ?? 0,
        error: selectError?.message,
      });

      // Test INSERT (with immediate DELETE)
      if (userData.user) {
        // Generate a proper UUID v4
        const generateUUID = () => {
          return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
          });
        };

        const testId = generateUUID();
        let testRow: any = {
          id: testId,
          user_id: userData.user.id,
          created_at: new Date().toISOString(),
        };

        // Add table-specific fields with correct column names
        if (table === "projects") {
          testRow = {
            ...testRow,
            name: "Diagnostic Test",
            description: null,
            script: null,
          };
        } else if (table === "scenes") {
          testRow = {
            ...testRow,
            project_id: generateUUID(),
            scene_number: "TEST-1",
            heading: "Test Scene",
            description: null,
            location: null,
            time_of_day: null,
            page_count: null,
            estimated_duration: null,
            status: "not_started",
            notes: null,
            order_index: 0,
          };
        } else if (table === "shots") {
          testRow = {
            ...testRow,
            scene_id: generateUUID(),
            shot_number: "1",
            type: null,
            description: null,
            camera_angle: null,
            camera_movement: null,
            lens: null,
            frame_rate: null,
            duration: null,
            notes: null,
            image_url: null,
            order_index: 0,
          };
        } else if (table === "budget_categories") {
          testRow = {
            ...testRow,
            project_id: generateUUID(),
            name: "Test Category",
            planned_amount: 0,
            description: null,
          };
        } else if (table === "budget_expenses") {
          testRow = {
            ...testRow,
            category_id: generateUUID(),
            amount: 0,
            description: "Test Expense",
            date: new Date().toISOString().split("T")[0],
            vendor: null,
            payment_method: null,
            approved: false,
          };
        } else if (table === "call_sheets") {
          testRow = {
            ...testRow,
            project_id: generateUUID(),
            date: new Date().toISOString().split("T")[0],
            day_number: 1,
            general_call_time: "08:00",
            shooting_call_time: "09:00",
            estimated_wrap: "18:00",
            location: null,
            status: "draft",
          };
        }

        const { error: insertError } = await supabase.from(table).insert(testRow);

        console.log("  INSERT:", {
          success: !insertError,
          error: insertError?.message,
          code: insertError?.code,
          details: insertError?.details,
          hint: insertError?.hint,
        });

        // Clean up test row
        if (!insertError) {
          await supabase.from(table).delete().eq("id", testId);
        }
      }

      console.groupEnd();
    }

    console.log("✅ Diagnostics complete");
  } catch (error) {
    console.error("❌ Diagnostic error:", error);
  }

  console.groupEnd();
}

/**
 * Monitor sync operations in real-time
 */
export function enableSyncDebugMode(): void {
  console.log("🐛 Sync debug mode enabled");

  // Store original console methods
  const originalLog = console.log;
  const originalWarn = console.warn;
  const originalError = console.error;

  // Intercept sync-related logs
  const logFilter = (level: string, ...args: any[]) => {
    const message = args[0];
    if (typeof message === "string" && message.includes("[sync]")) {
      const timestamp = new Date().toISOString().split("T")[1].split(".")[0];
      console.groupCollapsed(`${level} [${timestamp}] ${message}`);
      args.slice(1).forEach((arg) => {
        originalLog(arg);
      });
      console.groupEnd();
    }
  };

  // Override console methods
  console.log = (...args) => {
    logFilter("LOG", ...args);
    originalLog(...args);
  };

  console.warn = (...args) => {
    logFilter("WARN", ...args);
    originalWarn(...args);
  };

  console.error = (...args) => {
    logFilter("ERROR", ...args);
    originalError(...args);
  };
}
