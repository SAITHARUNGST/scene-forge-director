
import { useState } from 'react';
import Layout from '@/components/Layout';
import ShotDivision from '@/components/ShotDivision';
import Storyboard from '@/components/Storyboard';
import Templates from '@/components/Templates';
import Settings from '@/components/Settings';

const Index = () => {
  const [activeTab, setActiveTab] = useState('shots');

  const renderContent = () => {
    switch (activeTab) {
      case 'shots':
        return <ShotDivision />;
      case 'storyboard':
        return <Storyboard />;
      case 'templates':
        return <Templates />;
      case 'settings':
        return <Settings />;
      default:
        return <ShotDivision />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default Index;
