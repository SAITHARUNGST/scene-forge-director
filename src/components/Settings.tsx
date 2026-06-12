import { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  User,
  Palette,
  Download,
  Bell,
  CheckCircle2,
  Cloud,
  CloudOff,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { isSupabaseEnabled } from "@/lib/supabase";

// ── persisted settings key ────────────────────────────────────────────────────
const SETTINGS_KEY = "sceneforge:settings";

interface AppSettings {
  directorName: string;
  productionCompany: string;
  email: string;
  cinemaMode: boolean;
  gridLines: boolean;
  autoSave: boolean;
  defaultExportFormat: string;
  aspectRatio: string;
  includeNotes: boolean;
  notifyTemplates: boolean;
  notifyCollaboration: boolean;
  notifyExport: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  directorName: "",
  productionCompany: "",
  email: "",
  cinemaMode: true,
  gridLines: true,
  autoSave: true,
  defaultExportFormat: "PDF Storyboard",
  aspectRatio: "16:9 (Widescreen)",
  includeNotes: true,
  notifyTemplates: true,
  notifyCollaboration: false,
  notifyExport: true,
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // Failed to parse settings, return defaults
  }
  return DEFAULT_SETTINGS;
}

function saveSettings(s: AppSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

const Settings = () => {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();
  const cloudEnabled = isSupabaseEnabled();

  const set = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const handleSave = () => {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    toast({
      title: "Settings Saved",
      description: "Your preferences have been saved locally.",
    });
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
    toast({ title: "Reset", description: "Settings restored to defaults." });
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-5xl mx-auto">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold text-foreground tracking-tight">
          Settings
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Customise your ShotReady workspace
        </p>
      </div>

      {/* Cloud status banner */}
      <div
        className={`flex items-center gap-3 p-3.5 rounded-lg border text-sm ${
          cloudEnabled
            ? "bg-emerald-500/8 border-emerald-500/20 text-emerald-400"
            : "bg-amber-500/8 border-amber-500/20 text-amber-400"
        }`}
      >
        {cloudEnabled ? (
          <>
            <Cloud className="w-4 h-4 flex-shrink-0" /> Supabase cloud sync is{" "}
            <strong>enabled</strong>. Projects, budgets and call sheets sync
            automatically.
          </>
        ) : (
          <>
            <CloudOff className="w-4 h-4 flex-shrink-0" /> Cloud sync is{" "}
            <strong>disabled</strong>. Add{" "}
            <code className="font-mono text-xs bg-black/15 px-1.5 py-0.5 rounded">
              VITE_SUPABASE_URL
            </code>{" "}
            and{" "}
            <code className="font-mono text-xs bg-black/15 px-1.5 py-0.5 rounded">
              VITE_SUPABASE_ANON_KEY
            </code>{" "}
            to your{" "}
            <code className="font-mono text-xs bg-black/15 px-1.5 py-0.5 rounded">
              .env
            </code>{" "}
            to enable it.
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Profile */}
        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Director Name</label>
              <Input
                placeholder="Your name"
                value={settings.directorName}
                onChange={(e) => set("directorName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Production Company</label>
              <Input
                placeholder="Company name"
                value={settings.productionCompany}
                onChange={(e) => set("productionCompany", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                type="email"
                placeholder="director@example.com"
                value={settings.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Palette className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">Cinema Mode</div>
                <div className="text-xs text-muted-foreground">
                  Enhanced dark theme
                </div>
              </div>
              <Switch
                checked={settings.cinemaMode}
                onCheckedChange={(v) => set("cinemaMode", v)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">Grid Lines</div>
                <div className="text-xs text-muted-foreground">
                  Show composition guides in Shot Designer
                </div>
              </div>
              <Switch
                checked={settings.gridLines}
                onCheckedChange={(v) => set("gridLines", v)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">Auto-save</div>
                <div className="text-xs text-muted-foreground">
                  Save work automatically on every change
                </div>
              </div>
              <Switch
                checked={settings.autoSave}
                onCheckedChange={(v) => set("autoSave", v)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Export Preferences */}
        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Download className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Export Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Default Format</label>
              <select
                className="w-full p-2 bg-input border border-border rounded-md text-sm"
                value={settings.defaultExportFormat}
                onChange={(e) => set("defaultExportFormat", e.target.value)}
              >
                <option>PDF Storyboard</option>
                <option>Shot List (Excel)</option>
                <option>Final Draft Script</option>
                <option>Avid Media Composer</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Frame Aspect Ratio</label>
              <select
                className="w-full p-2 bg-input border border-border rounded-md text-sm"
                value={settings.aspectRatio}
                onChange={(e) => set("aspectRatio", e.target.value)}
              >
                <option>16:9 (Widescreen)</option>
                <option>4:3 (Standard)</option>
                <option>2.35:1 (Cinemascope)</option>
                <option>1.85:1 (Cinema)</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">
                  Include Director's Notes
                </div>
                <div className="text-xs text-muted-foreground">
                  Append notes to exported PDFs
                </div>
              </div>
              <Switch
                checked={settings.includeNotes}
                onCheckedChange={(v) => set("includeNotes", v)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">Template Updates</div>
                <div className="text-xs text-muted-foreground">
                  New shot template alerts
                </div>
              </div>
              <Switch
                checked={settings.notifyTemplates}
                onCheckedChange={(v) => set("notifyTemplates", v)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">Collaboration</div>
                <div className="text-xs text-muted-foreground">
                  Team sharing notifications
                </div>
              </div>
              <Switch
                checked={settings.notifyCollaboration}
                onCheckedChange={(v) => set("notifyCollaboration", v)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">Export Complete</div>
                <div className="text-xs text-muted-foreground">
                  Alert when PDF export finishes
                </div>
              </div>
              <Switch
                checked={settings.notifyExport}
                onCheckedChange={(v) => set("notifyExport", v)}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card className="animate-fade-in-up bg-card/50 backdrop-blur-sm">
        <CardContent className="pt-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              className="flex-1 hover:bg-destructive/10 text-destructive border-destructive/40"
              onClick={handleReset}
            >
              Reset to Defaults
            </Button>
            <Button
              className="flex-1 gold-gradient text-background"
              onClick={handleSave}
            >
              {saved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Saved!
                </>
              ) : (
                "Save Settings"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;
