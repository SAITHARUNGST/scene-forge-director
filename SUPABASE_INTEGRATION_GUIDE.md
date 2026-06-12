# Supabase Integration Guide for Vaazhkai

This document provides a complete understanding of how Supabase is connected to the Vaazhkai productivity platform, including authentication, data management, and security implementation.

---

## Table of Contents
1. [Overview](#overview)
2. [Supabase Configuration](#supabase-configuration)
3. [Authentication Flow](#authentication-flow)
4. [Database Schema](#database-schema)
5. [Data Operations](#data-operations)
6. [Row Level Security (RLS)](#row-level-security-rls)
7. [State Management](#state-management)
8. [User Data Flow](#user-data-flow)

---

## Overview

Vaazhkai uses Supabase as its Backend-as-a-Service (BaaS) for:
- **Authentication**: Email/password and OAuth (Google) login
- **Database**: PostgreSQL for storing user data
- **Real-time sync**: Automatic session management
- **Security**: Row Level Security (RLS) policies

---

## Supabase Configuration

### Environment Setup

The connection to Supabase is configured through environment variables:

**File: `.env`**
```bash
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Supabase Client Initialization

**File: [src/lib/supabase.ts](src/lib/supabase.ts)**

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || ''
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,        // Auto-refresh expired tokens
    persistSession: true,           // Store session in localStorage
    detectSessionInUrl: true,       // Handle OAuth callbacks
    storageKey: 'vaazhkai-auth-token', // Custom storage key
    flowType: 'pkce'               // PKCE flow for security
  }
})
```

**Key Configuration Options:**
- `autoRefreshToken`: Automatically refreshes auth tokens before expiry
- `persistSession`: Persists user session across browser refreshes
- `detectSessionInUrl`: Detects OAuth redirects and extracts session
- `storageKey`: Custom key to avoid conflicts with other apps
- `flowType: 'pkce'`: Uses Proof Key for Code Exchange for enhanced security

### Session Management Helper

```typescript
export const clearCorruptedSession = async () => {
  try {
    localStorage.removeItem('vaazhkai-auth-token')
    localStorage.removeItem('supabase.auth.token')
    await supabase.auth.signOut({ scope: 'local' })
  } catch (error) {
    console.error('Error clearing session:', error)
  }
}
```

This helper function clears potentially corrupted sessions to prevent infinite loading states.

---

## Authentication Flow

### User Authentication Architecture

**File: [src/App.tsx](src/App.tsx)**

#### 1. Initial Session Check

```typescript
useEffect(() => {
  // Set timeout to prevent infinite loading
  const loadingTimeout = setTimeout(async () => {
    console.error('Session loading timeout - clearing corrupted session')
    setLoading(false)
    setUser(null)
    await clearCorruptedSession()
  }, 10000) // 10 second timeout

  const initializeAuth = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()

      if (error) {
        await clearCorruptedSession()
        setUser(null)
        setLoading(false)
        return
      }

      setUser(session?.user ?? null)
      
      // Check if OAuth user needs password setup
      if (session?.user) {
        const isOAuthUser = session.user.app_metadata?.provider === 'google'
        const hasEmailIdentity = session.user.identities?.some(
          identity => identity.provider === 'email'
        )
        
        if (isOAuthUser && !hasEmailIdentity) {
          setNeedsPasswordSetup(true)
        }
      }
      
      setLoading(false)
      clearTimeout(loadingTimeout)
    } catch (error) {
      setUser(null)
      setLoading(false)
      clearTimeout(loadingTimeout)
    }
  }

  initializeAuth()
}, [setUser])
```

**How it works:**
1. Sets a 10-second timeout to prevent infinite loading
2. Calls `supabase.auth.getSession()` to check for existing session
3. If session exists, sets user and checks if password setup is needed (for OAuth users)
4. If error occurs, clears session and resets state

#### 2. Auth State Listener

```typescript
const {
  data: { subscription },
} = supabase.auth.onAuthStateChange(async (_event, session) => {
  setUser(session?.user ?? null)

  // Check password setup need on auth change
  if (session?.user) {
    const isOAuthUser = session.user.app_metadata?.provider === 'google'
    const hasEmailIdentity = session.user.identities?.some(
      identity => identity.provider === 'email'
    )

    if (isOAuthUser && !hasEmailIdentity) {
      setNeedsPasswordSetup(true)
    } else {
      setNeedsPasswordSetup(false)
    }
  }
})
```

**How it works:**
- Listens for any authentication state changes (login, logout, token refresh)
- Updates user state automatically
- Checks if OAuth users need to set up a password

### Email/Password Authentication

**File: [src/components/Auth/AuthForm.tsx](src/components/Auth/AuthForm.tsx)**

#### Sign Up Flow

```typescript
const { data, error } = await supabase.auth.signUp({ 
  email: email.trim().toLowerCase(), 
  password, 
  options: { 
    data: { 
      name: name.trim() || `User ${Date.now().toString().slice(-6)}` 
    }, 
    emailRedirectTo: `${window.location.origin}/auth/callback` 
  } 
})

// Check if email confirmation is required
if (data.user && !data.session) {
  // Email confirmation required
  setSuccessMessage('Please check your email to verify your account')
  setIsLogin(true)
} else if (data.session) {
  // Auto-confirmed - user is logged in
  onSuccess()
}
```

**How sign-up works:**
1. User submits email, password, and name
2. Email is normalized (trimmed and lowercased)
3. User metadata (name) is stored
4. Redirect URL for email confirmation is set
5. If email confirmation is enabled, user must verify email
6. Otherwise, user is automatically logged in

#### Sign In Flow

```typescript
const { error } = await supabase.auth.signInWithPassword({ 
  email: email.trim().toLowerCase(), 
  password 
})

if (error) throw error
onSuccess()
```

**How sign-in works:**
1. User submits email and password
2. Supabase validates credentials
3. If valid, session is created and stored in localStorage
4. User is redirected to main app

### OAuth Authentication (Google)

```typescript
const handleGoogleAuth = async () => {
  const redirectUrl = `${window.location.origin}/auth/callback`
  
  const { error } = await supabase.auth.signInWithOAuth({ 
    provider: 'google', 
    options: { 
      redirectTo: redirectUrl,
      queryParams: {
        access_type: 'offline',  // Get refresh token
        prompt: 'consent'         // Force consent screen
      }
    } 
  })
  
  if (error) throw error
}
```

**How OAuth works:**
1. User clicks "Continue with Google"
2. App redirects to Google OAuth consent screen
3. User authorizes the app
4. Google redirects back to `/auth/callback`
5. AuthCallback component extracts session from URL
6. User is logged in and redirected to dashboard

**File: [src/components/Auth/AuthCallback.tsx](src/components/Auth/AuthCallback.tsx)**
```typescript
useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) {
      navigate('/')
    }
  })
}, [navigate])
```

---

## Database Schema

The application uses 9 main tables to store user data:

### 1. Goals Table

```sql
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  target_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' 
    CHECK (status IN ('active', 'paused', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose**: Store user's long-term objectives

### 2. Tasks Table

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES goals(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  task_date DATE NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
  recurrence_type TEXT CHECK (recurrence_type IN ('daily', 'weekly')),
  recurrence_frequency INTEGER,
  weekly_frequency INTEGER,
  weekly_completed_count INTEGER DEFAULT 0,
  week_start_date DATE,
  is_weekly_complete BOOLEAN DEFAULT FALSE,
  parent_task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose**: Store daily/weekly tasks linked to goals

### 3. Habits Table

```sql
CREATE TABLE habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'daily' 
    CHECK (frequency IN ('daily', 'weekly')),
  streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_completed DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose**: Track user habits with streak counting

### 4. Habit Completions Table

```sql
CREATE TABLE habit_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  completion_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(habit_id, completion_date)
);
```

**Purpose**: Historical record of habit completions

### 5. Expenses Table

```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  category TEXT NOT NULL,
  payment_mode TEXT NOT NULL 
    CHECK (payment_mode IN ('cash', 'upi', 'card')),
  expense_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose**: Track user expenses and spending

### 6. Fitness Goals Table

```sql
CREATE TABLE fitness_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_type TEXT NOT NULL 
    CHECK (goal_type IN ('weight_loss', 'weight_gain')),
  title TEXT NOT NULL,
  target_weight_kg DECIMAL(5, 2) NOT NULL,
  current_weight_kg DECIMAL(5, 2) NOT NULL,
  target_date DATE,
  status TEXT NOT NULL DEFAULT 'active' 
    CHECK (status IN ('active', 'paused', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose**: Store weight loss/gain goals

### 7. Body Measurements Table

```sql
CREATE TABLE body_measurements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  weight_kg DECIMAL(5, 2) NOT NULL,
  measurement_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose**: Track weight measurements over time

### 8. Movies Table

```sql
CREATE TABLE movies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('movie', 'series')),
  genre TEXT,
  rating DECIMAL(3, 2) CHECK (rating >= 0 AND rating <= 5),
  notes TEXT,
  watched_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose**: Log watched movies/series with ratings

### 9. Books Table

```sql
CREATE TABLE books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  author TEXT,
  genre TEXT,
  rating DECIMAL(3, 2) CHECK (rating >= 0 AND rating <= 5),
  notes TEXT,
  read_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose**: Log read books with ratings

---

## Data Operations

All data operations use the Zustand store ([src/store/useStore.ts](src/store/useStore.ts)) which interacts with Supabase.

### Fetching Data

```typescript
fetchGoals: async () => {
  const { user } = get()
  if (!user) return

  set({ loading: true })
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', user.id)  // Only fetch user's data
    .order('created_at', { ascending: false })

  if (!error && data) {
    set({ goals: data })
  }
  set({ loading: false })
}
```

**How it works:**
1. Checks if user is logged in
2. Queries Supabase with `.from('goals').select('*')`
3. Filters by `user_id` to get only current user's data
4. Orders results by creation date
5. Updates Zustand store with fetched data

### Creating Data

```typescript
addGoal: async (goalData) => {
  const { user } = get()
  if (!user) return

  const { data, error } = await supabase
    .from('goals')
    .insert({ 
      ...goalData, 
      user_id: user.id  // Automatically add user_id
    })
    .select()
    .single()

  if (!error && data) {
    set((state) => ({ 
      goals: [data, ...state.goals]  // Add to front of array
    }))
  }
}
```

**How it works:**
1. Takes goal data from form submission
2. Adds `user_id` from current logged-in user
3. Inserts into Supabase
4. Returns the newly created record with `.select().single()`
5. Updates local state by prepending new goal to array

### Updating Data

```typescript
updateGoal: async (id, updates) => {
  const { data, error } = await supabase
    .from('goals')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (!error && data) {
    set((state) => ({
      goals: state.goals.map((goal) => 
        goal.id === id ? data : goal
      )
    }))
  }
}
```

**How it works:**
1. Takes goal ID and update object
2. Updates record in Supabase
3. Returns updated record
4. Maps through local state and replaces updated goal

### Deleting Data

```typescript
deleteGoal: async (id) => {
  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', id)

  if (!error) {
    set((state) => ({
      goals: state.goals.filter((goal) => goal.id !== id)
    }))
  }
}
```

**How it works:**
1. Deletes record from Supabase by ID
2. Filters out deleted goal from local state

---

## Row Level Security (RLS)

RLS policies ensure users can only access their own data.

### Policy Structure

For each table, there are 4 policies:

```sql
-- Users can view their own data
CREATE POLICY "Users can view their own goals"
  ON goals FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own data
CREATE POLICY "Users can insert their own goals"
  ON goals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own data
CREATE POLICY "Users can update their own goals"
  ON goals FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own data
CREATE POLICY "Users can delete their own goals"
  ON goals FOR DELETE
  USING (auth.uid() = user_id);
```

### How RLS Works

1. **`auth.uid()`**: Built-in Supabase function that returns current logged-in user's ID
2. **`USING` clause**: Applied to SELECT, UPDATE, DELETE operations
3. **`WITH CHECK` clause**: Applied to INSERT operations
4. **Automatic filtering**: Supabase automatically adds `WHERE user_id = auth.uid()` to queries

**Example:**
```typescript
// In your code you write:
const { data } = await supabase.from('goals').select('*')

// Supabase automatically executes:
SELECT * FROM goals WHERE user_id = auth.uid()
```

---

## State Management

### Zustand Store Architecture

**File: [src/store/useStore.ts](src/store/useStore.ts)**

The app uses Zustand for global state management:

```typescript
interface AppState {
  // Auth state
  user: User | null
  
  // Data state
  goals: Goal[]
  tasks: Task[]
  habits: Habit[]
  expenses: Expense[]
  habitCompletions: HabitCompletion[]
  fitnessGoals: FitnessGoal[]
  bodyMeasurements: BodyMeasurement[]
  movies: Movie[]
  books: Book[]
  
  loading: boolean
  
  // Auth actions
  setUser: (user: User | null) => void
  signOut: () => Promise<void>
  
  // Fetch actions
  fetchGoals: () => Promise<void>
  fetchTasks: () => Promise<void>
  // ... etc
  
  // CRUD actions
  addGoal: (goal: Omit<Goal, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  updateGoal: (id: string, updates: Partial<Goal>) => Promise<void>
  deleteGoal: (id: string) => Promise<void>
  // ... etc
}
```

### Using the Store in Components

```typescript
// Import hook
import { useStore } from '../../store/useStore'

// In component
const { 
  goals, 
  fetchGoals, 
  addGoal, 
  updateGoal, 
  deleteGoal 
} = useStore()

// Fetch on mount
useEffect(() => {
  fetchGoals()
}, [fetchGoals])

// Create goal
const handleSubmit = async (e) => {
  e.preventDefault()
  await addGoal(formData)
  setShowForm(false)
}

// Update goal
const handleEdit = async (id, updates) => {
  await updateGoal(id, updates)
}

// Delete goal
const handleDelete = async (id) => {
  await deleteGoal(id)
}
```

---

## User Data Flow

### Complete Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        User Action                          │
│           (e.g., Create Goal, Add Expense, etc.)            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    React Component                          │
│              (e.g., GoalsList, ExpensesList)                │
│                                                             │
│  • User fills form                                          │
│  • Validates input                                          │
│  • Calls store action                                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    Zustand Store                            │
│                 (src/store/useStore.ts)                     │
│                                                             │
│  • Receives action call (e.g., addGoal)                     │
│  • Gets current user from state                             │
│  • Prepares data object with user_id                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  Supabase Client                            │
│                 (src/lib/supabase.ts)                       │
│                                                             │
│  • Creates query (e.g., .insert(), .update())               │
│  • Attaches auth token from localStorage                    │
│  • Sends HTTP request to Supabase API                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase API                             │
│                  (Remote Server)                            │
│                                                             │
│  • Validates auth token                                     │
│  • Extracts user_id from token (auth.uid())                 │
│  • Applies RLS policies                                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                PostgreSQL Database                          │
│                                                             │
│  • Checks RLS policy: user_id = auth.uid()                  │
│  • Executes SQL query                                       │
│  • Returns result                                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  Supabase API                               │
│                                                             │
│  • Formats response as JSON                                 │
│  • Returns { data, error } object                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  Supabase Client                            │
│                                                             │
│  • Receives response                                        │
│  • Parses JSON                                              │
│  • Returns to store action                                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   Zustand Store                             │
│                                                             │
│  • Receives data from Supabase                              │
│  • Updates state using set()                                │
│  • Notifies subscribed components                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  React Component                            │
│                                                             │
│  • Re-renders with updated data                             │
│  • Shows success message                                    │
│  • Updates UI (closes form, refreshes list, etc.)           │
└─────────────────────────────────────────────────────────────┘
```

### Example: Creating a New Expense

Let's trace a complete example:

**1. User Action**
```typescript
// User fills out expense form and clicks "Add Expense"
const formData = {
  title: 'Lunch at Restaurant',
  amount: 450,
  category: 'Food & Dining',
  payment_mode: 'upi',
  expense_date: '2024-01-15',
  notes: 'Team lunch'
}
```

**2. Component calls store action**
```typescript
// In ExpensesList.tsx
const { addExpense } = useStore()

const handleSubmit = async (e) => {
  e.preventDefault()
  await addExpense(formData)
  setShowForm(false)
}
```

**3. Store prepares and sends data**
```typescript
// In useStore.ts
addExpense: async (expenseData) => {
  const { user } = get()
  if (!user) return  // Guard: must be logged in

  const { data, error } = await supabase
    .from('expenses')
    .insert({ 
      ...expenseData,  // Form data
      user_id: user.id  // Auto-added from auth
    })
    .select()
    .single()

  if (!error && data) {
    set((state) => ({ 
      expenses: [data, ...state.expenses] 
    }))
  }
}
```

**4. Supabase processes request**
```
Request to Supabase:
POST /rest/v1/expenses
Headers: 
  Authorization: Bearer <jwt_token>
  apikey: <anon_key>
Body:
{
  "title": "Lunch at Restaurant",
  "amount": 450,
  "category": "Food & Dining",
  "payment_mode": "upi",
  "expense_date": "2024-01-15",
  "notes": "Team lunch",
  "user_id": "abc123..."
}
```

**5. Database validates and stores**
```sql
-- RLS Policy checks:
-- INSERT policy: WITH CHECK (auth.uid() = user_id)
-- auth.uid() = 'abc123...'
-- user_id from data = 'abc123...'
-- ✓ Policy passes

INSERT INTO expenses (
  id, user_id, title, amount, category, 
  payment_mode, expense_date, notes, created_at
) VALUES (
  gen_random_uuid(), 
  'abc123...',
  'Lunch at Restaurant',
  450,
  'Food & Dining',
  'upi',
  '2024-01-15',
  'Team lunch',
  NOW()
) RETURNING *;
```

**6. Response flows back**
```
Supabase Response:
{
  "data": {
    "id": "def456...",
    "user_id": "abc123...",
    "title": "Lunch at Restaurant",
    "amount": 450,
    "category": "Food & Dining",
    "payment_mode": "upi",
    "expense_date": "2024-01-15",
    "notes": "Team lunch",
    "created_at": "2024-01-15T12:34:56Z"
  },
  "error": null
}
```

**7. Store updates and component re-renders**
```typescript
// Store updates state
set((state) => ({ 
  expenses: [data, ...state.expenses]  // Adds to front
}))

// Component automatically re-renders
// because it subscribes to expenses state
```

**8. UI updates**
```
✓ Form closes
✓ New expense appears at top of list
✓ Success message shown
✓ Total expenses recalculated
```

---

## Security Best Practices

### 1. Row Level Security (RLS)

**Every table has RLS enabled:**
```sql
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
```

**Users can only access their own data:**
```sql
USING (auth.uid() = user_id)
```

### 2. Authenticated Requests

All requests include JWT token:
```typescript
// Automatically handled by Supabase client
const { data } = await supabase.from('goals').select()
// → Sends: Authorization: Bearer <jwt_token>
```

### 3. Data Validation

**Client-side validation:**
```typescript
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  setError('Please enter a valid email address')
  return false
}
```

**Database constraints:**
```sql
CHECK (status IN ('active', 'paused', 'completed'))
CHECK (payment_mode IN ('cash', 'upi', 'card'))
CHECK (rating >= 0 AND rating <= 5)
```

### 4. Secure Password Requirements

```typescript
// Minimum 8 characters
if (password.length < 8) return false

// Lowercase letter
if (!/[a-z]/.test(password)) return false

// Uppercase letter
if (!/[A-Z]/.test(password)) return false

// Number
if (!/[0-9]/.test(password)) return false

// Special character
if (!/[^a-zA-Z0-9]/.test(password)) return false

// No common passwords
const commonPasswords = ['password', '12345678', 'qwerty']
if (commonPasswords.some(c => password.toLowerCase().includes(c))) 
  return false
```

---

## Summary

### How Supabase Connection Works

1. **Configuration**: Environment variables store Supabase URL and anon key
2. **Client Creation**: Supabase client is created with auth configuration
3. **Authentication**: Users log in via email/password or OAuth (Google)
4. **Session Management**: JWT tokens are stored in localStorage and auto-refreshed
5. **Data Fetching**: Components call Zustand store actions
6. **Store → Supabase**: Store makes authenticated API calls to Supabase
7. **RLS Validation**: Supabase checks if user owns the data
8. **Database Operations**: PostgreSQL executes queries
9. **Response Handling**: Data flows back through Supabase → Store → Component
10. **UI Update**: React re-renders with new data

### How User Data is Connected

1. Every database table has a `user_id` column
2. `user_id` is a foreign key referencing `auth.users(id)`
3. On data creation, `user_id` is automatically set to current user's ID
4. RLS policies enforce `WHERE user_id = auth.uid()` on all queries
5. Users can ONLY see/modify their own data
6. ON DELETE CASCADE ensures user data is deleted when user account is deleted

### Key Files

- **[src/lib/supabase.ts](src/lib/supabase.ts)**: Supabase client configuration
- **[src/store/useStore.ts](src/store/useStore.ts)**: Global state management and data operations
- **[src/App.tsx](src/App.tsx)**: Authentication initialization and routing
- **[src/components/Auth/AuthForm.tsx](src/components/Auth/AuthForm.tsx)**: Login/signup forms
- **Database schema**: See `database-complete-reset.sql` for complete SQL setup

---

## Troubleshooting

### Session Not Persisting

**Issue**: User is logged out on page refresh

**Solution**:
```typescript
// Check if persistSession is enabled
export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,  // ← Must be true
    storageKey: 'vaazhkai-auth-token'
  }
})
```

### Data Not Appearing

**Issue**: Queries return empty results

**Checklist**:
1. ✓ Is RLS enabled? `ALTER TABLE tablename ENABLE ROW LEVEL SECURITY;`
2. ✓ Are policies created? Check SELECT policy exists
3. ✓ Is `user_id` being set? Check INSERT operations include `user_id`
4. ✓ Is user logged in? Check `supabase.auth.getUser()` returns user

### Infinite Loading

**Issue**: App stuck on loading screen

**Solution**:
```typescript
// Implement timeout
const loadingTimeout = setTimeout(async () => {
  setLoading(false)
  await clearCorruptedSession()
}, 10000)
```

---

**Last Updated**: 2024-01-15  
**Supabase JS Version**: ^2.x  
**React Version**: ^18.x
