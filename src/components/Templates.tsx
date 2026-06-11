import { useState } from "react";
import { FileText, Download, Star, Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  shots: number;
  duration: string;
  rating: number;
  downloads: number;
  preview: string[];
}

const Templates = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const templates: Template[] = [
    {
      id: "1",
      name: "Action Sequence",
      category: "Action",
      description:
        "High-energy action sequence with dynamic camera movements and quick cuts",
      shots: 12,
      duration: "45s",
      rating: 4.8,
      downloads: 1234,
      preview: [
        "Wide establishing",
        "Medium action",
        "Close-up reaction",
        "Wide impact",
      ],
    },
    {
      id: "2",
      name: "Dialogue Scene",
      category: "Drama",
      description:
        "Professional dialogue coverage with over-shoulder shots and reaction shots",
      shots: 8,
      duration: "2m 30s",
      rating: 4.9,
      downloads: 2145,
      preview: [
        "Wide two-shot",
        "Over shoulder A",
        "Over shoulder B",
        "Close-up reaction",
      ],
    },
    {
      id: "3",
      name: "Horror Build-up",
      category: "Horror",
      description:
        "Tension-building sequence with strategic camera angles and pacing",
      shots: 15,
      duration: "1m 15s",
      rating: 4.7,
      downloads: 892,
      preview: [
        "Wide calm",
        "Medium approach",
        "Close-up fear",
        "Extreme close-up",
      ],
    },
    {
      id: "4",
      name: "Romantic Montage",
      category: "Romance",
      description:
        "Emotional romantic sequence with beautiful framing and smooth transitions",
      shots: 10,
      duration: "2m",
      rating: 4.6,
      downloads: 756,
      preview: [
        "Wide romantic",
        "Medium intimate",
        "Close-up emotional",
        "Detail shots",
      ],
    },
    {
      id: "5",
      name: "Chase Sequence",
      category: "Action",
      description: "Fast-paced chase with dynamic angles and movement",
      shots: 18,
      duration: "3m",
      rating: 4.8,
      downloads: 1543,
      preview: ["Wide start", "Tracking shot", "POV running", "Medium pursuit"],
    },
    {
      id: "6",
      name: "Interview Setup",
      category: "Documentary",
      description: "Professional interview coverage with multiple angles",
      shots: 6,
      duration: "5m",
      rating: 4.9,
      downloads: 3421,
      preview: [
        "Wide interview",
        "Medium subject",
        "Medium interviewer",
        "Close-up reactions",
      ],
    },
  ];

  const categories = [
    "all",
    "Action",
    "Drama",
    "Horror",
    "Romance",
    "Documentary",
  ];

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
          <FileText className="w-8 h-8" />
          Template Library
        </h1>
        <p className="text-muted-foreground mt-2">
          Professional shot sequences and storyboard templates
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="animate-fade-in-up bg-card/50 backdrop-blur-sm">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-input/50"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={
                    selectedCategory === category ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={
                    selectedCategory === category
                      ? "gold-gradient text-background"
                      : "hover:bg-primary/10"
                  }
                >
                  {category === "all" ? "All Categories" : category}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template, index) => (
          <Card
            key={template.id}
            className="animate-fade-in-up bg-card/80 backdrop-blur-sm hover:shadow-lg transition-all duration-200 group cursor-pointer"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg group-hover:text-primary transition-colors">
                    {template.name}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-xs">
                      {template.category}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                      {template.rating}
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Download className="w-3 h-3" />
                    {template.downloads}
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-2">
                {template.description}
              </p>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Shots:</span>
                  <span className="ml-2 font-medium">{template.shots}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="ml-2 font-medium">{template.duration}</span>
                </div>
              </div>

              {/* Preview */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-muted-foreground">
                  Shot Preview:
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {template.preview.map((shot, idx) => (
                    <div
                      key={idx}
                      className="text-xs bg-secondary/50 px-2 py-1 rounded truncate"
                    >
                      {shot}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  className="flex-1 gold-gradient text-background hover:opacity-90"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Use Template
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="hover:bg-primary/10"
                >
                  <Eye className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <Card className="p-12 text-center border-dashed animate-fade-in-up">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">
            No templates found
          </h3>
          <p className="text-muted-foreground mb-4">
            Try adjusting your search or category filter
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("all");
            }}
          >
            Clear Filters
          </Button>
        </Card>
      )}
    </div>
  );
};

export default Templates;
