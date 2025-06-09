
import { useState } from 'react';
import { Palette, Plus, Image, Download, Grid3X3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface StoryboardFrame {
  id: string;
  title: string;
  description: string;
  notes: string;
  shotType: string;
  duration: string;
}

const Storyboard = () => {
  const [frames, setFrames] = useState<StoryboardFrame[]>([
    {
      id: '1',
      title: 'Opening Scene',
      description: 'Character walks through the door',
      notes: 'Natural lighting, medium shot',
      shotType: 'Medium Shot',
      duration: '5s'
    },
    {
      id: '2',
      title: 'Reaction Shot',
      description: 'Close-up of character\'s surprised expression',
      notes: 'Focus on eyes, shallow depth of field',
      shotType: 'Close-up',
      duration: '3s'
    },
    {
      id: '3',
      title: 'Wide Establishing',
      description: 'Full room reveal showing the situation',
      notes: 'Wide angle lens, steady cam',
      shotType: 'Wide Shot',
      duration: '4s'
    }
  ]);

  const [selectedTemplate, setSelectedTemplate] = useState('classic');

  const templates = [
    { id: 'classic', name: 'Classic 3x3', grid: 'grid-cols-3' },
    { id: 'cinematic', name: 'Cinematic 2x2', grid: 'grid-cols-2' },
    { id: 'detailed', name: 'Detailed Single', grid: 'grid-cols-1' }
  ];

  const addFrame = () => {
    const newFrame: StoryboardFrame = {
      id: Date.now().toString(),
      title: `Frame ${frames.length + 1}`,
      description: '',
      notes: '',
      shotType: 'Medium Shot',
      duration: '3s'
    };
    setFrames([...frames, newFrame]);
  };

  const updateFrame = (id: string, field: keyof StoryboardFrame, value: string) => {
    setFrames(frames.map(frame => 
      frame.id === id ? { ...frame, [field]: value } : frame
    ));
  };

  const deleteFrame = (id: string) => {
    setFrames(frames.filter(frame => frame.id !== id));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="animate-fade-in-up">
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <Palette className="w-8 h-8" />
            Storyboard
          </h1>
          <p className="text-muted-foreground mt-2">Visualize your story frame by frame</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" className="hover:bg-primary/10">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={addFrame} className="gold-gradient text-background hover:opacity-90">
            <Plus className="w-4 h-4 mr-2" />
            Add Frame
          </Button>
        </div>
      </div>

      {/* Template Selection */}
      <Card className="animate-fade-in-up bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Grid3X3 className="w-5 h-5 text-primary" />
            Storyboard Templates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {templates.map((template) => (
              <Button
                key={template.id}
                variant={selectedTemplate === template.id ? "default" : "outline"}
                onClick={() => setSelectedTemplate(template.id)}
                className={selectedTemplate === template.id ? "gold-gradient text-background" : "hover:bg-primary/10"}
              >
                {template.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Storyboard Grid */}
      <div className={`grid gap-6 ${templates.find(t => t.id === selectedTemplate)?.grid || 'grid-cols-3'}`}>
        {frames.map((frame, index) => (
          <Card 
            key={frame.id} 
            className="animate-fade-in-up bg-card/80 backdrop-blur-sm hover:shadow-lg transition-all duration-200"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="w-6 h-6 gold-gradient rounded-full flex items-center justify-center text-background font-bold text-xs">
                  {index + 1}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteFrame(frame.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Visual Frame Area */}
              <div className="aspect-video bg-secondary/50 border-2 border-dashed border-border rounded-lg flex items-center justify-center group hover:border-primary/50 transition-colors cursor-pointer">
                <div className="text-center">
                  <Image className="w-8 h-8 text-muted-foreground mx-auto mb-2 group-hover:text-primary transition-colors" />
                  <p className="text-sm text-muted-foreground group-hover:text-primary transition-colors">
                    Click to add image
                  </p>
                </div>
              </div>
              
              {/* Frame Details */}
              <div className="space-y-3">
                <Input
                  value={frame.title}
                  onChange={(e) => updateFrame(frame.id, 'title', e.target.value)}
                  placeholder="Frame title"
                  className="font-semibold"
                />
                
                <Textarea
                  value={frame.description}
                  onChange={(e) => updateFrame(frame.id, 'description', e.target.value)}
                  placeholder="Describe the action..."
                  rows={2}
                  className="resize-none"
                />
                
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={frame.shotType}
                    onChange={(e) => updateFrame(frame.id, 'shotType', e.target.value)}
                    className="p-2 bg-input border border-border rounded-md text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="Wide Shot">Wide Shot</option>
                    <option value="Medium Shot">Medium Shot</option>
                    <option value="Close-up">Close-up</option>
                    <option value="Extreme Close-up">Extreme Close-up</option>
                    <option value="Over Shoulder">Over Shoulder</option>
                    <option value="POV">POV</option>
                  </select>
                  
                  <Input
                    value={frame.duration}
                    onChange={(e) => updateFrame(frame.id, 'duration', e.target.value)}
                    placeholder="Duration"
                    className="text-sm"
                  />
                </div>
                
                <Textarea
                  value={frame.notes}
                  onChange={(e) => updateFrame(frame.id, 'notes', e.target.value)}
                  placeholder="Director's notes..."
                  rows={2}
                  className="resize-none text-sm"
                />
              </div>
            </CardContent>
          </Card>
        ))}
        
        {/* Add Frame Card */}
        <Card className="animate-fade-in-up border-dashed border-2 hover:border-primary/50 transition-colors cursor-pointer group" onClick={addFrame}>
          <CardContent className="aspect-video flex items-center justify-center">
            <div className="text-center">
              <Plus className="w-12 h-12 text-muted-foreground mx-auto mb-4 group-hover:text-primary transition-colors" />
              <h3 className="text-lg font-semibold text-muted-foreground group-hover:text-primary transition-colors">
                Add New Frame
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Expand your storyboard
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {frames.length === 0 && (
        <Card className="p-12 text-center border-dashed animate-fade-in-up">
          <Palette className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">Start Your Storyboard</h3>
          <p className="text-muted-foreground mb-4">Create visual representations of your scenes</p>
          <Button onClick={addFrame} className="gold-gradient text-background">
            <Plus className="w-4 h-4 mr-2" />
            Add First Frame
          </Button>
        </Card>
      )}
    </div>
  );
};

export default Storyboard;
