
import { useState } from 'react';
import { Film, Plus, FolderOpen, Camera, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface HomePageProps {
  onCreateProject: () => void;
  recentProjects?: any[];
}

const HomePage = ({ onCreateProject, recentProjects = [] }: HomePageProps) => {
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
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="hover:shadow-lg transition-all duration-300 animate-fade-in-up bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Plus className="w-6 h-6 text-primary" />
                Create New Project
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Start a new film project by importing your script and planning your shots.
              </p>
              <Button 
                onClick={onCreateProject}
                className="w-full gold-gradient text-background hover:opacity-90"
                size="lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Get Started
              </Button>
            </CardContent>
          </Card>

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
                <Palette className="w-6 h-6 text-primary" />
                Storyboarding
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Create visual storyboards with professional shot templates and compositions.
              </p>
              <div className="text-sm text-muted-foreground">
                Available after project creation
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Projects */}
        {recentProjects.length > 0 && (
          <div className="animate-fade-in-up">
            <h2 className="text-2xl font-bold text-primary mb-6">Recent Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentProjects.map((project) => (
                <Card key={project.id} className="hover:shadow-lg transition-all duration-300 bg-card/80 backdrop-blur-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <FolderOpen className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold truncate">{project.name}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3 truncate">
                      {project.description}
                    </p>
                    <div className="text-xs text-muted-foreground">
                      {project.scenes?.length || 0} scenes
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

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
    </div>
  );
};

export default HomePage;
