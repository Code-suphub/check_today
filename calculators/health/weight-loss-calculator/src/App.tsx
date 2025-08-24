import React, { useState } from 'react';
import { TabType } from './types';
import { TabBar } from './components/TabBar/TabBar';
import { ProfilePage } from './pages/Profile/ProfilePage';
import { DailyPage } from './pages/Daily/DailyPage';
import { ReportPage } from './pages/Report/ReportPage';
import { KnowledgePage } from './pages/Knowledge/KnowledgePage';
import { SettingsPage } from './pages/Settings/SettingsPage';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('profile');

  const renderCurrentPage = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfilePage />;
      case 'daily':
        return <DailyPage />;
      case 'report':
        return <ReportPage />;
      case 'knowledge':
        return <KnowledgePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <ProfilePage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderCurrentPage()}
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default App;