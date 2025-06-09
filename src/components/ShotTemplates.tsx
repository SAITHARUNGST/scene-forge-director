
import { useState } from 'react';
import { Camera, Image, Plus, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ShotTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  imageUrl: string;
  technicalSpecs: string;
}

interface ShotTemplatesProps {
  onSelectTemplate: (template: ShotTemplate) => void;
}

const ShotTemplates = ({ onSelectTemplate }: ShotTemplatesProps) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const shotTemplates: ShotTemplate[] = [
    {
      id: 'wide-1',
      name: 'Establishing Wide Shot',
      type: 'Wide Shot',
      description: 'Full environment establishment with characters in context',
      imageUrl: 'https://images.unsplash.com/photo-1500673922987-e212871fec22?w=400&h=225&fit=crop',
      technicalSpecs: 'Wide angle lens (14-24mm), f/8-f/11, establishing geography'
    },
    {
      id: 'medium-1',
      name: 'Standard Medium Shot',
      type: 'Medium Shot',
      description: 'Waist up framing, perfect for dialogue and reactions',
      imageUrl: 'https://images.unsplash.com/photo-1649972904349-6e44c42644a7?w=400&h=225&fit=crop',
      technicalSpecs: '50mm lens, f/2.8-f/4, natural perspective'
    },
    {
      id: 'closeup-1',
      name: 'Emotional Close-up',
      type: 'Close-up',
      description: 'Head and shoulders, emphasizing facial expressions',
      imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=225&fit=crop',
      technicalSpecs: '85mm lens, f/1.4-f/2.8, shallow depth of field'
    },
    {
      id: 'extreme-1',
      name: 'Extreme Close-up',
      type: 'Extreme Close-up',
      description: 'Eyes, hands, or specific details for dramatic impact',
      imageUrl: 'https://images.unsplash.com/photo-1518877593221-1f28583780b4?w=400&h=225&fit=crop',
      technicalSpecs: '100mm+ macro lens, f/2.8, tight framing'
    },
    {
      id: 'over-shoulder-1',
      name: 'Over Shoulder Shot',
      type: 'Over Shoulder',
      description: 'Conversation shots showing character relationships',
      imageUrl: 'https://images.unsplash.com/photo-1439886183900-e79ec0057170?w=400&h=225&fit=crop',
      technicalSpecs: '50-85mm lens, f/2.8, foreground shoulder out of focus'
    },
    {
      id: 'high-angle-1',
      name: 'High Angle Wide',
      type: 'Wide Shot',
      description: 'Elevated perspective showing vulnerability or scale',
      imageUrl: 'https://images.unsplash.com/photo-1500673922987-e212871fec22?w=400&h=225&fit=crop',
      technicalSpecs: 'Wide angle from height, f/8, dramatic perspective'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Shots' },
    { id: 'Wide Shot', name: 'Wide Shots' },
    { id: 'Medium Shot', name: 'Medium Shots' },
    { id: 'Close-up', name: 'Close-ups' },
    { id: 'Extreme Close-up', name: 'Extreme Close-ups' },
    { id: 'Over Shoulder', name: 'Over Shoulder' }
  ];

  const filteredTemplates = selectedCategory === 'all' 
    ? shotTemplates 
    : shotTemplates.filter(template => template.type === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
          <Camera className="w-6 h-6" />
          Shot Templates
        </h2>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category.id)}
            className={selectedCategory === category.id ? "gold-gradient text-background" : "hover:bg-primary/10"}
          >
            {category.name}
          </Button>
        ))}
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template, index) => (
          <Card 
            key={template.id}
            className="animate-fade-in-up hover:shadow-lg transition-all duration-200 cursor-pointer group"
            style={{ animationDelay: `${index * 0.1}s` }}
            onClick={() => onSelectTemplate(template)}
          >
            <CardHeader className="pb-2">
              <div className="aspect-video bg-secondary rounded-lg overflow-hidden mb-3">
                <img 
                  src={template.imageUrl} 
                  alt={template.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              <CardTitle className="text-lg flex items-center justify-between">
                {template.name}
                <Eye className="w-4 h-4 text-primary" />
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-3">
              <div className="bg-primary/10 rounded-full px-3 py-1 text-xs font-medium text-primary w-fit">
                {template.type}
              </div>
              
              <p className="text-sm text-muted-foreground">
                {template.description}
              </p>
              
              <div className="text-xs text-muted-foreground bg-secondary/50 p-2 rounded">
                <strong>Technical:</strong> {template.technicalSpecs}
              </div>
              
              <Button 
                size="sm" 
                className="w-full gold-gradient text-background hover:opacity-90"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTemplate(template);
                }}
              >
                <Plus className="w-3 h-3 mr-1" />
                Use Template
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ShotTemplates;
