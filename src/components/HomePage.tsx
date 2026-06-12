import { useState, useEffect } from "react";
import {
  Clapperboard,
  Plus,
  FolderOpen,
  Camera,
  Aperture,
  Clock,
  Trash2,
  MoreVertical,
  CircleDollarSign,
  CalendarClock,
  Film,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllProjects, deleteProject } from "@/lib/db";
import { useToast } from "@/components/ui/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface HomePageProps {
  onCreateProject: () => void;
  onOpenProject: (project: any) => void;
}

const features = [
  {
    icon: Camera,
    title: "Scene Planning",
    desc: "Organise scenes, plan shots, and manage your filming schedule with drag-and-drop precision.",
  },
  {
    icon: Film,
    title: "Script Analysis",
    desc: "Upload any PDF or plain-text screenplay. ShotReady automatically extracts scenes and slug lines.",
  },
  {
    icon: CalendarClock,
    title: "Call Sheets",
    desc: "Create production-ready daily call sheets with cast, crew, meal breaks, and scene schedules.",
  },
  {
    icon: CircleDollarSign,
    title: "Budget Tracker",
    desc: "Track every rupee across departments with real-time remaining-budget indicators.",
  },
  {
    icon: Sparkles,
    title: "Shot Templates",
    desc: "Apply professional shot templates from an industry-standard library to speed up pre-production.",
  },
  {
    icon: Aperture,
    title: "Shot Designer",
    badge: "BETA",
    desc: "Top-down floor plan canvas for camera blocking, actor positions, and field-of-view visualisation.",
  },
];

const HomePage = ({ onCreateProject, onOpenProject }: HomePageProps) => {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setIsLoading(true);
      const all = await getAllProjects();
      setProjects(
        all.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;
    try {
      await deleteProject(projectToDelete);
      setProjects((p) => p.filter((x) => x.id !== projectToDelete));
      toast({ title: "Project deleted" });
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete project.",
        variant: "destructive",
      });
    } finally {
      setProjectToDelete(null);
    }
  };

  const fmtDate = (ds: string) =>
    new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(ds));

  return (
    <div className="min-h-screen bg-background">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border/50">
        {/* Ambient background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px]
                          bg-[radial-gradient(ellipse_at_center,hsl(40_95%_56%/0.08)_0%,transparent_70%)]"
          />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-16 sm:py-24">
          <div className="animate-fade-in-up text-center space-y-6">
            {/* Logo mark */}
            <div className="flex items-center justify-center gap-3 mb-2">
              <div
                className="w-14 h-14 gold-gradient rounded-xl flex items-center justify-center
                              shadow-[0_0_40px_hsl(40_95%_56%/0.4)]"
              >
                <Clapperboard className="w-8 h-8 text-background" />
              </div>
            </div>

            <div>
              <h1
                className="font-display text-5xl sm:text-7xl font-semibold tracking-tight
                             text-foreground leading-none mb-3"
              >
                ShotReady
              </h1>
              <p
                className="text-muted-foreground text-base sm:text-lg font-medium tracking-wide uppercase
                             text-[11px] sm:text-sm letter-spacing-widest"
              >
                Professional Director's Suite
              </p>
            </div>

            <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
              From script to screen — plan scenes, design shots, manage budgets,
              and create call sheets in one unified workspace.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                onClick={onCreateProject}
                size="lg"
                className="gold-gradient text-background font-semibold w-full sm:w-auto
                           shadow-[0_0_24px_hsl(40_95%_56%/0.3)] hover:opacity-95
                           hover:shadow-[0_0_32px_hsl(40_95%_56%/0.45)]
                           transition-all duration-200 px-6"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
              <Button
                onClick={() =>
                  document
                    .getElementById("projects")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                variant="outline"
                size="lg"
                className="w-full sm:w-auto border-border/60 hover:bg-white/4
                           hover:border-primary/30 text-muted-foreground hover:text-foreground
                           transition-all duration-200 px-6"
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Open Project
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 py-12 space-y-14">
        {/* ── Recent Projects ─────────────────────────────────────────────── */}
        <section id="projects" className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-semibold text-foreground tracking-tight">
                Your Projects
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {projects.length} project{projects.length !== 1 ? "s" : ""}{" "}
                saved locally
              </p>
            </div>
            <Button
              size="sm"
              onClick={onCreateProject}
              className="gold-gradient text-background font-medium h-8 px-3 text-xs
                         shadow-[0_0_12px_hsl(40_95%_56%/0.2)] hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              New
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-6 h-6 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
            </div>
          ) : projects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="group rounded-lg border border-border/60 bg-card card-hover
                             cursor-pointer overflow-hidden animate-fade-in-up"
                  onClick={() => onOpenProject(project)}
                >
                  {/* Gold accent line on hover */}
                  <div
                    className="h-[2px] w-full bg-gradient-to-r from-transparent via-primary/60
                                  to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                  />
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <div
                          className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20
                                        flex items-center justify-center flex-shrink-0"
                        >
                          <Clapperboard className="w-4 h-4 text-primary" />
                        </div>
                        <h3
                          className="font-semibold text-sm text-foreground truncate
                                       group-hover:text-primary transition-colors"
                        >
                          {project.name}
                        </h3>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          asChild
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            className="p-1 rounded text-muted-foreground hover:text-foreground
                                             hover:bg-white/5 transition-colors flex-shrink-0 opacity-0
                                             group-hover:opacity-100"
                          >
                            <MoreVertical className="h-3.5 w-3.5" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-32">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenProject(project);
                            }}
                          >
                            Open
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              setProjectToDelete(project.id);
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed min-h-[2.5rem]">
                      {project.description || "No description"}
                    </p>

                    <div className="flex items-center justify-between pt-3 border-t border-border/50">
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground/70">
                        <Film className="w-3 h-3" />
                        {project.scenes?.length ?? 0} scene
                        {project.scenes?.length !== 1 ? "s" : ""}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground/70">
                        <Clock className="w-3 h-3" />
                        {fmtDate(project.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              className="rounded-lg border border-dashed border-border/50 dot-grid
                            text-center py-14 px-6"
            >
              <div
                className="w-12 h-12 rounded-xl bg-white/4 border border-border/60
                              flex items-center justify-center mx-auto mb-4"
              >
                <FolderOpen className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground/80 mb-1">
                No projects yet
              </p>
              <p className="text-xs text-muted-foreground mb-5">
                Create your first project to start pre-production
              </p>
              <Button
                onClick={onCreateProject}
                size="sm"
                className="gold-gradient text-background font-medium"
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Create First Project
              </Button>
            </div>
          )}
        </section>

        {/* ── Features ───────────────────────────────────────────────────── */}
        <section className="animate-fade-in-up">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-foreground tracking-tight mb-2">
              Everything a director needs
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto">
              A complete pre-production toolkit built for working directors —
              from first read to final day of shoot.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
            {features.map(({ icon: Icon, title, desc, badge }) => (
              <div
                key={title}
                className="rounded-lg border border-border/50 bg-card p-5 card-hover
                           animate-fade-in-up group"
              >
                <div
                  className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20
                                flex items-center justify-center mb-4
                                group-hover:bg-primary/15 transition-colors"
                >
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div className="flex items-center gap-2 mb-1.5">
                  <h3 className="text-sm font-semibold text-foreground">
                    {title}
                  </h3>
                  {badge && (
                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">
                      {badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA strip ──────────────────────────────────────────────────── */}
        <section
          className="rounded-xl border border-primary/15 bg-gradient-to-r
                            from-primary/5 via-transparent to-primary/5 p-8 text-center
                            animate-fade-in-up"
        >
          <h2 className="text-xl font-semibold text-foreground mb-2 tracking-tight">
            Ready to direct?
          </h2>
          <p className="text-sm text-muted-foreground mb-5 max-w-md mx-auto">
            Import your screenplay and have a full shot breakdown in minutes.
          </p>
          <Button
            onClick={onCreateProject}
            size="lg"
            className="gold-gradient text-background font-semibold
                       shadow-[0_0_24px_hsl(40_95%_56%/0.3)]
                       hover:shadow-[0_0_32px_hsl(40_95%_56%/0.45)]
                       hover:opacity-95 transition-all"
          >
            Start New Project
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </section>
      </div>

      {/* Delete dialog */}
      <AlertDialog
        open={!!projectToDelete}
        onOpenChange={(o) => !o && setProjectToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the project and all its data. This
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default HomePage;
