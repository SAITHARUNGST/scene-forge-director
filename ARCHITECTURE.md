# SceneForge Director - Architecture

## Data Storage

The application uses **Supabase** as the primary database. All data operations go directly to Supabase - there is no local IndexedDB layer.

### Why Direct Supabase?

Previously, the app used a "local-first" architecture with IndexedDB, syncing to Supabase in the background. This caused issues:
- Invalid UUIDs in IndexedDB prevented sync
- Data appeared to save but wasn't actually in Supabase
- User confusion when data disappeared after clearing browser data

The new architecture is simpler and more reliable:
- All saves go directly to Supabase
- Proper UUID generation using `crypto.randomUUID()`
- Immediate feedback on save errors
- Data persists across devices

### What's Stored Where

**Supabase Tables:**
- `projects` - Project metadata
- `scenes` - Scene details
- `shots` - Shot information  
- `budget_categories` - Budget categories
- `budget_expenses` - Budget expenses
- `call_sheets` - Call sheet information

**LocalStorage:**
- `compositions` - Canvas/visual composition data (complex objects)
- `scheduled_scenes` - Call sheet scheduled scenes
- `crew_calls` - Call sheet crew calls
- `cast_calls` - Call sheet cast calls
- `meal_breaks` - Call sheet meal breaks
- `sceneforge:settings` - User preferences

The call sheet related data and compositions are kept in localStorage because they're either:
1. Complex canvas/visual data that doesn't fit well in a relational database
2. Part of call sheet documents that are less critical for cross-device sync

## Authentication

Uses Supabase Auth with email/password authentication.

Row Level Security (RLS) policies ensure users can only access their own data:
- `auth.uid() = user_id` for all queries

## File Structure

```
src/
├── lib/
│   ├── db.ts           # Direct Supabase operations (replaces IndexedDB)
│   ├── supabase.ts     # Supabase client setup
│   ├── sync.ts         # (DEPRECATED - no longer used)
│   └── diagnostic.ts   # (DEPRECATED - no longer needed)
├── contexts/
│   └── AuthContext.tsx # Authentication state management
├── components/
│   └── ...             # UI components
└── pages/
    └── ...             # Page components
```

## Database Schema

See [supabase-schema.sql](supabase-schema.sql) for the complete schema including:
- Table definitions
- Indexes
- RLS policies
- Triggers

## Migration Notes

If upgrading from the old IndexedDB version:
1. Data in IndexedDB will remain but won't be used
2. New projects will be saved directly to Supabase
3. Old projects won't automatically migrate
4. Users can manually recreate projects if needed
