import { useState } from "react";
import { Camera, Image, Plus, Eye, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface ShotTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  imageUrl: string;
  technicalSpecs: string;
}

interface ShotTemplatesProps {
  onSelectTemplate: (template: ShotTemplate, sceneId?: string) => void;
  scenes?: any[];
  showSceneSelection?: boolean;
}

const ShotTemplates = ({
  onSelectTemplate,
  scenes = [],
  showSceneSelection = false,
}: ShotTemplatesProps) => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [selectedSceneId, setSelectedSceneId] = useState<string>("");
  const [customShot, setCustomShot] = useState({
    name: "",
    type: "Medium Shot",
    description: "",
    technicalSpecs: "",
  });

  const shotTemplates: ShotTemplate[] = [
    // Wide Shots
    {
      id: "wide-1",
      name: "Establishing Wide Shot",
      type: "Wide Shot",
      description: "Full environment establishment with characters in context",
      imageUrl:
        "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=400&h=225&fit=crop&crop=center",
      technicalSpecs:
        "Wide angle lens (14-24mm), f/8-f/11, establishing geography",
    },
    {
      id: "wide-2",
      name: "Landscape Wide Shot",
      type: "Wide Shot",
      description: "Dramatic landscape or cityscape establishing shot",
      imageUrl:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "Ultra-wide lens (10-14mm), f/11-f/16, deep focus",
    },
    {
      id: "wide-3",
      name: "High Angle Wide",
      type: "Wide Shot",
      description: "Elevated perspective showing vulnerability or scale",
      imageUrl:
        "https://images.unsplash.com/photo-1500673922987-e212871fec22?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "Wide angle from height, f/8, dramatic perspective",
    },

    // Medium Shots
    {
      id: "medium-1",
      name: "Standard Medium Shot",
      type: "Medium Shot",
      description: "Waist up framing, perfect for dialogue and reactions",
      imageUrl:
        "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "50mm lens, f/2.8-f/4, natural perspective",
    },
    {
      id: "medium-2",
      name: "Medium Close-up",
      type: "Medium Shot",
      description: "Chest up framing for intimate conversations",
      imageUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "85mm lens, f/2.8, slight compression",
    },
    {
      id: "medium-3",
      name: "Two Shot Medium",
      type: "Medium Shot",
      description: "Two characters in frame, showing relationship",
      imageUrl:
        "https://images.unsplash.com/photo-1517022812141-23620dba5c23?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "35-50mm lens, f/4-f/5.6, balanced composition",
    },

    // Close-ups
    {
      id: "closeup-1",
      name: "Emotional Close-up",
      type: "Close-up",
      description: "Head and shoulders, emphasizing facial expressions",
      imageUrl:
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "85mm lens, f/1.4-f/2.8, shallow depth of field",
    },
    {
      id: "closeup-2",
      name: "Profile Close-up",
      type: "Close-up",
      description: "Side profile for dramatic effect",
      imageUrl:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "100mm lens, f/2.8, side lighting emphasis",
    },

    // Extreme Close-ups
    {
      id: "extreme-1",
      name: "Eyes Extreme Close-up",
      type: "Extreme Close-up",
      description: "Focus on eyes for emotional intensity",
      imageUrl:
        "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "100mm+ macro lens, f/2.8, tight framing on eyes",
    },
    {
      id: "extreme-2",
      name: "Detail Extreme Close-up",
      type: "Extreme Close-up",
      description: "Hands, objects, or specific details for dramatic impact",
      imageUrl:
        "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "100mm+ macro lens, f/2.8, shallow focus",
    },

    // Over Shoulder Shots
    {
      id: "over-shoulder-1",
      name: "Standard Over Shoulder",
      type: "Over Shoulder",
      description: "Classic conversation shot showing character relationships",
      imageUrl:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "50-85mm lens, f/2.8, foreground shoulder out of focus",
    },
    {
      id: "over-shoulder-2",
      name: "Reverse Over Shoulder",
      type: "Over Shoulder",
      description: "Reverse angle for conversation coverage",
      imageUrl:
        "https://images.unsplash.com/photo-1500673922987-e212871fec22?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "85mm lens, f/2.8-f/4, matching eye line",
    },

    // Low Angle Shots
    {
      id: "low-angle-1",
      name: "Low Angle Hero Shot",
      type: "Low Angle",
      description: "Low angle to show power and dominance",
      imageUrl:
        "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "Wide angle low position, f/5.6, dramatic perspective",
    },

    // High Angle Shots
    {
      id: "high-angle-1",
      name: "High Angle Vulnerability",
      type: "High Angle",
      description: "High angle to show vulnerability or isolation",
      imageUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "Standard lens from height, f/4-f/8, looking down",
    },

    // Dutch Angle
    {
      id: "dutch-1",
      name: "Dutch Angle Tension",
      type: "Dutch Angle",
      description: "Tilted camera for unease and tension",
      imageUrl:
        "https://images.unsplash.com/photo-1517022812141-23620dba5c23?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "35-50mm lens, 15-30° tilt, f/4-f/5.6",
    },

    // Tracking Shots
    {
      id: "tracking-1",
      name: "Dolly Tracking Shot",
      type: "Tracking Shot",
      description: "Smooth camera movement following subject",
      imageUrl:
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: "Stabilizer/dolly, 24-70mm lens, f/4-f/5.6",
    },
  ];

  const categories = [
    { id: "all", name: "All Shots" },
    { id: "Wide Shot", name: "Wide Shots" },
    { id: "Medium Shot", name: "Medium Shots" },
    { id: "Close-up", name: "Close-ups" },
    { id: "Extreme Close-up", name: "Extreme Close-ups" },
    { id: "Over Shoulder", name: "Over Shoulder" },
    { id: "Low Angle", name: "Low Angle" },
    { id: "High Angle", name: "High Angle" },
    { id: "Dutch Angle", name: "Dutch Angle" },
    { id: "Tracking Shot", name: "Tracking Shot" },
  ];

  const filteredTemplates =
    selectedCategory === "all"
      ? shotTemplates
      : shotTemplates.filter((template) => template.type === selectedCategory);

  const handleCustomShotSubmit = () => {
    if (!customShot.name.trim()) return;

    const newCustomShot: ShotTemplate = {
      id: `custom-${Date.now()}`,
      name: customShot.name,
      type: customShot.type,
      description: customShot.description,
      imageUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=225&fit=crop&crop=center",
      technicalSpecs: customShot.technicalSpecs,
    };

    onSelectTemplate(
      newCustomShot,
      showSceneSelection ? selectedSceneId : undefined,
    );
    setShowCustomForm(false);
    setCustomShot({
      name: "",
      type: "Medium Shot",
      description: "",
      technicalSpecs: "",
    });
  };

  const handleTemplateSelect = (template: ShotTemplate) => {
    onSelectTemplate(
      template,
      showSceneSelection ? selectedSceneId : undefined,
    );
  };

  if (showCustomForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
            <Edit3 className="w-6 h-6" />
            Create Custom Shot
          </h2>
          <Button variant="outline" onClick={() => setShowCustomForm(false)}>
            Back to Templates
          </Button>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Custom Shot Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {showSceneSelection && scenes.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Select Scene
                </label>
                <select
                  value={selectedSceneId}
                  onChange={(e) => setSelectedSceneId(e.target.value)}
                  className="w-full p-2 bg-input border border-border rounded-md"
                >
                  <option value="">Choose a scene...</option>
                  {scenes.map((scene, index) => (
                    <option key={scene.id} value={scene.id}>
                      Scene {index + 1}: {scene.heading}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                Shot Name
              </label>
              <Input
                value={customShot.name}
                onChange={(e) =>
                  setCustomShot({ ...customShot, name: e.target.value })
                }
                placeholder="e.g., Hero Entrance Shot"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Shot Type
              </label>
              <select
                value={customShot.type}
                onChange={(e) =>
                  setCustomShot({ ...customShot, type: e.target.value })
                }
                className="w-full p-2 bg-input border border-border rounded-md"
              >
                <option value="Wide Shot">Wide Shot</option>
                <option value="Medium Shot">Medium Shot</option>
                <option value="Close-up">Close-up</option>
                <option value="Extreme Close-up">Extreme Close-up</option>
                <option value="Over Shoulder">Over Shoulder</option>
                <option value="Low Angle">Low Angle</option>
                <option value="High Angle">High Angle</option>
                <option value="Dutch Angle">Dutch Angle</option>
                <option value="Tracking Shot">Tracking Shot</option>
                <option value="Custom">Custom</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Description
              </label>
              <Textarea
                value={customShot.description}
                onChange={(e) =>
                  setCustomShot({ ...customShot, description: e.target.value })
                }
                placeholder="Describe the purpose and emotion of this shot"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Technical Specifications
              </label>
              <Textarea
                value={customShot.technicalSpecs}
                onChange={(e) =>
                  setCustomShot({
                    ...customShot,
                    technicalSpecs: e.target.value,
                  })
                }
                placeholder="e.g., 50mm lens, f/2.8, handheld movement"
                rows={2}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleCustomShotSubmit}
                className="flex-1 gold-gradient text-background"
                disabled={
                  !customShot.name.trim() ||
                  (showSceneSelection && !selectedSceneId)
                }
              >
                <Plus className="w-4 h-4 mr-2" />
                Create & Use Shot
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowCustomForm(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
          <Camera className="w-6 h-6" />
          Shot Templates
        </h2>
        <Button
          onClick={() => setShowCustomForm(true)}
          className="gold-gradient text-background"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Custom Shot
        </Button>
      </div>

      {/* Scene Selection */}
      {showSceneSelection && scenes.length > 0 && (
        <Card className="bg-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <label className="font-medium">Add shot to scene:</label>
              <select
                value={selectedSceneId}
                onChange={(e) => setSelectedSceneId(e.target.value)}
                className="flex-1 p-2 bg-input border border-border rounded-md"
              >
                <option value="">Choose a scene...</option>
                {scenes.map((scene, index) => (
                  <option key={scene.id} value={scene.id}>
                    Scene {index + 1}: {scene.heading}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category.id)}
            className={
              selectedCategory === category.id
                ? "gold-gradient text-background"
                : "hover:bg-primary/10"
            }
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
            onClick={() => handleTemplateSelect(template)}
          >
            <CardHeader className="pb-2">
              <div className="aspect-video bg-secondary rounded-lg overflow-hidden mb-3">
                <img
                  src={template.imageUrl}
                  alt={template.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  onError={(e) => {
                    // Fallback image if the URL fails
                    (e.target as HTMLImageElement).src =
                      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=225&fit=crop&crop=center";
                  }}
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
                  handleTemplateSelect(template);
                }}
                disabled={showSceneSelection && !selectedSceneId}
              >
                <Plus className="w-3 h-3 mr-1" />
                Use Shot
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ShotTemplates;
