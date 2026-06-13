import { useState, useCallback } from "react";
import {
  FolderPlus,
  Upload,
  FileText,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveProject } from "@/lib/db";
import { extractTextFromFile } from "@/lib/pdfParser";
import { parseScript } from "@/lib/scriptParser";
import { useToast } from "@/components/ui/use-toast";

interface ProjectCreationProps {
  onProjectCreated: (project: any) => void;
  onCancel?: () => void;
}

const STEPS = [
  "Project Details",
  "Import Script",
  "Review Scenes",
  "Create Project",
];

const ProjectCreation = ({
  onProjectCreated,
  onCancel,
}: ProjectCreationProps) => {
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [scriptContent, setScriptContent] = useState("");
  const [parsedScenes, setParsedScenes] = useState<any[]>([]);
  const [step, setStep] = useState(1);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  // ── File handling ────────────────────────────────────────────────────────
  const processFile = useCallback(async (file: File) => {
    setFileError(null);
    setIsParsingFile(true);

    try {
      console.log("[ProjectCreation] Processing file:", file.name, file.type, file.size);

      // Validate file
      if (!file) {
        throw new Error("No file selected");
      }

      if (file.size === 0) {
        throw new Error("File is empty");
      }

      if (file.size > 10 * 1024 * 1024) {
        throw new Error("File is too large (max 10MB)");
      }

      const text = await extractTextFromFile(file);

      if (!text || !text.trim()) {
        setFileError(
          "No readable text found in this file. Try pasting the script manually.",
        );
        setIsParsingFile(false);
        return;
      }

      console.log("[ProjectCreation] Extracted text length:", text.length);

      // Check if we got actual content or just error messages
      if (text.includes("[Error reading page") && text.length < 1000) {
        throw new Error(
          "Could not extract text from PDF. The PDF may be scanned images or incompatible with your browser. Try converting it to a .txt file first, or use the 'Skip & Paste Manually' option."
        );
      }

      setScriptContent(text);
      const scenes = parseScript(text, true);
      setParsedScenes(scenes);

      toast({
        title: "Script Loaded",
        description: `Successfully loaded ${scenes.length} scenes from ${file.name}`,
      });

      setStep(3);
    } catch (err: any) {
      console.error("[ProjectCreation] File parse error:", err);
      const errorMessage = err?.message || err?.toString() || "Unknown error";
      setFileError(
        `Could not read file: ${errorMessage}. Try pasting the script manually.`,
      );
      toast({
        title: "File Upload Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsParsingFile(false);
    }
  }, [toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handlePasteAndParse = () => {
    if (!scriptContent.trim()) return;
    const scenes = parseScript(scriptContent, true);
    setParsedScenes(scenes);
    setStep(3);
  };

  // ── Create project ───────────────────────────────────────────────────────
  const createProject = async () => {
    const scenes =
      parsedScenes.length > 0 ? parsedScenes : parseScript(scriptContent);
    const project = {
      // Don't set ID here - let saveProject generate a proper UUID
      name: projectName,
      description: projectDescription,
      script: scriptContent,
      scenes,
    };

    try {
      const projectId = await saveProject(project);
      // Add the generated ID to the project object
      const savedProject = { ...project, id: projectId };
      onProjectCreated(savedProject);
    } catch (error) {
      console.error("Failed to save project:", error);
      toast({
        title: "Save Error",
        description: "Could not save the project. Please try again.",
        variant: "destructive",
      });
    }
  };

  // ── Helpers ──────────────────────────────────────────────────────────────
  const scenesToShow =
    parsedScenes.length > 0 ? parsedScenes : parseScript(scriptContent);

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center animate-fade-in-up">
        <h1 className="text-2xl sm:text-3xl font-display font-semibold text-foreground tracking-tight">
          New Project
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm">
          Import your screenplay and start planning shots with ShotOkay
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-1 sm:gap-2 mb-6 overflow-x-auto py-2">
        {STEPS.map((label, idx) => {
          const num = idx + 1;
          const active = num === step;
          const done = num < step;
          return (
            <div
              key={num}
              className="flex items-center gap-1 sm:gap-2 flex-shrink-0"
            >
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    done
                      ? "bg-green-600 text-white"
                      : active
                        ? "gold-gradient text-background"
                        : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {done ? <CheckCircle2 className="w-4 h-4" /> : num}
                </div>
                <span className="hidden sm:block text-xs text-muted-foreground text-center max-w-[60px] leading-tight">
                  {label}
                </span>
              </div>
              {num < STEPS.length && (
                <ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              )}
            </div>
          );
        })}
      </div>

      {/* ── Step 1 – Project Details ─────────────────────────────────────── */}
      {step === 1 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FolderPlus className="w-5 h-5" />
              Project Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Project Name *
              </label>
              <Input
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. The Long Road Home"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Description
              </label>
              <Textarea
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Brief description of your project"
                rows={3}
              />
            </div>
            <div className="flex flex-col sm:flex-row justify-between gap-3 pt-2">
              {onCancel && (
                <Button
                  variant="outline"
                  onClick={onCancel}
                  className="sm:flex-1"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              )}
              <Button
                onClick={() => setStep(2)}
                disabled={!projectName.trim()}
                className={`gold-gradient text-background ${onCancel ? "sm:flex-1" : "w-full"}`}
              >
                Continue to Script Import
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Step 2 – Import Script ───────────────────────────────────────── */}
      {step === 2 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Upload className="w-5 h-5" />
              Import Script
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Drop zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-6 sm:p-10 text-center transition-colors ${
                isDragging
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <input
                type="file"
                accept=".txt,.pdf,.fountain,.fdx"
                onChange={handleFileChange}
                className="hidden"
                id="script-upload"
              />
              <label htmlFor="script-upload" className="cursor-pointer block">
                {isParsingFile ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                    <p className="text-base font-semibold">Reading file…</p>
                    <p className="text-sm text-muted-foreground">
                      Extracting text from your script
                    </p>
                  </div>
                ) : (
                  <>
                    <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-base font-semibold mb-1">
                      Upload Script File
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Drag & drop or click — supports <strong>.pdf</strong>,
                      .txt, .fountain, .fdx
                    </p>
                  </>
                )}
              </label>
            </div>

            {/* Error message */}
            {fileError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{fileError}</span>
              </div>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  or paste manually
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Script Content
              </label>
              <Textarea
                value={scriptContent}
                onChange={(e) => setScriptContent(e.target.value)}
                placeholder={`Paste your screenplay here…\n\nINT. COFFEE SHOP - DAY\n\nSarah sits alone at a corner table…`}
                rows={12}
                className="font-mono text-xs sm:text-sm"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="sm:flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handlePasteAndParse}
                disabled={!scriptContent.trim() || isParsingFile}
                className="sm:flex-1 gold-gradient text-background"
              >
                {isParsingFile ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Parsing…
                  </>
                ) : (
                  "Parse Script"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Step 3 – Review Scenes ───────────────────────────────────────── */}
      {step === 3 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="text-lg">Script Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
              <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-sm">
                Found{" "}
                <span className="font-bold text-primary">
                  {scenesToShow.length} scene
                  {scenesToShow.length !== 1 ? "s" : ""}
                </span>{" "}
                in your script.
              </p>
            </div>

            {scenesToShow.length === 0 && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-sm text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  No scene headings detected. Make sure your script uses
                  standard slug lines (e.g.{" "}
                  <code className="font-mono">INT. OFFICE - DAY</code>). You can
                  still create the project and add scenes manually.
                </span>
              </div>
            )}

            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {scenesToShow.map((scene, index) => (
                <div key={scene.id} className="bg-secondary/40 p-3 rounded-lg">
                  <div className="font-semibold text-sm flex items-start gap-2">
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-background text-xs flex-shrink-0 mt-0.5">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate">{scene.heading}</p>
                      {scene.location && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          📍 {scene.location} · 🕐 {scene.timeOfDay}
                        </p>
                      )}
                    </div>
                  </div>
                  {scene.description && (
                    <p className="text-xs text-muted-foreground mt-2 ml-8 line-clamp-2">
                      {scene.description}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setStep(2)}
                className="sm:flex-1"
              >
                Back
              </Button>
              <Button
                onClick={() => setStep(4)}
                className="sm:flex-1 gold-gradient text-background"
              >
                Continue to Final Review
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Step 4 – Project Summary ─────────────────────────────────────── */}
      {step === 4 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="text-lg">Project Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-secondary/30 p-4 rounded-lg">
                <h4 className="text-xs font-medium text-muted-foreground uppercase mb-1">
                  Project Name
                </h4>
                <p className="font-semibold">{projectName}</p>
              </div>
              <div className="bg-secondary/30 p-4 rounded-lg">
                <h4 className="text-xs font-medium text-muted-foreground uppercase mb-1">
                  Scenes Detected
                </h4>
                <p className="font-semibold text-primary">
                  {scenesToShow.length} scenes
                </p>
              </div>
              {projectDescription && (
                <div className="bg-secondary/30 p-4 rounded-lg sm:col-span-2">
                  <h4 className="text-xs font-medium text-muted-foreground uppercase mb-1">
                    Description
                  </h4>
                  <p className="text-sm">{projectDescription}</p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setStep(3)}
                className="sm:flex-1"
              >
                Back
              </Button>
              <Button
                onClick={createProject}
                className="sm:flex-1 gold-gradient text-background"
              >
                Create Project
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProjectCreation;
