export interface Scene {
  id: string;
  heading: string;
  location?: string;
  timeOfDay?: string;
  setupTime?: string;
  estimatedDuration?: string;
  scheduledTime?: string;
  expanded?: boolean;
  shots: Shot[];
  notes?: string;
  castMembers?: CastMember[];
}

export interface Shot {
  id: string;
  name: string;
  type: string;
  angle: string;
  movement?: string;
  duration?: string;
  notes?: string;
  equipment?: string;
  description?: string;
  composition?: string;
}

export interface CastMember {
  id: string;
  name: string;
  character: string;
  notes?: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  plannedAmount: number;
  description?: string;
}

export interface BudgetExpense {
  id: string;
  categoryId: string;
  amount: number;
  description: string;
  date: string;
  receipt?: string;
  vendor?: string;
  paymentMethod?: string;
  approved?: boolean;
  sceneId?: string; // Optional reference to a specific scene
  shotId?: string;  // Optional reference to a specific shot
}

export interface CallSheet {
  id: string;
  projectId: string;
  date: string;
  dayNumber: number;
  generalCallTime: string;
  shootingCallTime: string;
  estimatedWrap: string;
  location: string;
  weatherForecast?: string;
  nearestHospital?: string;
  productionContact?: string;
  notes?: string;
  scheduledScenes: ScheduledScene[];
  crewCalls: CrewCall[];
  castCalls: CastCall[];
  mealBreaks: MealBreak[];
  equipmentNotes?: string;
  transportNotes?: string;
  safetyNotes?: string;
  status: 'draft' | 'final' | 'distributed';
  created: string;
  updated?: string;
}

export interface ScheduledScene {
  id: string;
  sceneId: string;
  sceneNumber: string;
  description: string;
  location: string;
  setType: string; // interior/exterior
  timeOfDay: string; // day/night
  pages: number;
  estimatedTime: string;
  startTime: string;
  cast: string[]; // IDs of cast members in the scene
  specialRequirements?: string;
}

export interface CrewCall {
  id: string;
  department: string;
  position: string;
  name: string;
  callTime: string;
  contactNumber?: string;
  notes?: string;
}

export interface CastCall {
  id: string;
  castMemberId: string;
  characterName: string;
  actorName: string;
  callTime: string;
  pickupTime?: string;
  pickupLocation?: string;
  specialInstructions?: string;
  contactNumber?: string;
  sceneIds: string[]; // IDs of scenes the actor is in
  status?: 'confirmed' | 'pending' | 'unavailable';
  hairMakeupTime?: string;
  wardrobeTime?: string;
}

export interface MealBreak {
  id: string;
  mealType: string; // breakfast, lunch, dinner, snack
  startTime: string;
  duration: string;
  notes?: string;
} 