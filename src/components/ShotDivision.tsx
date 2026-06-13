import { useState, useRef } from "react";
import { Camera, Plus, Trash2, Move, Clock, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { generateUUID } from "@/lib/uuid";

interface Shot {
  id: string;
  name: string;
  type: string;
  duration: string;
  description: string;
  angle: string;
  movement: string;
}

const ShotDivision = () => {
  const [shots, setShots] = useState<Shot[]>([
    {
      id: "1",
      name: "Opening Wide Shot",
      type: "Wide Shot",
      duration: "5s",
      description: "Establishing shot of the location",
      angle: "Eye Level",
      movement: "Static",
    },
    {
      id: "2",
      name: "Character Close-up",
      type: "Close-up",
      duration: "3s",
      description: "Emotional reaction shot",
      angle: "Slightly Low",
      movement: "Slow Zoom",
    },
  ]);

  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const dragCounter = useRef(0);

  const shotTypes = [
    "Wide Shot",
    "Medium Shot",
    "Close-up",
    "Extreme Close-up",
    "Over Shoulder",
    "POV",
    "Insert",
  ];
  const cameraAngles = [
    "Eye Level",
    "High Angle",
    "Low Angle",
    "Bird's Eye",
    "Worm's Eye",
  ];
  const movements = [
    "Static",
    "Pan",
    "Tilt",
    "Zoom",
    "Dolly",
    "Tracking",
    "Handheld",
  ];

  const addNewShot = () => {
    const newShot: Shot = {
      id: generateUUID(),
      name: `Shot ${shots.length + 1}`,
      type: "Medium Shot",
      duration: "3s",
      description: "",
      angle: "Eye Level",
      movement: "Static",
    };
    setShots([...shots, newShot]);
  };

  const updateShot = (id: string, field: keyof Shot, value: string) => {
    setShots(
      shots.map((shot) =>
        shot.id === id ? { ...shot, [field]: value } : shot,
      ),
    );
  };

  const deleteShot = (id: string) => {
    setShots(shots.filter((shot) => shot.id !== id));
  };

  const handleDragStart = (e: React.DragEvent, shotId: string) => {
    setDraggedItem(shotId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedItem || draggedItem === targetId) return;

    const draggedIndex = shots.findIndex((shot) => shot.id === draggedItem);
    const targetIndex = shots.findIndex((shot) => shot.id === targetId);

    const newShots = [...shots];
    const [draggedShot] = newShots.splice(draggedIndex, 1);
    newShots.splice(targetIndex, 0, draggedShot);

    setShots(newShots);
    setDraggedItem(null);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="animate-fade-in-up">
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <Camera className="w-8 h-8" />
            Shot Division
          </h1>
          <p className="text-muted-foreground mt-2">
            Plan and organize your shots with precision
          </p>
        </div>

        <Button
          onClick={addNewShot}
          className="gold-gradient text-background hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Shot
        </Button>
      </div>

      {/* Shot Templates */}
      <Card className="animate-fade-in-up bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Video className="w-5 h-5 text-primary" />
            Quick Templates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {shotTypes.map((type) => (
              <Button
                key={type}
                variant="outline"
                size="sm"
                onClick={() => {
                  const newShot: Shot = {
                    id: generateUUID(),
                    name: type,
                    type,
                    duration: "3s",
                    description: `${type} template`,
                    angle: "Eye Level",
                    movement: "Static",
                  };
                  setShots([...shots, newShot]);
                }}
                className="hover:bg-primary/10 hover:text-primary hover:border-primary/50"
              >
                {type}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Shots List */}
      <div className="space-y-4">
        {shots.map((shot, index) => (
          <Card
            key={shot.id}
            draggable
            onDragStart={(e) => handleDragStart(e, shot.id)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, shot.id)}
            className={`transition-all duration-200 hover:shadow-lg cursor-move animate-fade-in-up bg-card/80 backdrop-blur-sm ${
              draggedItem === shot.id ? "opacity-50 scale-95" : ""
            }`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 gold-gradient rounded-full flex items-center justify-center text-background font-bold text-sm">
                    {index + 1}
                  </div>
                  <Input
                    value={shot.name}
                    onChange={(e) =>
                      updateShot(shot.id, "name", e.target.value)
                    }
                    className="font-semibold text-lg border-none bg-transparent p-0 focus-visible:ring-0"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Move className="w-4 h-4 text-muted-foreground" />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteShot(shot.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Shot Type
                  </label>
                  <select
                    value={shot.type}
                    onChange={(e) =>
                      updateShot(shot.id, "type", e.target.value)
                    }
                    className="w-full mt-1 p-2 bg-input border border-border rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {shotTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Camera Angle
                  </label>
                  <select
                    value={shot.angle}
                    onChange={(e) =>
                      updateShot(shot.id, "angle", e.target.value)
                    }
                    className="w-full mt-1 p-2 bg-input border border-border rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {cameraAngles.map((angle) => (
                      <option key={angle} value={angle}>
                        {angle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Movement
                  </label>
                  <select
                    value={shot.movement}
                    onChange={(e) =>
                      updateShot(shot.id, "movement", e.target.value)
                    }
                    className="w-full mt-1 p-2 bg-input border border-border rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {movements.map((movement) => (
                      <option key={movement} value={movement}>
                        {movement}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-1">
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Duration
                  </label>
                  <Input
                    value={shot.duration}
                    onChange={(e) =>
                      updateShot(shot.id, "duration", e.target.value)
                    }
                    className="mt-1"
                    placeholder="3s"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="text-sm font-medium text-muted-foreground">
                    Description
                  </label>
                  <Textarea
                    value={shot.description}
                    onChange={(e) =>
                      updateShot(shot.id, "description", e.target.value)
                    }
                    className="mt-1 resize-none"
                    rows={2}
                    placeholder="Describe the shot details..."
                  />
                </div>
              </div>

              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary" className="text-xs">
                  {shot.type}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {shot.angle}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {shot.movement}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {shot.duration}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}

        {shots.length === 0 && (
          <Card className="p-12 text-center border-dashed animate-fade-in-up">
            <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              No shots yet
            </h3>
            <p className="text-muted-foreground mb-4">
              Start planning your sequence by adding your first shot
            </p>
            <Button
              onClick={addNewShot}
              className="gold-gradient text-background"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Shot
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ShotDivision;
