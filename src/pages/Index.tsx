
import { useState } from 'react';
import Layout from '@/components/Layout';
import ProjectCreation from '@/components/ProjectCreation';
import SceneManager from '@/components/SceneManager';
import Storyboard from '@/components/Storyboard';
import Templates from '@/components/Templates';
import Settings from '@/components/Settings';

const Index = () => {
  const [activeTab, setActiveTab] = useState('shots');
  const [currentProject, setCurrentProject] = useState<any>(null);

  const renderContent = () => {
    // If no project is created, show project creation
    if (!currentProject) {
      return <ProjectCreation onProjectCreated={setCurrentProject} />;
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

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
      projectName={currentProject?.name}
      onNewProject={() => setCurrentProject(null)}
    >
      {renderContent()}
    </Layout>
  );
};

export default Index;
