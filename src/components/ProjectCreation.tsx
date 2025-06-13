import { useState } from 'react';
import { FolderPlus, Upload, FileText, Camera, ChevronRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { saveProject } from '@/lib/db';

interface ProjectCreationProps {
  onProjectCreated: (project: any) => void;
  onCancel?: () => void;
}

const ProjectCreation = ({ onProjectCreated, onCancel }: ProjectCreationProps) => {
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [scriptContent, setScriptContent] = useState('');
  const [step, setStep] = useState(1);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setScriptContent(content);
        setStep(3);
      };
      reader.readAsText(file);
    }
  };

  const parseScript = () => {
    const lines = scriptContent.split('\n');
    const scenes: any[] = [];
    let currentScene: any = null;
    
    lines.forEach((line, index) => {
      const trimmedLine = line.trim().toUpperCase();
      
      // Scene heading detection (INT./EXT. followed by location)
      if (trimmedLine.startsWith('INT.') || trimmedLine.startsWith('EXT.')) {
        if (currentScene) {
          scenes.push(currentScene);
        }
        currentScene = {
          id: `scene-${scenes.length + 1}`,
          heading: line.trim(),
          location: extractLocation(trimmedLine),
          timeOfDay: extractTimeOfDay(trimmedLine),
          description: '',
          shots: []
        };
      } else if (currentScene && line.trim() && !isDialogue(line)) {
        currentScene.description += line.trim() + ' ';
      }
    });
    
    if (currentScene) {
      scenes.push(currentScene);
    }
    
    return scenes;
  };

  const extractLocation = (line: string) => {
    const parts = line.split(' - ');
    if (parts.length > 1) {
      return parts[0].replace(/^(INT\.|EXT\.)/, '').trim();
    }
    return line.replace(/^(INT\.|EXT\.)/, '').trim();
  };

  const extractTimeOfDay = (line: string) => {
    const timePatterns = ['DAY', 'NIGHT', 'DAWN', 'DUSK', 'MORNING', 'AFTERNOON', 'EVENING'];
    for (const pattern of timePatterns) {
      if (line.includes(pattern)) {
        return pattern;
      }
    }
    return 'DAY';
  };

  const isDialogue = (line: string) => {
    return line.trim().match(/^[A-Z\s]+$/) && line.trim().length < 30;
  };

  const createProject = async () => {
    const scenes = parseScript();
    const project = {
      id: Date.now().toString(),
      name: projectName,
      description: projectDescription,
      script: scriptContent,
      scenes,
      createdAt: new Date().toISOString()
    };
    
    try {
      // Save project to IndexedDB
      await saveProject(project);
    onProjectCreated(project);
    } catch (error) {
      console.error("Failed to save project:", error);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="text-center animate-fade-in-up">
        <h1 className="text-3xl font-bold text-primary flex items-center justify-center gap-3">
          <FolderPlus className="w-8 h-8" />
          Create New Project
        </h1>
        <p className="text-muted-foreground mt-2">Import your script and start planning your shots</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        {[1, 2, 3, 4].map((stepNum) => (
          <div key={stepNum} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              stepNum <= step ? 'gold-gradient text-background' : 'bg-secondary text-muted-foreground'
            }`}>
              {stepNum}
            </div>
            {stepNum < 4 && <ChevronRight className="w-4 h-4 text-muted-foreground mx-2" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderPlus className="w-5 h-5" />
              Project Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Project Name</label>
              <Input
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Enter your project name"
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Textarea
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Brief description of your project"
                rows={3}
              />
            </div>
            <div className="flex justify-between gap-3 mt-4">
              {onCancel && (
                <Button 
                  variant="outline" 
                  onClick={onCancel}
                  className="flex-1"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              )}
            <Button 
              onClick={() => setStep(2)} 
              disabled={!projectName}
                className={`gold-gradient text-background ${onCancel ? 'flex-1' : 'w-full'}`}
            >
              Continue to Script Import
                <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Import Script
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
              <input
                type="file"
                accept=".txt,.pdf,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
                id="script-upload"
              />
              <label htmlFor="script-upload" className="cursor-pointer">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-semibold mb-2">Upload Script File</p>
                <p className="text-muted-foreground">Drag & drop or click to upload (.txt, .pdf, .doc)</p>
              </label>
            </div>
            
            <div className="text-center text-muted-foreground">or</div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Paste Script Content</label>
              <Textarea
                value={scriptContent}
                onChange={(e) => setScriptContent(e.target.value)}
                placeholder="Paste your script here..."
                rows={10}
                className="font-mono text-sm"
              />
            </div>
            
            <div className="flex justify-between gap-3 mt-4">
              <Button 
                variant="outline" 
                onClick={() => setStep(1)} 
                className="flex-1"
              >
                Back
              </Button>
            <Button 
              onClick={() => setStep(3)} 
              disabled={!scriptContent}
                className="flex-1 gold-gradient text-background"
            >
              Parse Script
            </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle>Script Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Script parsed successfully! Found {parseScript().length} scenes.
              </p>
              
              <div className="max-h-60 overflow-y-auto space-y-2">
                {parseScript().map((scene, index) => (
                  <div key={scene.id} className="bg-secondary/50 p-3 rounded-lg">
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-background text-xs">
                        {index + 1}
                      </div>
                      {scene.heading}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 truncate">
                      {scene.description.substring(0, 100)}...
                    </p>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-between gap-3 mt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setStep(2)} 
                  className="flex-1"
                >
                  Back
                </Button>
              <Button 
                onClick={() => setStep(4)} 
                  className="flex-1 gold-gradient text-background"
              >
                Continue to Final Review
              </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle>Project Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-1">Project Name</h4>
                <p className="text-muted-foreground">{projectName}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">Scenes Detected</h4>
                <p className="text-muted-foreground">{parseScript().length} scenes</p>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-1">Description</h4>
              <p className="text-muted-foreground">{projectDescription}</p>
            </div>
            
            <div className="flex justify-between gap-3 mt-4">
              <Button 
                variant="outline" 
                onClick={() => setStep(3)} 
                className="flex-1"
              >
                Back
              </Button>
            <Button 
              onClick={createProject}
                className="flex-1 gold-gradient text-background"
            >
                Create Project
            </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProjectCreation;
