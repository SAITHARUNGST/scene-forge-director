import { useState, useEffect, lazy, Suspense, useCallback } from "react";
import Layout from "@/components/Layout";
import HomePage from "@/components/HomePage";
import ProjectCreation from "@/components/ProjectCreation";
import { saveProject, getProjectById } from "@/lib/db";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

// ── Lazy-load heavy tabs so they're only bundled when first visited ────────────
const SceneManager = lazy(() => import("@/components/SceneManager"));
const ShotDesigner = lazy(() => import("@/components/ShotDesigner"));
const CallSheets = lazy(() => import("@/components/CallSheets"));
const BudgetTracker = lazy(() => import("@/components/BudgetTracker"));
const Templates = lazy(() => import("@/components/Templates"));
const Settings = lazy(() => import("@/components/Settings"));

// ── Shared loading spinner shown while a lazy chunk loads ─────────────────────
const TabLoader = () => (
  <div className="flex items-center justify-center h-64 w-full">
    <Loader2 className="w-8 h-8 animate-spin text-primary" />
  </div>
);

const Index = () => {
  const [activeTab, setActiveTab] = useState("shots");
  const [currentProject, setCurrentProject] = useState<any>(null);
  const [showProjectCreation, setShowProjectCreation] = useState(false);
  const { toast } = useToast();

  const loadProject = useCallback(
    async (projectId: string) => {
      try {
        const project = await getProjectById(projectId);
        if (project) {
          setCurrentProject(project);
          localStorage.setItem("lastProjectId", project.id);
        }
      } catch (error) {
        console.error("Error loading project:", error);
        toast({
          title: "Error",
          description: "Failed to load the project. Please try again.",
          variant: "destructive",
        });
      }
    },
    [toast],
  );

  // Restore last open project on mount
  useEffect(() => {
    const lastProjectId = localStorage.getItem("lastProjectId");
    if (lastProjectId) loadProject(lastProjectId);
  }, [loadProject]);

  const handleCreateProject = () => setShowProjectCreation(true);

  const handleProjectCreated = (project: any) => {
    setCurrentProject(project);
    setShowProjectCreation(false);
    setActiveTab("shots");
    localStorage.setItem("lastProjectId", project.id);
  };

  const handleNewProject = () => {
    setCurrentProject(null);
    setShowProjectCreation(true);
  };

  const handleOpenProject = (project: any) => {
    setCurrentProject(project);
    localStorage.setItem("lastProjectId", project.id);
  };

  const handleReturnHome = () => {
    setCurrentProject(null);
    setShowProjectCreation(false);
  };

  const handleSaveProject = async () => {
    if (!currentProject) return;
    try {
      await saveProject(currentProject);
      toast({ title: "Saved", description: "Project saved successfully." });
    } catch {
      toast({
        title: "Error",
        description: "Failed to save the project.",
        variant: "destructive",
      });
    }
  };

  const handleSceneUpdate = async (scenes: any[]) => {
    if (!currentProject) return;
    const updated = {
      ...currentProject,
      scenes,
      updatedAt: new Date().toISOString(),
    };
    setCurrentProject(updated);
    // Auto-save silently (true = silent mode, no toast)
    saveProject(updated, true).catch((e) => console.error("Auto-save error:", e));
  };

  const scenes = currentProject?.scenes ?? [];

  const renderContent = () => {
    if (!currentProject && !showProjectCreation) {
      return (
        <HomePage
          onCreateProject={handleCreateProject}
          onOpenProject={handleOpenProject}
        />
      );
    }

    if (showProjectCreation) {
      return (
        <ProjectCreation
          onProjectCreated={handleProjectCreated}
          onCancel={handleReturnHome}
        />
      );
    }

    return (
      <Suspense fallback={<TabLoader />}>
        {activeTab === "shots" && (
          <SceneManager scenes={scenes} onScenesUpdate={handleSceneUpdate} />
        )}
        {activeTab === "shotdesigner" && (
          <ShotDesigner scenes={scenes} onScenesUpdate={handleSceneUpdate} />
        )}
        {activeTab === "callsheets" && (
          <CallSheets
            projectId={currentProject.id}
            projectName={currentProject.name}
            scenes={scenes}
            onScenesUpdate={handleSceneUpdate}
          />
        )}
        {activeTab === "budget" && (
          <BudgetTracker
            projectId={currentProject.id}
            projectName={currentProject.name}
          />
        )}
        {activeTab === "templates" && <Templates />}
        {activeTab === "settings" && <Settings />}
      </Suspense>
    );
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      projectName={currentProject?.name}
      onNewProject={handleNewProject}
      onSaveProject={handleSaveProject}
      onReturnHome={handleReturnHome}
    >
      {renderContent()}
    </Layout>
  );
};

export default Index;
