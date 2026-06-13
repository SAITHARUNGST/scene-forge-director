/**
 * Utility to clear all local IndexedDB data
 * Use this to remove old data with invalid IDs
 */

import { DB_NAME } from "./db";

export async function clearAllLocalData(): Promise<void> {
  return new Promise((resolve, reject) => {
    console.log("[clearLocalData] Deleting database:", DB_NAME);

    const request = indexedDB.deleteDatabase(DB_NAME);

    request.onsuccess = () => {
      console.log("[clearLocalData] ✓ Database deleted successfully");
      // Also clear localStorage
      localStorage.clear();
      console.log("[clearLocalData] ✓ LocalStorage cleared");
      resolve();
    };

    request.onerror = () => {
      console.error("[clearLocalData] Failed to delete database:", request.error);
      reject(request.error);
    };

    request.onblocked = () => {
      console.warn("[clearLocalData] Database deletion blocked. Close all tabs and try again.");
      reject(new Error("Database deletion blocked"));
    };
  });
}

// Export DB_NAME constant so we can use it
export { DB_NAME } from "./db";
