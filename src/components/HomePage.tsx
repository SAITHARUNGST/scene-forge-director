import { useState, useEffect } from 'react';
import { Film, Plus, FolderOpen, Camera, Palette, Aperture, Clock, Trash2, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAllProjects, deleteProject } from '@/lib/db';
import { useToast } from '@/components/ui/use-toast';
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

const HomePage = ({ onCreateProject, onOpenProject }: HomePageProps) => {
  const [recentProjects, setRecentProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setIsLoading(true);
      const projects = await getAllProjects();
      // Sort projects by creation date (newest first)
      const sortedProjects = projects.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setRecentProjects(sortedProjects);
    } catch (error) {
      console.error("Error loading projects:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    
    try {
      await deleteProject(projectToDelete);
      setRecentProjects(recentProjects.filter(p => p.id !== projectToDelete));
      toast({
        title: "Project Deleted",
        description: "Your project has been permanently deleted."
      });
    } catch (error) {
      console.error("Error deleting project:", error);
      toast({
        title: "Error",
        description: "Failed to delete the project. Please try again.",
        variant: "destructive"
      });
    } finally {
      setProjectToDelete(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    }).format(date);
  };

  return (
    <div className="min-h-screen cinema-gradient">
      <div className="container mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="w-16 h-16 gold-gradient rounded-xl flex items-center justify-center">
              <Film className="w-10 h-10 text-background" />
            </div>
            <div>
              <h1 className="text-5xl font-bold text-primary">SceneForge</h1>
              <p className="text-xl text-muted-foreground">Professional Director's Suite</p>
            </div>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Transform your scripts into visual masterpieces. Plan scenes, design shots, 
            and create professional storyboards with our comprehensive filmmaking toolkit.
          </p>

          {/* Add welcome message with clear action buttons */}
          <div className="mt-8 flex flex-col items-center gap-6">
            <h2 className="text-2xl font-semibold text-primary">Welcome to SceneForge</h2>
            <div className="flex gap-4">
              <Button 
                onClick={onCreateProject}
                className="gold-gradient text-background hover:opacity-90"
                size="lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create New Project
              </Button>
              <Button 
                onClick={() => document.getElementById('projects-section')?.scrollIntoView({ behavior: 'smooth' })}
                variant="outline"
                size="lg"
                className="border-primary hover:bg-primary/10"
              >
                <FolderOpen className="w-5 h-5 mr-2" />
                Open Existing Project
              </Button>
            </div>
          </div>
        </div>

        {/* Your Projects Section - add an ID for scrolling */}
        <div className="animate-fade-in-up mb-12" id="projects-section">
          <h2 className="text-2xl font-bold text-primary mb-6">Your Projects</h2>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
              <p className="text-muted-foreground mt-4">Loading your projects...</p>
            </div>
          ) : recentProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentProjects.map((project) => (
                <Card 
                  key={project.id} 
                  className="hover:shadow-lg transition-all duration-300 bg-card/80 backdrop-blur-sm hover:bg-card/90"
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3 flex-1 overflow-hidden" onClick={() => onOpenProject(project)} style={{ cursor: 'pointer' }}>
                        <FolderOpen className="w-5 h-5 text-primary flex-shrink-0" />
                        <h3 className="font-semibold truncate">{project.name}</h3>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onOpenProject(project)}>
                            Open
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setProjectToDelete(project.id)}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div 
                      className="text-sm text-muted-foreground mb-3 line-clamp-2 cursor-pointer" 
                      onClick={() => onOpenProject(project)}
                    >
                      {project.description || "No description"}
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Film className="w-3 h-3" />
                        {project.scenes?.length || 0} scenes
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(project.createdAt)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-card/50 rounded-lg">
              <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No projects yet. Create your first project to get started!</p>
              <Button 
                onClick={onCreateProject}
                className="gold-gradient text-background hover:opacity-90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Project
              </Button>
            </div>
          )}
        </div>

        {/* Main Actions - move below the projects section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="hover:shadow-lg transition-all duration-300 animate-fade-in-up bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Camera className="w-6 h-6 text-primary" />
                Scene Planning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Organize scenes, plan shots, and manage your filming schedule efficiently.
              </p>
              <div className="text-sm text-muted-foreground">
                Available after project creation
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 animate-fade-in-up bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Aperture className="w-6 h-6 text-primary" />
                Shot Designer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Visualize camera setups, blocking, and composition with our professional shot designer.
              </p>
              <div className="text-sm text-muted-foreground">
                Available after project creation
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 animate-fade-in-up bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Film className="w-6 h-6 text-primary" />
                Script Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Automatically parse your scripts and identify scenes for efficient planning.
                    </p>
              <div className="text-sm text-muted-foreground">
                Available during project creation
                    </div>
                  </CardContent>
                </Card>
          </div>

        {/* Features Overview */}
        <div className="mt-16 text-center animate-fade-in-up">
          <h2 className="text-3xl font-bold text-primary mb-8">Why Choose SceneForge?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="w-12 h-12 gold-gradient rounded-lg flex items-center justify-center mx-auto">
                <Film className="w-6 h-6 text-background" />
              </div>
              <h3 className="text-xl font-semibold">Script Analysis</h3>
              <p className="text-muted-foreground">
                Automatically parse your scripts and identify scenes for efficient planning.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 gold-gradient rounded-lg flex items-center justify-center mx-auto">
                <Camera className="w-6 h-6 text-background" />
              </div>
              <h3 className="text-xl font-semibold">Shot Templates</h3>
              <p className="text-muted-foreground">
                Professional shot templates to speed up your pre-production workflow.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 gold-gradient rounded-lg flex items-center justify-center mx-auto">
                <Palette className="w-6 h-6 text-background" />
              </div>
              <h3 className="text-xl font-semibold">Visual Planning</h3>
              <p className="text-muted-foreground">
                Create detailed storyboards and visual references for your entire production.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Project Confirmation Dialog */}
      <AlertDialog open={!!projectToDelete} onOpenChange={(open) => !open && setProjectToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this project? This action cannot be undone and all your project data will be permanently lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteProject}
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
