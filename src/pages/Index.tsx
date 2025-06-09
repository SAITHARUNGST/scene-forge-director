
import { useState } from 'react';
import Layout from '@/components/Layout';
import HomePage from '@/components/HomePage';
import ProjectCreation from '@/components/ProjectCreation';
import SceneManager from '@/components/SceneManager';
import Storyboard from '@/components/Storyboard';
import Templates from '@/components/Templates';
import Settings from '@/components/Settings';

const Index = () => {
  const [activeTab, setActiveTab] = useState('shots');
  const [currentProject, setCurrentProject] = useState<any>(null);
  const [showProjectCreation, setShowProjectCreation] = useState(false);

  const handleCreateProject = () => {
    setShowProjectCreation(true);
  };

  const handleProjectCreated = (project: any) => {
    setCurrentProject(project);
    setShowProjectCreation(false);
  };

  const handleNewProject = () => {
    setCurrentProject(null);
    setShowProjectCreation(false);
  };

  const renderContent = () => {
    // Show project creation if user clicked create project
    if (showProjectCreation) {
      return <ProjectCreation onProjectCreated={handleProjectCreated} />;
    }

    // If no project is created, show home page
    if (!currentProject) {
      return <HomePage onCreateProject={handleCreateProject} />;
    }

    // If project exists, show the appropriate content
    switch (activeTab) {
      case 'shots':
        return (
          <SceneManager 
            scenes={currentProject.scenes || []} 
            onScenesUpdate={(scenes) => 
              setCurrentProject({...currentProject, scenes})
            }
          />
        );
      case 'storyboard':
        return <Storyboard />;
      case 'templates':
        return <Templates />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <SceneManager 
            scenes={currentProject.scenes || []} 
            onScenesUpdate={(scenes) => 
              setCurrentProject({...currentProject, scenes})
            }
          />
        );
    }
  };

  // Don't show layout on home page or project creation
  if (!currentProject) {
    return renderContent();
  }

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
      projectName={currentProject?.name}
      onNewProject={handleNewProject}
    >
      {renderContent()}
    </Layout>
  );
};

export default Index;
