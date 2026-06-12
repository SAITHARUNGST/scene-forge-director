import { useState, useEffect } from "react";
import { Camera, Plus, Eye, Edit3, Search, Grid, List, X } from "lucide-react";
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
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [customShot, setCustomShot] = useState({
    name: "",
    type: "Medium Shot",
    description: "",
    technicalSpecs: "",
  });

  // Set default view based on screen size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setViewMode("list");
      } else if (viewMode === "list" && window.innerWidth >= 640) {
        setViewMode("grid");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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

  const filteredTemplates = shotTemplates
    .filter((template) =>
      selectedCategory === "all" || template.type === selectedCategory
    )
    .filter((template) =>
      searchQuery === "" ||
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.technicalSpecs.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
      <div className="space-y-4 sm:space-y-6 p-3 sm:p-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h2 className="text-xl sm:text-2xl font-bold text-primary flex items-center gap-2">
            <Edit3 className="w-5 h-5 sm:w-6 sm:h-6" />
            Create Custom Shot
          </h2>
          <Button
            variant="outline"
            onClick={() => setShowCustomForm(false)}
            size="sm"
            className="w-full sm:w-auto"
          >
            Back to Templates
          </Button>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Custom Shot Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6">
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
    <div className="space-y-4 sm:space-y-6 p-3 sm:p-0">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-bold text-primary flex items-center gap-2">
          <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
          Shot Templates
        </h2>
        <Button
          onClick={() => setShowCustomForm(true)}
          className="gold-gradient text-background text-sm sm:text-base w-full sm:w-auto"
          size="sm"
        >
          <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
          Create Custom Shot
        </Button>
      </div>

      {/* Search and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search shots by name, type, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-10"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
            className={viewMode === "grid" ? "gold-gradient text-background" : ""}
          >
            <Grid className="w-4 h-4" />
            <span className="ml-2 hidden sm:inline">Grid</span>
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
            className={viewMode === "list" ? "gold-gradient text-background" : ""}
          >
            <List className="w-4 h-4" />
            <span className="ml-2 hidden sm:inline">List</span>
          </Button>
        </div>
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
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category.id)}
            className={`text-xs sm:text-sm px-2 sm:px-3 h-7 sm:h-8 ${
              selectedCategory === category.id
                ? "gold-gradient text-background"
                : "hover:bg-primary/10"
            }`}
          >
            {category.name}
          </Button>
        ))}
      </div>

      {/* Results count */}
      {filteredTemplates.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {filteredTemplates.length} shot{filteredTemplates.length !== 1 ? 's' : ''} found
        </p>
      )}

      {/* Template Grid/List View */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredTemplates.map((template, index) => (
            <Card
              key={template.id}
              className="animate-fade-in-up hover:shadow-lg transition-all duration-200 cursor-pointer group flex flex-col"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => handleTemplateSelect(template)}
            >
              <CardHeader className="p-3 sm:p-6 sm:pb-2">
                <div className="aspect-video bg-secondary rounded-lg overflow-hidden mb-2 sm:mb-3">
                  <img
                    src={template.imageUrl}
                    alt={template.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=225&fit=crop&crop=center";
                    }}
                  />
                </div>
                <CardTitle className="text-sm sm:text-lg flex items-center justify-between">
                  <span className="truncate">{template.name}</span>
                  <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-primary flex-shrink-0 ml-2" />
                </CardTitle>
              </CardHeader>

              <CardContent className="p-3 sm:p-6 sm:pt-0 flex flex-col flex-1">
                <div className="flex-1 space-y-2 sm:space-y-3">
                  <div className="bg-primary/10 rounded-full px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs font-medium text-primary w-fit">
                    {template.type}
                  </div>

                  <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                    {template.description}
                  </p>

                  <div className="text-[10px] sm:text-xs text-muted-foreground bg-secondary/50 p-1.5 sm:p-2 rounded line-clamp-2">
                    <strong>Technical:</strong> {template.technicalSpecs}
                  </div>
                </div>

                <Button
                  size="sm"
                  className="w-full gold-gradient text-background hover:opacity-90 text-xs sm:text-sm h-7 sm:h-8 mt-3"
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
      ) : (
        // List View
        <div className="space-y-2">
          {filteredTemplates.map((template) => (
            <Card
              key={template.id}
              className="hover:bg-secondary/30 transition-colors cursor-pointer group"
              onClick={() => handleTemplateSelect(template)}
            >
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-16 h-10 sm:w-24 sm:h-14 rounded overflow-hidden flex-shrink-0 bg-secondary">
                    <img
                      src={template.imageUrl}
                      alt={template.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=225&fit=crop&crop=center";
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex items-center gap-2 sm:gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-xs sm:text-base truncate mb-0.5 sm:mb-1">
                        {template.name}
                      </h3>
                      <p className="text-[10px] sm:text-sm text-muted-foreground line-clamp-1 hidden sm:block">
                        {template.description}
                      </p>
                    </div>
                    <div className="bg-primary/10 rounded-full px-2 py-0.5 text-[10px] sm:text-xs font-medium text-primary whitespace-nowrap flex-shrink-0">
                      {template.type}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="gold-gradient text-background hover:opacity-90 flex-shrink-0 text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 min-w-[80px] sm:min-w-[100px]"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTemplateSelect(template);
                    }}
                    disabled={showSceneSelection && !selectedSceneId}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Use
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* No results message */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No shots found</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {searchQuery
              ? `No shots match "${searchQuery}"`
              : "No shots in this category"}
          </p>
          {searchQuery && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearchQuery("")}
            >
              Clear search
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default ShotTemplates;
