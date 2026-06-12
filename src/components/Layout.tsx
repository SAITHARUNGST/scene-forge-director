import { useState } from "react";
import {
  Clapperboard,
  Menu,
  X,
  Camera,
  FileText,
  Settings,
  Plus,
  FolderOpen,
  Aperture,
  Save,
  Home,
  CircleDollarSign,
  CalendarClock,
  ChevronRight,
  LogOut,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  projectName?: string;
  onNewProject?: () => void;
  onSaveProject?: () => void;
  onReturnHome?: () => void;
}

const navItems = [
  {
    id: "shots",
    label: "Scenes & Shots",
    icon: Camera,
    desc: "Plan every shot",
  },
  {
    id: "callsheets",
    label: "Call Sheets",
    icon: CalendarClock,
    desc: "Daily schedules",
  },
  {
    id: "budget",
    label: "Budget",
    icon: CircleDollarSign,
    desc: "Track expenses",
  },
  { id: "templates", label: "Templates", icon: FileText, desc: "Shot library" },
  { id: "settings", label: "Settings", icon: Settings, desc: "Preferences" },
  {
    id: "shotdesigner",
    label: "Shot Designer",
    labelSuffix: "BETA",
    icon: Aperture,
    desc: "Camera blocking",
  },
];

const Layout = ({
  children,
  activeTab,
  onTabChange,
  projectName,
  onNewProject,
  onSaveProject,
  onReturnHome,
}: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const getUserInitials = () => {
    if (!user?.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Top Header ──────────────────────────────────────────────────── */}
      <header
        className="h-14 border-b border-border/60 bg-card/80 backdrop-blur-xl
                         flex items-center justify-between px-4 z-30 sticky top-0
                         shadow-[0_1px_0_hsl(40_95%_56%/0.07)]"
      >
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground
                       hover:bg-white/5 transition-colors md:hidden"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>

          {/* Wordmark */}
          <div
            className="flex items-center gap-2.5 cursor-pointer select-none"
            onClick={onReturnHome}
          >
            <div
              className="w-7 h-7 gold-gradient rounded-md flex items-center justify-center
                            shadow-[0_0_12px_hsl(40_95%_56%/0.35)]"
            >
              <Clapperboard className="w-4 h-4 text-background" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight text-foreground">
              ShotReady
            </span>
            <span
              className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest
                             text-muted-foreground/60 mt-0.5 pl-0.5 border-l border-border ml-1"
            >
              Director's Suite
            </span>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {projectName && (
            <span
              className="hidden lg:block text-xs text-muted-foreground
                             bg-white/4 border border-border/60 px-2.5 py-1 rounded-md
                             max-w-[200px] truncate"
            >
              {projectName}
            </span>
          )}
          {projectName && onReturnHome && (
            <Button
              onClick={onReturnHome}
              variant="ghost"
              size="sm"
              className="hidden sm:flex text-muted-foreground hover:text-foreground h-8 px-3
                         text-xs hover:bg-white/5"
            >
              <Home className="w-3.5 h-3.5 mr-1.5" />
              Home
            </Button>
          )}
          {projectName && onSaveProject && (
            <Button
              onClick={onSaveProject}
              size="sm"
              className="gold-gradient text-background hover:opacity-90 h-8 px-3.5
                         text-xs font-semibold shadow-[0_0_16px_hsl(40_95%_56%/0.25)]
                         transition-all hover:shadow-[0_0_20px_hsl(40_95%_56%/0.4)]"
            >
              <Save className="w-3.5 h-3.5 mr-1.5" />
              Save
            </Button>
          )}

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8 border border-gold/20">
                  <AvatarFallback className="bg-gold/10 text-gold text-xs font-semibold">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">Account</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Mobile overlay ─────────────────────────────────────────────── */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── Sidebar ────────────────────────────────────────────────────── */}
        <aside
          className={cn(
            "fixed top-14 left-0 h-[calc(100vh-3.5rem)] z-20",
            "md:static md:translate-x-0 md:h-auto md:top-0 md:z-auto",
            "w-60 cinema-gradient border-r border-border/60",
            "transition-transform duration-300 ease-out",
            sidebarOpen ? "translate-x-0" : "-translate-x-full",
            "flex flex-col",
          )}
        >
          <div className="flex-1 overflow-y-auto p-3 space-y-5">
            {/* Project card */}
            {projectName ? (
              <div className="rounded-md border border-border/60 bg-white/3 p-3 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  <span className="section-label">Current Project</span>
                </div>
                <p className="text-sm font-semibold truncate text-foreground">
                  {projectName}
                </p>
                <div className="flex gap-1.5">
                  {onNewProject && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onNewProject();
                        setSidebarOpen(false);
                      }}
                      className="flex-1 h-7 text-xs border-border/60 hover:bg-white/5
                                 hover:border-primary/30 hover:text-primary transition-colors"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      New
                    </Button>
                  )}
                  {onReturnHome && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onReturnHome();
                        setSidebarOpen(false);
                      }}
                      className="flex-1 h-7 text-xs border-border/60 hover:bg-white/5
                                 hover:border-primary/30 hover:text-primary transition-colors"
                    >
                      <Home className="w-3 h-3 mr-1" />
                      Home
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-border/40 p-3 text-center">
                <p className="text-xs text-muted-foreground">No project open</p>
              </div>
            )}

            {/* Nav */}
            <div>
              <p className="section-label px-2 mb-2">Navigation</p>
              <nav className="space-y-0.5">
                {navItems.map((item) => {
                  const disabled = !projectName && item.id !== "settings";
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (!disabled) {
                          onTabChange(item.id);
                          setSidebarOpen(false);
                        }
                      }}
                      disabled={disabled}
                      className={cn(
                        "nav-item group",
                        active && "nav-item-active",
                        disabled &&
                          "opacity-30 cursor-not-allowed pointer-events-none",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "w-4 h-4 flex-shrink-0 transition-colors",
                          active
                            ? "text-primary"
                            : "text-muted-foreground group-hover:text-foreground",
                        )}
                      />
                      <div className="flex-1 min-w-0 text-left">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              "block text-sm",
                              active
                                ? "text-primary font-medium"
                                : "text-foreground/80",
                            )}
                          >
                            {item.label}
                          </span>
                          {item.labelSuffix && (
                            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">
                              {item.labelSuffix}
                            </span>
                          )}
                        </div>
                      </div>
                      {active && (
                        <ChevronRight className="w-3.5 h-3.5 text-primary/60 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Sidebar footer */}
          <div className="p-3 border-t border-border/40">
            <p className="text-[10px] text-muted-foreground/40 text-center">
              ShotReady v1.0 · Director's Suite
            </p>
          </div>
        </aside>

        {/* ── Main content ───────────────────────────────────────────────── */}
        <main className="flex-1 overflow-auto min-h-0 pb-16 md:pb-0">
          {children}
        </main>
      </div>

      {/* ── Mobile bottom nav ──────────────────────────────────────────────── */}
      {projectName && (
        <nav
          className="md:hidden fixed bottom-0 inset-x-0 z-30
                        bg-card/95 backdrop-blur-xl border-t border-border/60
                        shadow-[0_-1px_0_hsl(40_95%_56%/0.06)]"
        >
          <div className="flex justify-around items-center h-16 px-2">
            {navItems.slice(0, 5).map((item) => (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "flex flex-col items-center gap-1 px-2 py-1 rounded-lg flex-1 transition-colors",
                  activeTab === item.id
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground/80",
                )}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[9px] font-medium leading-none">
                  {item.label.split(" ")[0]}
                </span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
};

export default Layout;
