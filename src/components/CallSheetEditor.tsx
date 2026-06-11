import { useState } from "react";
import {
  CallSheet,
  ScheduledScene,
  CrewCall,
  CastCall,
  MealBreak,
} from "@/types/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CallSheetEditorProps {
  callSheet: CallSheet;
  scenes: any[];
  onSave: (callSheet: CallSheet) => void;
  onCancel: () => void;
}

// ── small helpers ─────────────────────────────────────────────────────────────
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const DEPARTMENTS = [
  "Camera",
  "Lighting",
  "Grip",
  "Sound",
  "Art / Set Design",
  "Makeup & Hair",
  "Wardrobe",
  "Production",
  "Locations",
  "Transport",
  "Other",
];

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Craft Services / Snack"];

const CallSheetEditor = ({
  callSheet,
  scenes,
  onSave,
  onCancel,
}: CallSheetEditorProps) => {
  const [sheet, setSheet] = useState<CallSheet>({ ...callSheet });
  const [activeTab, setActiveTab] = useState("general");

  const update = <K extends keyof CallSheet>(field: K, value: CallSheet[K]) =>
    setSheet((prev) => ({ ...prev, [field]: value }));

  // ── Cast Calls ──────────────────────────────────────────────────────────────
  const addCastCall = () => {
    const newCall: CastCall = {
      id: uid(),
      castMemberId: "",
      characterName: "",
      actorName: "",
      callTime: "07:00",
      sceneIds: [],
      status: "pending",
    };
    update("castCalls", [...(sheet.castCalls ?? []), newCall]);
  };

  const updateCastCall = (id: string, patch: Partial<CastCall>) =>
    update(
      "castCalls",
      (sheet.castCalls ?? []).map((c) =>
        c.id === id ? { ...c, ...patch } : c,
      ),
    );

  const removeCastCall = (id: string) =>
    update(
      "castCalls",
      (sheet.castCalls ?? []).filter((c) => c.id !== id),
    );

  // ── Crew Calls ──────────────────────────────────────────────────────────────
  const addCrewCall = () => {
    const newCall: CrewCall = {
      id: uid(),
      department: "Camera",
      position: "",
      name: "",
      callTime: "07:00",
    };
    update("crewCalls", [...(sheet.crewCalls ?? []), newCall]);
  };

  const updateCrewCall = (id: string, patch: Partial<CrewCall>) =>
    update(
      "crewCalls",
      (sheet.crewCalls ?? []).map((c) =>
        c.id === id ? { ...c, ...patch } : c,
      ),
    );

  const removeCrewCall = (id: string) =>
    update(
      "crewCalls",
      (sheet.crewCalls ?? []).filter((c) => c.id !== id),
    );

  // ── Meal Breaks ─────────────────────────────────────────────────────────────
  const addMealBreak = () => {
    const newBreak: MealBreak = {
      id: uid(),
      mealType: "Lunch",
      startTime: "13:00",
      duration: "30",
    };
    update("mealBreaks", [...(sheet.mealBreaks ?? []), newBreak]);
  };

  const updateMealBreak = (id: string, patch: Partial<MealBreak>) =>
    update(
      "mealBreaks",
      (sheet.mealBreaks ?? []).map((b) =>
        b.id === id ? { ...b, ...patch } : b,
      ),
    );

  const removeMealBreak = (id: string) =>
    update(
      "mealBreaks",
      (sheet.mealBreaks ?? []).filter((b) => b.id !== id),
    );

  // ── Scheduled Scenes ────────────────────────────────────────────────────────
  const addScheduledScene = (scene: any) => {
    if ((sheet.scheduledScenes ?? []).some((s) => s.sceneId === scene.id))
      return;
    const newSS: ScheduledScene = {
      id: uid(),
      sceneId: scene.id,
      sceneNumber: String((sheet.scheduledScenes?.length ?? 0) + 1),
      description: scene.heading,
      location: scene.location ?? "",
      setType: scene.heading?.toUpperCase().includes("INT")
        ? "interior"
        : "exterior",
      timeOfDay: scene.timeOfDay ?? "DAY",
      pages: 1,
      estimatedTime: scene.estimatedDuration ?? "30 min",
      startTime: sheet.shootingCallTime ?? "08:00",
      cast: [],
    };
    update("scheduledScenes", [...(sheet.scheduledScenes ?? []), newSS]);
  };

  const removeScheduledScene = (id: string) =>
    update(
      "scheduledScenes",
      (sheet.scheduledScenes ?? []).filter((s) => s.id !== id),
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(sheet);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {/* Scrollable tab list on mobile */}
        <div className="overflow-x-auto">
          <TabsList className="mb-4 w-max min-w-full">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="scenes">
              Scenes
              {(sheet.scheduledScenes?.length ?? 0) > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-xs px-1.5">
                  {sheet.scheduledScenes!.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="cast">
              Cast
              {(sheet.castCalls?.length ?? 0) > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-xs px-1.5">
                  {sheet.castCalls!.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="crew">
              Crew
              {(sheet.crewCalls?.length ?? 0) > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-xs px-1.5">
                  {sheet.crewCalls!.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="meals">Meals</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>
        </div>

        {/* ── GENERAL ──────────────────────────────────────────────────────── */}
        <TabsContent value="general" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Shooting Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="date"
                  type="date"
                  className="pl-10"
                  value={sheet.date}
                  onChange={(e) => update("date", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dayNumber">Shooting Day #</Label>
              <Input
                id="dayNumber"
                type="number"
                min={1}
                value={sheet.dayNumber}
                onChange={(e) => update("dayNumber", parseInt(e.target.value))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="generalCallTime">General Call Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="generalCallTime"
                  type="time"
                  className="pl-10"
                  value={sheet.generalCallTime}
                  onChange={(e) => update("generalCallTime", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shootingCallTime">Shooting Call Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="shootingCallTime"
                  type="time"
                  className="pl-10"
                  value={sheet.shootingCallTime}
                  onChange={(e) => update("shootingCallTime", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimatedWrap">Estimated Wrap</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="estimatedWrap"
                  type="time"
                  className="pl-10"
                  value={sheet.estimatedWrap}
                  onChange={(e) => update("estimatedWrap", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={sheet.status}
                onValueChange={(v) =>
                  update("status", v as CallSheet["status"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="final">Final</SelectItem>
                  <SelectItem value="distributed">Distributed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="location">Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="location"
                  className="pl-10"
                  placeholder="Shooting location"
                  value={sheet.location}
                  onChange={(e) => update("location", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Weather Forecast</Label>
              <Input
                placeholder="e.g. Sunny, 28°C"
                value={sheet.weatherForecast ?? ""}
                onChange={(e) => update("weatherForecast", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Production Contact</Label>
              <Input
                placeholder="Name + phone"
                value={sheet.productionContact ?? ""}
                onChange={(e) => update("productionContact", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Nearest Hospital</Label>
              <Input
                placeholder="Hospital name and address"
                value={sheet.nearestHospital ?? ""}
                onChange={(e) => update("nearestHospital", e.target.value)}
              />
            </div>
          </div>
        </TabsContent>

        {/* ── SCHEDULED SCENES ─────────────────────────────────────────────── */}
        <TabsContent value="scenes" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Scheduled Scenes
            </h3>
          </div>

          {/* Scene picker */}
          {scenes.length > 0 && (
            <div className="bg-secondary/20 rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-2 font-medium">
                Add from project scenes:
              </p>
              <div className="flex flex-wrap gap-2">
                {scenes.map((scene, i) => {
                  const already = (sheet.scheduledScenes ?? []).some(
                    (s) => s.sceneId === scene.id,
                  );
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      disabled={already}
                      onClick={() => addScheduledScene(scene)}
                      className={`text-xs px-2 py-1 rounded border transition-colors ${
                        already
                          ? "bg-primary/10 border-primary/30 text-primary cursor-default"
                          : "border-border hover:border-primary hover:bg-primary/5"
                      }`}
                    >
                      {already ? "✓ " : "+ "}Scene {i + 1}:{" "}
                      {scene.heading.substring(0, 30)}
                      {scene.heading.length > 30 ? "…" : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(sheet.scheduledScenes ?? []).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm border border-dashed border-border rounded-lg">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No scenes scheduled yet. Add from your project scenes above.
            </div>
          ) : (
            <div className="space-y-3">
              {(sheet.scheduledScenes ?? []).map((ss) => (
                <div
                  key={ss.id}
                  className="bg-secondary/20 p-3 rounded-lg border border-border"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{ss.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {ss.location} · {ss.timeOfDay}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:bg-destructive/10 flex-shrink-0"
                      onClick={() => removeScheduledScene(ss.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Start Time</Label>
                      <Input
                        type="time"
                        className="h-8 text-sm"
                        value={ss.startTime}
                        onChange={(e) =>
                          update(
                            "scheduledScenes",
                            (sheet.scheduledScenes ?? []).map((s) =>
                              s.id === ss.id
                                ? { ...s, startTime: e.target.value }
                                : s,
                            ),
                          )
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Est. Duration</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="e.g. 45 min"
                        value={ss.estimatedTime}
                        onChange={(e) =>
                          update(
                            "scheduledScenes",
                            (sheet.scheduledScenes ?? []).map((s) =>
                              s.id === ss.id
                                ? { ...s, estimatedTime: e.target.value }
                                : s,
                            ),
                          )
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Pages</Label>
                      <Input
                        type="number"
                        min={0}
                        step={0.125}
                        className="h-8 text-sm"
                        value={ss.pages}
                        onChange={(e) =>
                          update(
                            "scheduledScenes",
                            (sheet.scheduledScenes ?? []).map((s) =>
                              s.id === ss.id
                                ? {
                                    ...s,
                                    pages: parseFloat(e.target.value) || 0,
                                  }
                                : s,
                            ),
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── CAST CALLS ───────────────────────────────────────────────────── */}
        <TabsContent value="cast" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              Cast Call Times
            </h3>
            <Button
              type="button"
              size="sm"
              onClick={addCastCall}
              variant="outline"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Cast
            </Button>
          </div>

          {(sheet.castCalls ?? []).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm border border-dashed border-border rounded-lg">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No cast members added. Click "Add Cast" to begin.
            </div>
          ) : (
            <div className="space-y-3">
              {(sheet.castCalls ?? []).map((call) => (
                <div
                  key={call.id}
                  className="bg-secondary/20 p-3 rounded-lg border border-border"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Actor Name</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="Actor name"
                        value={call.actorName}
                        onChange={(e) =>
                          updateCastCall(call.id, { actorName: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Character</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="Character name"
                        value={call.characterName}
                        onChange={(e) =>
                          updateCastCall(call.id, {
                            characterName: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Call Time</Label>
                      <Input
                        type="time"
                        className="h-8 text-sm"
                        value={call.callTime}
                        onChange={(e) =>
                          updateCastCall(call.id, { callTime: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Makeup Time</Label>
                      <Input
                        type="time"
                        className="h-8 text-sm"
                        value={call.hairMakeupTime ?? ""}
                        onChange={(e) =>
                          updateCastCall(call.id, {
                            hairMakeupTime: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Wardrobe Time</Label>
                      <Input
                        type="time"
                        className="h-8 text-sm"
                        value={call.wardrobeTime ?? ""}
                        onChange={(e) =>
                          updateCastCall(call.id, {
                            wardrobeTime: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Status</Label>
                      <Select
                        value={call.status ?? "pending"}
                        onValueChange={(v) =>
                          updateCastCall(call.id, {
                            status: v as CastCall["status"],
                          })
                        }
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="unavailable">
                            Unavailable
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Contact Number</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="+91 …"
                        value={call.contactNumber ?? ""}
                        onChange={(e) =>
                          updateCastCall(call.id, {
                            contactNumber: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Pickup Location</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="Pickup address"
                        value={call.pickupLocation ?? ""}
                        onChange={(e) =>
                          updateCastCall(call.id, {
                            pickupLocation: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <Label className="text-xs">Special Instructions</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="Any notes for this cast member"
                        value={call.specialInstructions ?? ""}
                        onChange={(e) =>
                          updateCastCall(call.id, {
                            specialInstructions: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="flex justify-end mt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10 h-7 text-xs"
                      onClick={() => removeCastCall(call.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── CREW CALLS ───────────────────────────────────────────────────── */}
        <TabsContent value="crew" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              Crew Call Times
            </h3>
            <Button
              type="button"
              size="sm"
              onClick={addCrewCall}
              variant="outline"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Crew
            </Button>
          </div>

          {(sheet.crewCalls ?? []).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm border border-dashed border-border rounded-lg">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No crew members added. Click "Add Crew" to begin.
            </div>
          ) : (
            <div className="space-y-3">
              {(sheet.crewCalls ?? []).map((call) => (
                <div
                  key={call.id}
                  className="bg-secondary/20 p-3 rounded-lg border border-border"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Department</Label>
                      <Select
                        value={call.department}
                        onValueChange={(v) =>
                          updateCrewCall(call.id, { department: v })
                        }
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DEPARTMENTS.map((d) => (
                            <SelectItem key={d} value={d}>
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Position / Role</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="e.g. Director of Photography"
                        value={call.position}
                        onChange={(e) =>
                          updateCrewCall(call.id, { position: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Name</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="Full name"
                        value={call.name}
                        onChange={(e) =>
                          updateCrewCall(call.id, { name: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Call Time</Label>
                      <Input
                        type="time"
                        className="h-8 text-sm"
                        value={call.callTime}
                        onChange={(e) =>
                          updateCrewCall(call.id, { callTime: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Contact Number</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="+91 …"
                        value={call.contactNumber ?? ""}
                        onChange={(e) =>
                          updateCrewCall(call.id, {
                            contactNumber: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1 col-span-2">
                      <Label className="text-xs">Notes</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="Any notes"
                        value={call.notes ?? ""}
                        onChange={(e) =>
                          updateCrewCall(call.id, { notes: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="flex justify-end mt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10 h-7 text-xs"
                      onClick={() => removeCrewCall(call.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── MEAL BREAKS ──────────────────────────────────────────────────── */}
        <TabsContent value="meals" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Meal Breaks
            </h3>
            <Button
              type="button"
              size="sm"
              onClick={addMealBreak}
              variant="outline"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Break
            </Button>
          </div>

          {(sheet.mealBreaks ?? []).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm border border-dashed border-border rounded-lg">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No meal breaks scheduled yet.
            </div>
          ) : (
            <div className="space-y-3">
              {(sheet.mealBreaks ?? []).map((b) => (
                <div
                  key={b.id}
                  className="bg-secondary/20 p-3 rounded-lg border border-border"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Type</Label>
                      <Select
                        value={b.mealType}
                        onValueChange={(v) =>
                          updateMealBreak(b.id, { mealType: v })
                        }
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MEAL_TYPES.map((m) => (
                            <SelectItem key={m} value={m}>
                              {m}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Start Time</Label>
                      <Input
                        type="time"
                        className="h-8 text-sm"
                        value={b.startTime}
                        onChange={(e) =>
                          updateMealBreak(b.id, { startTime: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Duration (min)</Label>
                      <Input
                        type="number"
                        min={15}
                        step={5}
                        className="h-8 text-sm"
                        value={b.duration}
                        onChange={(e) =>
                          updateMealBreak(b.id, { duration: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Notes</Label>
                      <Input
                        className="h-8 text-sm"
                        placeholder="Caterer, location…"
                        value={b.notes ?? ""}
                        onChange={(e) =>
                          updateMealBreak(b.id, { notes: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="flex justify-end mt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10 h-7 text-xs"
                      onClick={() => removeMealBreak(b.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── NOTES ────────────────────────────────────────────────────────── */}
        <TabsContent value="notes" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2 sm:col-span-2">
              <Label>General Notes</Label>
              <Textarea
                placeholder="General notes for the day…"
                className="min-h-[80px]"
                value={sheet.notes ?? ""}
                onChange={(e) => update("notes", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Equipment Notes</Label>
              <Textarea
                placeholder="Equipment requirements…"
                className="min-h-[80px]"
                value={sheet.equipmentNotes ?? ""}
                onChange={(e) => update("equipmentNotes", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Transport Notes</Label>
              <Textarea
                placeholder="Transportation details…"
                className="min-h-[80px]"
                value={sheet.transportNotes ?? ""}
                onChange={(e) => update("transportNotes", e.target.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Safety Notes</Label>
              <Textarea
                placeholder="Safety information, emergency procedures…"
                className="min-h-[80px]"
                value={sheet.safetyNotes ?? ""}
                onChange={(e) => update("safetyNotes", e.target.value)}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Footer actions */}
      <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="sm:w-28"
        >
          Cancel
        </Button>
        <Button type="submit" className="gold-gradient text-background sm:w-36">
          Save Call Sheet
        </Button>
      </div>
    </form>
  );
};

export default CallSheetEditor;
