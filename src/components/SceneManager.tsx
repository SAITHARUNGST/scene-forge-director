import { useState } from 'react';
import { Film, Plus, ChevronDown, ChevronRight, Camera, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import ShotTemplates from './ShotTemplates';

interface Scene {
  id: string;
  heading: string;
  location: string;
  timeOfDay: string;
  description: string;
  shots: Shot[];
  expanded?: boolean;
}

interface Shot {
  id: string;
  name: string;
  type: string;
  duration: string;
  description: string;
  angle: string;
  movement: string;
  templateImage?: string;
}

interface SceneManagerProps {
  scenes: Scene[];
  onScenesUpdate: (scenes: Scene[]) => void;
}

const SceneManager = ({ scenes: initialScenes, onScenesUpdate }: SceneManagerProps) => {
  const [scenes, setScenes] = useState<Scene[]>(initialScenes);
  const [showTemplates, setShowTemplates] = useState(false);
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);

  const updateScenes = (newScenes: Scene[]) => {
    setScenes(newScenes);
    onScenesUpdate(newScenes);
  };

  const toggleScene = (sceneId: string) => {
    updateScenes(scenes.map(scene => 
      scene.id === sceneId 
        ? { ...scene, expanded: !scene.expanded }
        : scene
    ));
  };

  const addShotToScene = (sceneId: string, shotTemplate?: any) => {
    const newShot: Shot = {
      id: Date.now().toString(),
      name: shotTemplate?.name || 'New Shot',
      type: shotTemplate?.type || 'Medium Shot',
      duration: '3s',
      description: shotTemplate?.description || '',
      angle: 'Eye Level',
      movement: 'Static',
      templateImage: shotTemplate?.imageUrl
    };

    updateScenes(scenes.map(scene => 
      scene.id === sceneId 
        ? { ...scene, shots: [...scene.shots, newShot] }
        : scene
    ));
    
    setShowTemplates(false);
    setActiveSceneId(null);
  };

  const handleTemplateSelect = (template: any, sceneId?: string) => {
    const targetSceneId = sceneId || activeSceneId;
    if (targetSceneId) {
      addShotToScene(targetSceneId, template);
    }
  };

  const updateShot = (sceneId: string, shotId: string, field: keyof Shot, value: string) => {
    updateScenes(scenes.map(scene => 
      scene.id === sceneId 
        ? {
            ...scene,
            shots: scene.shots.map(shot => 
              shot.id === shotId ? { ...shot, [field]: value } : shot
            )
          }
        : scene
    ));
  };

  const deleteShot = (sceneId: string, shotId: string) => {
    updateScenes(scenes.map(scene => 
      scene.id === sceneId 
        ? { ...scene, shots: scene.shots.filter(shot => shot.id !== shotId) }
        : scene
    ));
  };

  if (showTemplates) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Choose Shot Template</h2>
          <Button variant="outline" onClick={() => setShowTemplates(false)}>
            Cancel
          </Button>
        </div>
        <ShotTemplates 
          onSelectTemplate={handleTemplateSelect}
          scenes={scenes}
          showSceneSelection={!activeSceneId}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="animate-fade-in-up">
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <Film className="w-8 h-8" />
            Scene & Shot Planning
          </h1>
          <p className="text-muted-foreground mt-2">Organize your scenes and plan shots</p>
        </div>
      </div>

      <div className="space-y-4">
        {scenes.map((scene, sceneIndex) => (
          <Card key={scene.id} className="animate-fade-in-up bg-card/80 backdrop-blur-sm">
            <CardHeader 
              className="cursor-pointer hover:bg-secondary/20 transition-colors"
              onClick={() => toggleScene(scene.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {scene.expanded ? 
                    <ChevronDown className="w-5 h-5 text-primary" /> : 
                    <ChevronRight className="w-5 h-5 text-primary" />
                  }
                  <div className="w-8 h-8 gold-gradient rounded-full flex items-center justify-center text-background font-bold text-sm">
                    {sceneIndex + 1}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{scene.heading}</h3>
                    <p className="text-sm text-muted-foreground">
                      {scene.shots.length} shots planned
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveSceneId(scene.id);
                    setShowTemplates(true);
                  }}
                  className="gold-gradient text-background"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Shot
                </Button>
              </div>
            </CardHeader>

            {scene.expanded && (
              <CardContent className="space-y-4">
                <div className="bg-secondary/30 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Scene Details</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>Location:</strong> {scene.location} • <strong>Time:</strong> {scene.timeOfDay}
                  </p>
                  <p className="text-sm">{scene.description}</p>
                </div>

                {/* Shots for this scene */}
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Camera className="w-4 h-4" />
                    Shots ({scene.shots.length})
                  </h4>
                  
                  {scene.shots.map((shot, shotIndex) => (
                    <Card key={shot.id} className="ml-6 bg-secondary/20">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Shot template image if available */}
                          {shot.templateImage && (
                            <div className="w-24 h-16 rounded-lg overflow-hidden flex-shrink-0">
                              <img 
                                src={shot.templateImage} 
                                alt={shot.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          
                          <div className="flex-1 space-y-3">
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-background text-xs font-bold">
                                {shotIndex + 1}
                              </div>
                              <Input
                                value={shot.name}
                                onChange={(e) => updateShot(scene.id, shot.id, 'name', e.target.value)}
                                className="flex-1 font-semibold"
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteShot(scene.id, shot.id)}
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              >
                                ×
                              </Button>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <select
                                value={shot.type}
                                onChange={(e) => updateShot(scene.id, shot.id, 'type', e.target.value)}
                                className="p-2 bg-input border border-border rounded-md text-sm"
                              >
                                <option value="Wide Shot">Wide Shot</option>
                                <option value="Medium Shot">Medium Shot</option>
                                <option value="Close-up">Close-up</option>
                                <option value="Extreme Close-up">Extreme Close-up</option>
                                <option value="Over Shoulder">Over Shoulder</option>
                              </select>
                              
                              <select
                                value={shot.angle}
                                onChange={(e) => updateShot(scene.id, shot.id, 'angle', e.target.value)}
                                className="p-2 bg-input border border-border rounded-md text-sm"
                              >
                                <option value="Eye Level">Eye Level</option>
                                <option value="High Angle">High Angle</option>
                                <option value="Low Angle">Low Angle</option>
                              </select>
                              
                              <Input
                                value={shot.duration}
                                onChange={(e) => updateShot(scene.id, shot.id, 'duration', e.target.value)}
                                placeholder="Duration"
                                className="text-sm"
                              />
                            </div>
                            
                            <Textarea
                              value={shot.description}
                              onChange={(e) => updateShot(scene.id, shot.id, 'description', e.target.value)}
                              placeholder="Shot description..."
                              rows={2}
                              className="resize-none text-sm"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {scene.shots.length === 0 && (
                    <div className="ml-6 p-6 border-2 border-dashed border-border rounded-lg text-center">
                      <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">No shots planned for this scene</p>
                      <Button 
                        size="sm" 
                        className="mt-2 gold-gradient text-background"
                        onClick={() => {
                          setActiveSceneId(scene.id);
                          setShowTemplates(true);
                        }}
                      >
                        Add First Shot
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
        
        {scenes.length === 0 && (
          <Card className="p-12 text-center border-dashed animate-fade-in-up">
            <Film className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">No scenes detected</h3>
            <p className="text-muted-foreground">Import a script to automatically detect scenes</p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SceneManager;
