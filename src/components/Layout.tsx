
import { useState } from 'react';
import { Film, Menu, X, Camera, Palette, FileText, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Layout = ({ children, activeTab, onTabChange }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { id: 'shots', label: 'Shot Division', icon: Camera },
    { id: 'storyboard', label: 'Storyboard', icon: Palette },
    { id: 'templates', label: 'Templates', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <div className={cn(
        "transition-all duration-300 cinema-gradient border-r border-border",
        sidebarOpen ? "w-64" : "w-16"
      )}>
        <div className="p-4">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 gold-gradient rounded-lg flex items-center justify-center">
              <Film className="w-6 h-6 text-background" />
            </div>
            {sidebarOpen && (
              <div className="animate-slide-in">
                <h1 className="text-xl font-bold text-primary">SceneForge</h1>
                <p className="text-xs text-muted-foreground">Director's Suite</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200",
                  "hover:bg-secondary/50 group",
                  activeTab === item.id && "bg-primary/10 text-primary border border-primary/20"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 transition-colors",
                  activeTab === item.id ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                )} />
                {sidebarOpen && (
                  <span className={cn(
                    "font-medium transition-colors animate-slide-in",
                    activeTab === item.id ? "text-primary" : "text-foreground"
                  )}>
                    {item.label}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="film-strip h-8 w-24 rounded opacity-20"></div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Professional Filmmaking Tools
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
