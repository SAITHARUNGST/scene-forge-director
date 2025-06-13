import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import HomePage from '@/components/HomePage';
import ProjectCreation from '@/components/ProjectCreation';
import SceneManager from '@/components/SceneManager';
import ShotDesigner from '@/components/ShotDesigner';
import Templates from '@/components/Templates';
import Settings from '@/components/Settings';
import BudgetTracker from '@/components/BudgetTracker';
import CallSheets from '@/components/CallSheets';
import { saveProject, getProjectById } from '@/lib/db';
import { useToast } from '@/components/ui/use-toast';

const Index = () => {
  const [activeTab, setActiveTab] = useState('shots');
  const [currentProject, setCurrentProject] = useState<any>(null);
  const [showProjectCreation, setShowProjectCreation] = useState(false);
  const { toast } = useToast();

  // Check for a saved project on component mount
  useEffect(() => {
    const lastProjectId = localStorage.getItem('lastProjectId');
    if (lastProjectId) {
      loadProject(lastProjectId);
    }
  }, []);

  const loadProject = async (projectId: string) => {
    try {
      const project = await getProjectById(projectId);
      if (project) {
        setCurrentProject(project);
        // Store the project ID in localStorage
        localStorage.setItem('lastProjectId', project.id);
      }
    } catch (error) {
      console.error("Error loading project:", error);
      toast({
        title: "Error",
        description: "Failed to load the project. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCreateProject = () => {
    setShowProjectCreation(true);
  };

  const handleProjectCreated = (project: any) => {
    setCurrentProject(project);
    setShowProjectCreation(false);
    setActiveTab('shots');
    // Store the project ID in localStorage
    localStorage.setItem('lastProjectId', project.id);
  };

  const handleNewProject = () => {
    setCurrentProject(null);
    setShowProjectCreation(true);
  };

  const handleOpenProject = (project: any) => {
    setCurrentProject(project);
    // Store the project ID in localStorage
    localStorage.setItem('lastProjectId', project.id);
  };

  const handleReturnHome = () => {
    // Confirm with the user if there are unsaved changes
    if (currentProject) {
      // For now, just return to home without checking for unsaved changes
      // In a real app, you might want to prompt for saving changes
    setCurrentProject(null);
    setShowProjectCreation(false);
    }
  };

  const handleSaveProject = async () => {
    if (!currentProject) return;
    
    try {
      await saveProject(currentProject);
      toast({
        title: "Success",
        description: "Project saved successfully.",
      });
    } catch (error) {
      console.error("Error saving project:", error);
      toast({
        title: "Error",
        description: "Failed to save the project. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSceneUpdate = async (scenes: any[]) => {
    if (!currentProject) return;
    
    const updatedProject = { 
      ...currentProject, 
      scenes,
      updatedAt: new Date().toISOString()
    };
    
    setCurrentProject(updatedProject);
    
    // Auto-save the project after scene updates
    try {
      await saveProject(updatedProject);
      console.log("Project auto-saved after scene update");
    } catch (error) {
      console.error("Error auto-saving project:", error);
    }
  };

  const renderContent = () => {
    if (!currentProject && !showProjectCreation) {
      return <HomePage 
        onCreateProject={handleCreateProject} 
        onOpenProject={handleOpenProject}
      />;
    }

    if (showProjectCreation) {
      return <ProjectCreation 
        onProjectCreated={handleProjectCreated} 
        onCancel={handleReturnHome}
      />;
    }

    switch (activeTab) {
      case 'shots':
        return <SceneManager 
          scenes={currentProject.scenes} 
          onScenesUpdate={handleSceneUpdate} 
        />;
      case 'shotdesigner':
        return <ShotDesigner 
          scenes={currentProject.scenes} 
          onScenesUpdate={handleSceneUpdate} 
        />;
      case 'callsheets':
        return <CallSheets 
          projectId={currentProject.id}
          projectName={currentProject.name}
          scenes={currentProject.scenes || []}
          onScenesUpdate={handleSceneUpdate}
        />;
      case 'budget':
        return <BudgetTracker 
          projectId={currentProject.id}
          projectName={currentProject.name}
        />;
      case 'templates':
        return <Templates />;
      case 'settings':
        return <Settings />;
      default:
        return <SceneManager 
          scenes={currentProject.scenes} 
          onScenesUpdate={handleSceneUpdate} 
        />;
    }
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
