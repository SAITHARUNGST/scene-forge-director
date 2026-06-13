# UUID Generation Fix

## Problem

The app was generating invalid UUIDs using `Date.now().toString()`, which created IDs like `"1781323505296"` instead of proper UUIDs like `"550e8400-e29b-41d4-a716-446655440000"`.

This caused Supabase to reject inserts with the error:
```
invalid input syntax for type uuid: "1781323505296"
```

## Solution

Replaced all instances of `Date.now().toString()` with proper UUID v4 generation using `crypto.randomUUID()`.

## Files Changed

### New File
- **src/lib/uuid.ts** - UUID generation utility using `crypto.randomUUID()`

### Modified Files
All files that were creating entities with IDs:

1. **src/components/ProjectCreation.tsx**
   - Projects now created without ID (let db.ts generate it)
   
2. **src/components/SceneManager.tsx**
   - Scenes and shots use `generateUUID()`
   
3. **src/components/ShotDivision.tsx**
   - Shots use `generateUUID()`
   
4. **src/components/ShotDesigner.tsx**
   - Canvas elements use `generateUUID()`

## Before
```typescript
const project = {
  id: Date.now().toString(), // ❌ Invalid: "1781323505296"
  name: "My Project"
};
```

## After
```typescript
import { generateUUID } from "@/lib/uuid";

const project = {
  id: generateUUID(), // ✅ Valid: "550e8400-e29b-41d4-a716-446655440000"
  name: "My Project"
};
```

Or better, let the database layer handle it:
```typescript
const project = {
  name: "My Project"
  // ID will be generated in saveProject()
};
```

## Testing

1. **Create a new project** - Should save successfully
2. **Check browser console** - Should see success message, not UUID errors
3. **Check Supabase** - Project should appear in the `projects` table
4. **Create scenes/shots** - All should save with proper UUIDs

## Why This Matters

- ✅ **Supabase compatibility** - UUIDs are the standard for PostgreSQL
- ✅ **Data integrity** - Proper UUIDs prevent collisions
- ✅ **Cross-device sync** - UUIDs work across multiple devices
- ✅ **Performance** - Database can index UUIDs efficiently

## Migration Note

Old data with invalid IDs (timestamps) will still exist in localStorage but won't sync to Supabase. New data will have proper UUIDs and sync correctly.
