import { useState, useRef } from "react";
import {
  Film,
  Plus,
  ChevronDown,
  ChevronRight,
  Camera,
  Edit,
  GripVertical,
  FileDown,
  Rows,
  Columns,
  FileText,
  Timer,
  Users,
  Clapperboard,
  Aperture,
  Eye,
  Printer,
  Download,
  List,
} from "lucide-react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "react-beautiful-dnd";
import jsPDF from "jspdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ShotTemplates from "./ShotTemplates";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Palette, Volume } from "lucide-react";

interface Scene {
  id: string;
  heading: string;
  location: string;
  timeOfDay: string;
  description: string;
  shots: Shot[];
  expanded?: boolean;
  scheduledTime?: string; // When this scene is planned to be shot
  estimatedDuration?: string; // How long it will take to shoot
  setupTime?: string; // How long for setup before shooting
  priority?: number; // Priority order (1 = highest)
  castMembers?: CastMember[]; // New field for cast tracking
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
  cameraDetails?: string;
  lighting?: string;
  actorPositions?: string;
  technicalNotes?: string;
  prepTime?: string;
  shotBudget?: string;
}

interface CastMember {
  id: string;
  name: string;
  character: string;
  notes?: string;
}

interface SceneManagerProps {
  scenes: Scene[];
  onScenesUpdate: (scenes: Scene[]) => void;
}

const SceneManager = ({
  scenes: initialScenes,
  onScenesUpdate,
}: SceneManagerProps) => {
  const [scenes, setScenes] = useState<Scene[]>(initialScenes);
  const [showTemplates, setShowTemplates] = useState(false);
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [shotGridCols, setShotGridCols] = useState(1);
  const [showScheduler, setShowScheduler] = useState(false);
  const [showShotList, setShowShotList] = useState(false);
  const [activeDepartment, setActiveDepartment] = useState<string>("camera");

  const handleExport = () => {
    setIsExporting(true);

    try {
      const pdf = new jsPDF("p", "pt", "letter");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 50;
      const contentWidth = pageWidth - margin * 2;

      // Title
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      pdf.text("SHOT BREAKDOWN", pageWidth / 2, margin, { align: "center" });

      // Date
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(12);
      const today = new Date().toLocaleDateString();
      pdf.text(`Generated on: ${today}`, pageWidth / 2, margin + 20, {
        align: "center",
      });

      let y = margin + 60;

      // Process each scene
      scenes.forEach((scene, sceneIndex) => {
        // Check if we need a new page
        if (y > pageHeight - 100) {
          pdf.addPage();
          y = margin;
        }

        // Scene header
        pdf.setFillColor(240, 240, 240);
        pdf.rect(margin, y - 15, contentWidth, 25, "F");

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(14);
        pdf.text(`SCENE ${sceneIndex + 1}: ${scene.heading}`, margin + 10, y);
        y += 25;

        // Scene details
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);
        pdf.text(
          `LOCATION: ${scene.location} | TIME: ${scene.timeOfDay}`,
          margin + 10,
          y,
        );
        y += 20;

        // Scene description
        if (scene.description) {
          pdf.setFont("helvetica", "italic");
          pdf.setFontSize(11);

          const splitDesc = pdf.splitTextToSize(
            scene.description,
            contentWidth - 20,
          );
          pdf.text(splitDesc, margin + 10, y);
          y += splitDesc.length * 15 + 10;
        }

        // Process shots for this scene
        if (scene.shots.length > 0) {
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(12);
          pdf.text(`SHOTS (${scene.shots.length}):`, margin + 10, y);
          y += 20;

          scene.shots.forEach((shot, shotIndex) => {
            // Check if we need a new page
            if (y > pageHeight - 120) {
              pdf.addPage();
              y = margin;
            }

            // Shot header
            pdf.setFillColor(250, 250, 250);
            pdf.rect(margin + 15, y - 15, contentWidth - 30, 22, "F");

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(12);
            pdf.text(
              `SHOT ${sceneIndex + 1}.${shotIndex + 1}: ${shot.name}`,
              margin + 25,
              y,
            );
            y += 25;

            // Shot details in two columns
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(10);

            pdf.text(`TYPE: ${shot.type}`, margin + 25, y);
            pdf.text(
              `ANGLE: ${shot.angle}`,
              margin + 25 + contentWidth / 2 - 30,
              y,
            );
            y += 15;

            pdf.text(`DURATION: ${shot.duration}`, margin + 25, y);
            pdf.text(
              `MOVEMENT: ${shot.movement}`,
              margin + 25 + contentWidth / 2 - 30,
              y,
            );
            y += 20;

            // Shot description
            if (shot.description) {
              pdf.setFont("helvetica", "italic");
              pdf.setFontSize(10);

              const splitShotDesc = pdf.splitTextToSize(
                `DESCRIPTION: ${shot.description}`,
                contentWidth - 60,
              );
              pdf.text(splitShotDesc, margin + 25, y);
              y += splitShotDesc.length * 15 + 15;
            } else {
              y += 10;
            }
          });
        } else {
          pdf.setFont("helvetica", "italic");
          pdf.setFontSize(11);
          pdf.text("No shots planned for this scene", margin + 15, y);
          y += 20;
        }

        y += 20; // Space between scenes
      });

      pdf.save("shot_breakdown.pdf");
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const reorder = (list, startIndex, endIndex) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
  };

  const onDragEnd = (result: DropResult) => {
    const { source, destination, type } = result;

    if (!destination) {
      return;
    }

    if (type === "scene") {
      const reorderedScenes = reorder(scenes, source.index, destination.index);
      updateScenes(reorderedScenes as Scene[]);
    } else if (type === "shot") {
      const sourceScene = scenes.find(
        (scene) => scene.id === source.droppableId,
      );
      const destScene = scenes.find(
        (scene) => scene.id === destination.droppableId,
      );

      if (sourceScene && destScene) {
        if (sourceScene === destScene) {
          const reorderedShots = reorder(
            sourceScene.shots,
            source.index,
            destination.index,
          );
          const newScenes = scenes.map((scene) =>
            scene.id === sourceScene.id
              ? { ...scene, shots: reorderedShots as Shot[] }
              : scene,
          );
          updateScenes(newScenes);
        } else {
          const sourceShots = Array.from(sourceScene.shots);
          const [removed] = sourceShots.splice(source.index, 1);
          const destShots = Array.from(destScene.shots);
          destShots.splice(destination.index, 0, removed);

          const newScenes = scenes.map((scene) => {
            if (scene.id === sourceScene.id) {
              return { ...scene, shots: sourceShots };
            }
            if (scene.id === destScene.id) {
              return { ...scene, shots: destShots };
            }
            return scene;
          });
          updateScenes(newScenes);
        }
      }
    }
  };

  const updateScenes = (newScenes: Scene[]) => {
    setScenes(newScenes);
    onScenesUpdate(newScenes);
  };

  const toggleScene = (sceneId: string) => {
    updateScenes(
      scenes.map((scene) =>
        scene.id === sceneId ? { ...scene, expanded: !scene.expanded } : scene,
      ),
    );
  };

  const addShotToScene = (sceneId: string, shotTemplate?: any) => {
    const newShot: Shot = {
      id: Date.now().toString(),
      name: shotTemplate?.name || "New Shot",
      type: shotTemplate?.type || "Medium Shot",
      duration: "3s",
      description: shotTemplate?.description || "",
      angle: "Eye Level",
      movement: "Static",
      templateImage: shotTemplate?.imageUrl,
      cameraDetails: "",
      lighting: "",
      actorPositions: "",
      technicalNotes: "",
      prepTime: "",
      shotBudget: "",
    };

    updateScenes(
      scenes.map((scene) =>
        scene.id === sceneId
          ? { ...scene, shots: [...scene.shots, newShot], expanded: true }
          : scene,
      ),
    );

    setShowTemplates(false);
    setActiveSceneId(null);
  };

  const handleTemplateSelect = (template: any, sceneId?: string) => {
    const targetSceneId = sceneId || activeSceneId;
    if (targetSceneId) {
      addShotToScene(targetSceneId, template);
    }
  };

  const updateShot = (
    sceneId: string,
    shotId: string,
    field: keyof Shot,
    value: string,
  ) => {
    updateScenes(
      scenes.map((scene) =>
        scene.id === sceneId
          ? {
              ...scene,
              shots: scene.shots.map((shot) =>
                shot.id === shotId ? { ...shot, [field]: value } : shot,
              ),
            }
          : scene,
      ),
    );
  };

  const deleteShot = (sceneId: string, shotId: string) => {
    updateScenes(
      scenes.map((scene) =>
        scene.id === sceneId
          ? {
              ...scene,
              shots: scene.shots.filter((shot) => shot.id !== shotId),
            }
          : scene,
      ),
    );
  };

  const addCastMember = (sceneId: string) => {
    const newCastMember: CastMember = {
      id: Date.now().toString(),
      name: "",
      character: "",
      notes: "",
    };

    updateScenes(
      scenes.map((scene) =>
        scene.id === sceneId
          ? {
              ...scene,
              castMembers: [...(scene.castMembers || []), newCastMember],
            }
          : scene,
      ),
    );
  };

  const updateCastMember = (
    sceneId: string,
    castMemberId: string,
    field: keyof CastMember,
    value: string,
  ) => {
    updateScenes(
      scenes.map((scene) =>
        scene.id === sceneId
          ? {
              ...scene,
              castMembers: (scene.castMembers || []).map((castMember) =>
                castMember.id === castMemberId
                  ? { ...castMember, [field]: value }
                  : castMember,
              ),
            }
          : scene,
      ),
    );
  };

  const deleteCastMember = (sceneId: string, castMemberId: string) => {
    updateScenes(
      scenes.map((scene) =>
        scene.id === sceneId
          ? {
              ...scene,
              castMembers: (scene.castMembers || []).filter(
                (castMember) => castMember.id !== castMemberId,
              ),
            }
          : scene,
      ),
    );
  };

  const updateSceneField = (
    sceneId: string,
    field: keyof Scene,
    value: any,
  ) => {
    updateScenes(
      scenes.map((scene) =>
        scene.id === sceneId ? { ...scene, [field]: value } : scene,
      ),
    );
  };

  const calculateTotalSceneDuration = (scene: Scene) => {
    // Sum up the durations of all shots plus setup time
    const setupTime = scene.setupTime ? parseInt(scene.setupTime, 10) || 0 : 0;

    // Just a rough estimate based on shots count if no specific times are provided
    const shotsDuration = scene.shots.reduce((total, shot) => {
      const minutes = shot.duration
        ? parseInt(shot.duration.replace(/[^\d]/g, ""), 10) || 0
        : 3;
      return total + minutes;
    }, 0);

    return setupTime + shotsDuration;
  };

  const suggestSchedule = () => {
    // Group scenes by location to minimize company moves
    const scenesByLocation = scenes.reduce(
      (grouped, scene) => {
        const location = scene.location || "Unknown";
        if (!grouped[location]) {
          grouped[location] = [];
        }
        grouped[location].push(scene);
        return grouped;
      },
      {} as Record<string, Scene[]>,
    );

    // Sort each location group by time of day (morning → night)
    const timeOrder = {
      MORNING: 0,
      DAWN: 1,
      DAY: 2,
      AFTERNOON: 3,
      DUSK: 4,
      EVENING: 5,
      NIGHT: 6,
    };

    Object.keys(scenesByLocation).forEach((location) => {
      scenesByLocation[location].sort((a, b) => {
        const timeA = a.timeOfDay?.toUpperCase() || "";
        const timeB = b.timeOfDay?.toUpperCase() || "";
        return (timeOrder[timeA] || 99) - (timeOrder[timeB] || 99);
      });
    });

    // Flatten the grouped scenes back into a schedule
    let scheduledScenes = Object.values(scenesByLocation).flat();

    // Set estimated durations and scheduled times
    const currentTime = new Date();
    currentTime.setHours(8, 0, 0, 0); // Start at 8:00 AM

    scheduledScenes = scheduledScenes.map((scene) => {
      const duration = calculateTotalSceneDuration(scene);
      const estimatedDuration = `${duration} min`;

      const hours = currentTime.getHours();
      const minutes = currentTime.getMinutes();
      const scheduledTime = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;

      // Move the current time forward
      currentTime.setMinutes(currentTime.getMinutes() + duration);

      return {
        ...scene,
        estimatedDuration,
        scheduledTime,
      };
    });

    updateScenes(scheduledScenes);
  };

  // Render the scheduling interface when shown
  const renderScheduler = () => {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Shooting Schedule</h2>
            <p className="text-muted-foreground">
              Plan your shooting day efficiently
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={suggestSchedule}
              className="gold-gradient text-background"
            >
              Suggest Optimal Schedule
            </Button>
            <Button variant="outline" onClick={() => setShowScheduler(false)}>
              Back to Shot List
            </Button>
          </div>
        </div>

        <div className="bg-secondary/20 rounded-lg p-4 mb-8">
          <h3 className="text-lg font-semibold mb-2">Scheduling Tips</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>Group scenes by location to minimize company moves</li>
            <li>Consider shooting all scenes with the same actors together</li>
            <li>Schedule exterior shots during optimal daylight hours</li>
            <li>Plan complex or effects-heavy shots when crew is fresh</li>
            <li>
              Allow buffer time between setups, especially for location changes
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-12 gap-2 bg-secondary/30 p-3 rounded-lg font-medium text-sm">
            <div className="col-span-1">#</div>
            <div className="col-span-2">Time</div>
            <div className="col-span-3">Scene</div>
            <div className="col-span-2">Duration</div>
            <div className="col-span-2">Setup</div>
            <div className="col-span-2">Priority</div>
          </div>

          {scenes.map((scene, index) => (
            <div
              key={scene.id}
              className="grid grid-cols-12 gap-2 bg-card p-3 rounded-lg text-sm border border-border"
            >
              <div className="col-span-1 flex items-center">
                <div className="w-6 h-6 gold-gradient rounded-full flex items-center justify-center text-background font-bold text-xs">
                  {index + 1}
                </div>
              </div>

              <div className="col-span-2">
                <Input
                  value={scene.scheduledTime || ""}
                  onChange={(e) =>
                    updateSceneField(scene.id, "scheduledTime", e.target.value)
                  }
                  placeholder="HH:MM"
                  className="text-sm"
                />
              </div>

              <div className="col-span-3 flex items-center font-medium">
                {scene.heading}
                <span className="ml-2 text-xs text-muted-foreground">
                  ({scene.shots.length} shots)
                </span>
              </div>

              <div className="col-span-2">
                <Input
                  value={scene.estimatedDuration || ""}
                  onChange={(e) =>
                    updateSceneField(
                      scene.id,
                      "estimatedDuration",
                      e.target.value,
                    )
                  }
                  placeholder="Minutes"
                  className="text-sm"
                />
              </div>

              <div className="col-span-2">
                <Input
                  value={scene.setupTime || ""}
                  onChange={(e) =>
                    updateSceneField(scene.id, "setupTime", e.target.value)
                  }
                  placeholder="Minutes"
                  className="text-sm"
                />
              </div>

              <div className="col-span-2">
                <select
                  value={scene.priority || 3}
                  onChange={(e) =>
                    updateSceneField(
                      scene.id,
                      "priority",
                      parseInt(e.target.value, 10),
                    )
                  }
                  className="w-full p-2 bg-input border border-border rounded-md text-sm"
                >
                  <option value={1}>High</option>
                  <option value={2}>Medium</option>
                  <option value={3}>Normal</option>
                  <option value={4}>Low</option>
                </select>
              </div>
            </div>
          ))}
        </div>

        {/* Timeline visualization */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Shooting Day Timeline</h3>
          <div className="relative h-20 bg-secondary/30 rounded-lg">
            {/* Time markers */}
            <div className="absolute top-0 left-0 right-0 flex justify-between px-4 text-xs text-muted-foreground">
              {Array.from({ length: 13 }).map((_, i) => (
                <div key={i} className="text-center">
                  <div className="h-2 border-l border-border"></div>
                  {(i + 8) % 12 === 0 ? "12" : (i + 8) % 12}:00
                  {i + 8 < 12 ? "am" : "pm"}
                </div>
              ))}
            </div>

            {/* Scene blocks */}
            {scenes.map((scene, index) => {
              // Calculate position based on scheduled time
              const [hours, minutes] = (scene.scheduledTime || "08:00")
                .split(":")
                .map(Number);
              const totalMinutes = hours * 60 + minutes - 8 * 60; // Minutes since 8am
              const position = (totalMinutes / (12 * 60)) * 100; // Position as percentage

              // Calculate width based on duration
              const duration = parseInt(scene.estimatedDuration || "30", 10);
              const width = (duration / (12 * 60)) * 100; // Width as percentage

              return (
                <div
                  key={scene.id}
                  className="absolute h-10 bottom-2 rounded-md gold-gradient text-background text-xs flex items-center justify-center overflow-hidden"
                  style={{
                    left: `${position}%`,
                    width: `${width}%`,
                    minWidth: "30px",
                  }}
                  title={`Scene ${index + 1}: ${scene.heading} (${scene.estimatedDuration || "?"} min)`}
                >
                  {index + 1}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Export department-specific shot list
  const exportDepartmentShotList = () => {
    setIsExporting(true);

    try {
      const pdf = new jsPDF("p", "pt", "letter");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 40;
      const contentWidth = pageWidth - margin * 2;

      // Title
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.text(
        `${activeDepartment.toUpperCase()} DEPARTMENT - SHOT LIST`,
        pageWidth / 2,
        margin,
        { align: "center" },
      );

      // Date
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      const today = new Date().toLocaleDateString();
      pdf.text(`Generated on: ${today}`, pageWidth / 2, margin + 20, {
        align: "center",
      });

      let y = margin + 50;

      // Get all shots from all scenes
      const allShots = scenes.flatMap((scene, sceneIndex) =>
        scene.shots.map((shot, shotIndex) => ({
          ...shot,
          sceneIndex,
          shotIndex,
          sceneHeading: scene.heading,
          sceneLocation: scene.location,
          sceneTimeOfDay: scene.timeOfDay,
        })),
      );

      // Filter shots based on department
      const departmentInfo: Record<string, string[]> = {
        camera: ["type", "angle", "movement", "cameraDetails"],
        lighting: ["lighting", "timeOfDay"],
        grip: ["movement", "cameraDetails"],
        art: ["location", "description"],
        sound: ["location", "description"],
        makeup: ["actorPositions", "description"],
      };

      const fields = departmentInfo[activeDepartment] || ["description"];

      // Add each shot to the PDF
      allShots.forEach((shot, index) => {
        // Scene info header
        pdf.setFillColor(240, 240, 240);
        pdf.rect(margin, y, contentWidth, 20, "F");

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(12);
        pdf.text(
          `SCENE ${shot.sceneIndex + 1}, SHOT ${shot.shotIndex + 1}: ${shot.name}`,
          margin + 10,
          y + 14,
        );
        y += 30;

        // Scene details
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.text(
          `Location: ${shot.sceneLocation} | Time: ${shot.sceneTimeOfDay}`,
          margin + 10,
          y,
        );
        y += 20;

        // Department-specific details
        fields.forEach((field) => {
          const label =
            field.charAt(0).toUpperCase() +
            field.slice(1).replace(/([A-Z])/g, " $1");
          let value = "";

          if (field === "timeOfDay") {
            value = shot.sceneTimeOfDay || "";
          } else if (field === "location") {
            value = shot.sceneLocation || "";
          } else {
            const rawValue = shot[field as keyof typeof shot];
            value =
              rawValue !== undefined && rawValue !== null
                ? String(rawValue)
                : "";
          }

          if (value) {
            pdf.setFont("helvetica", "bold");
            pdf.text(`${label}:`, margin + 10, y);
            pdf.setFont("helvetica", "normal");

            const splitValue = pdf.splitTextToSize(value, contentWidth - 100);
            pdf.text(splitValue, margin + 80, y);
            y += splitValue.length * 12 + 5;
          }
        });

        // Add space between shots
        y += 20;

        // Check if we need a new page
        if (y > pdf.internal.pageSize.getHeight() - 60) {
          pdf.addPage();
          y = margin + 20;
        }
      });

      pdf.save(`${activeDepartment}_shot_list.pdf`);
    } catch (error) {
      console.error("Error generating department shot list:", error);
    } finally {
      setIsExporting(false);
    }
  };

  // Render department-specific shot list view
  const renderShotList = () => {
    const departments = [
      { id: "camera", name: "Camera", icon: Camera },
      { id: "lighting", name: "Lighting", icon: Aperture },
      { id: "grip", name: "Grip", icon: Edit },
      { id: "art", name: "Art", icon: Palette },
      { id: "sound", name: "Sound", icon: Volume },
      { id: "makeup", name: "Makeup", icon: Users },
    ];

    // Get all shots from all scenes
    const allShots = scenes.flatMap((scene, sceneIndex) =>
      scene.shots.map((shot, shotIndex) => ({
        ...shot,
        sceneIndex,
        shotIndex,
        sceneHeading: scene.heading,
        sceneLocation: scene.location,
        sceneTimeOfDay: scene.timeOfDay,
      })),
    );

    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Department Shot Lists</h2>
            <p className="text-muted-foreground">
              Create targeted lists for each department
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={exportDepartmentShotList}
              disabled={isExporting}
              className="gold-gradient text-background"
            >
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? "Exporting..." : `Export ${activeDepartment} List`}
            </Button>
            <Button variant="outline" onClick={() => setShowShotList(false)}>
              <List className="w-4 h-4 mr-2" />
              Back to Shot Planning
            </Button>
          </div>
        </div>

        {/* Department tabs */}
        <div className="flex border-b border-border">
          {departments.map((dept) => (
            <button
              key={dept.id}
              className={`px-4 py-2 font-medium text-sm flex items-center gap-2 ${
                activeDepartment === dept.id
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveDepartment(dept.id)}
            >
              <dept.icon className="w-4 h-4" />
              {dept.name}
            </button>
          ))}
        </div>

        {/* Shot list for selected department */}
        <div className="space-y-4">
          {allShots.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-border rounded-lg">
              <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No shots found</h3>
              <p className="text-muted-foreground">
                Add shots to your scenes to generate department-specific shot
                lists
              </p>
            </div>
          ) : (
            allShots.map((shot, index) => (
              <div
                key={`${shot.sceneIndex}-${shot.id}`}
                className="border border-border rounded-lg overflow-hidden"
              >
                <div className="bg-secondary/30 p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 gold-gradient rounded-full flex items-center justify-center text-background font-bold text-sm">
                      {shot.sceneIndex + 1}.{shot.shotIndex + 1}
                    </div>
                    <div>
                      <h3 className="font-medium">{shot.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {shot.sceneHeading} • {shot.type} • {shot.angle}
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-primary/20 text-primary">
                    {shot.duration}
                  </div>
                </div>

                <div className="p-4 bg-card">
                  {/* Display info relevant to the selected department */}
                  {activeDepartment === "camera" && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Type
                          </p>
                          <p className="text-sm">{shot.type}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Angle
                          </p>
                          <p className="text-sm">{shot.angle}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Movement
                        </p>
                        <p className="text-sm">{shot.movement}</p>
                      </div>
                      {shot.cameraDetails && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Camera Setup
                          </p>
                          <p className="text-sm">{shot.cameraDetails}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeDepartment === "lighting" && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Time of Day
                          </p>
                          <p className="text-sm">{shot.sceneTimeOfDay}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Location
                          </p>
                          <p className="text-sm">{shot.sceneLocation}</p>
                        </div>
                      </div>
                      {shot.lighting && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Lighting Setup
                          </p>
                          <p className="text-sm">{shot.lighting}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Similar sections for other departments... */}

                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm">
                      {shot.description || "No additional notes"}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  if (showShotList) {
    return renderShotList();
  }

  if (showScheduler) {
    return renderScheduler();
  }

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
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="animate-fade-in-up">
            <h1 className="text-xl sm:text-2xl font-display font-semibold text-foreground tracking-tight">
              Scene & Shot Planning
            </h1>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Organise scenes and plan every shot
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              onClick={() => setShowShotList(true)}
              variant="outline"
              size="sm"
            >
              <Printer className="w-4 h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Department</span> Lists
            </Button>
            <Button
              onClick={() => setShowScheduler(true)}
              variant="outline"
              size="sm"
            >
              <Timer className="w-4 h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Shooting</span> Schedule
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  {shotGridCols > 1 ? (
                    <Columns className="w-4 h-4 mr-1 sm:mr-2" />
                  ) : (
                    <Rows className="w-4 h-4 mr-1 sm:mr-2" />
                  )}
                  <span className="hidden sm:inline">Layout</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setShotGridCols(1)}>
                  1 Column
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShotGridCols(2)}>
                  2 Columns
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShotGridCols(3)}>
                  3 Columns
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShotGridCols(4)}>
                  4 Columns
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              onClick={handleExport}
              disabled={isExporting}
              className="gold-gradient text-background"
              size="sm"
            >
              <FileText className="w-4 h-4 mr-1 sm:mr-2" />
              {isExporting ? "Exporting…" : "Export PDF"}
            </Button>
          </div>
        </div>

        <div id="storyboard">
          <Droppable droppableId="scenes" type="scene">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-4"
              >
                {scenes.map((scene, sceneIndex) => (
                  <Draggable
                    key={scene.id}
                    draggableId={scene.id}
                    index={sceneIndex}
                  >
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                      >
                        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm">
                          <CardHeader className="cursor-pointer hover:bg-secondary/20 transition-colors flex flex-row items-center justify-between">
                            <div
                              className="flex items-center gap-3"
                              onClick={() => toggleScene(scene.id)}
                            >
                              <GripVertical className="w-5 h-5 text-muted-foreground" />
                              {scene.expanded ? (
                                <ChevronDown className="w-5 h-5 text-primary" />
                              ) : (
                                <ChevronRight className="w-5 h-5 text-primary" />
                              )}
                              <div className="w-8 h-8 gold-gradient rounded-full flex items-center justify-center text-background font-bold text-sm">
                                {sceneIndex + 1}
                              </div>
                              <div>
                                <h3 className="text-lg font-semibold">
                                  {scene.heading}
                                </h3>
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
                          </CardHeader>

                          {scene.expanded && (
                            <CardContent className="space-y-4">
                              <div className="bg-secondary/30 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">
                                  Scene Details
                                </h4>
                                <p className="text-sm text-muted-foreground mb-2">
                                  <strong>Location:</strong> {scene.location} •{" "}
                                  <strong>Time:</strong> {scene.timeOfDay}
                                </p>
                                <p className="text-sm">{scene.description}</p>
                              </div>

                              {/* Cast Members */}
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-semibold flex items-center gap-2">
                                    <Users className="w-4 h-4" />
                                    Cast Members{" "}
                                    {scene.castMembers?.length
                                      ? `(${scene.castMembers.length})`
                                      : ""}
                                  </h4>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => addCastMember(scene.id)}
                                    className="text-xs"
                                  >
                                    <Plus className="w-3 h-3 mr-1" />
                                    Add Actor
                                  </Button>
                                </div>

                                {!scene.castMembers?.length ? (
                                  <div className="text-sm text-muted-foreground p-3 bg-secondary/10 rounded-md text-center">
                                    No cast members added yet
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    {scene.castMembers.map(
                                      (castMember, index) => (
                                        <div
                                          key={castMember.id}
                                          className="bg-secondary/10 p-3 rounded-md flex items-start gap-3"
                                        >
                                          <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center text-primary text-xs font-medium flex-shrink-0">
                                            {index + 1}
                                          </div>
                                          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                                            <Input
                                              value={castMember.name}
                                              onChange={(e) =>
                                                updateCastMember(
                                                  scene.id,
                                                  castMember.id,
                                                  "name",
                                                  e.target.value,
                                                )
                                              }
                                              placeholder="Actor name"
                                              className="text-sm"
                                            />
                                            <Input
                                              value={castMember.character}
                                              onChange={(e) =>
                                                updateCastMember(
                                                  scene.id,
                                                  castMember.id,
                                                  "character",
                                                  e.target.value,
                                                )
                                              }
                                              placeholder="Character name"
                                              className="text-sm"
                                            />
                                            <Input
                                              value={castMember.notes || ""}
                                              onChange={(e) =>
                                                updateCastMember(
                                                  scene.id,
                                                  castMember.id,
                                                  "notes",
                                                  e.target.value,
                                                )
                                              }
                                              placeholder="Notes (costume, makeup, etc.)"
                                              className="text-sm"
                                            />
                                          </div>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() =>
                                              deleteCastMember(
                                                scene.id,
                                                castMember.id,
                                              )
                                            }
                                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                          >
                                            ×
                                          </Button>
                                        </div>
                                      ),
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Shots for this scene */}
                              <div className="space-y-3">
                                <h4 className="font-semibold flex items-center gap-2">
                                  <Camera className="w-4 h-4" />
                                  Shots ({scene.shots.length})
                                </h4>
                                <Droppable droppableId={scene.id} type="shot">
                                  {(provided) => (
                                    <div
                                      {...provided.droppableProps}
                                      ref={provided.innerRef}
                                      className={`grid gap-4 grid-cols-1 ${
                                        shotGridCols === 2
                                          ? "md:grid-cols-2"
                                          : shotGridCols === 3
                                            ? "md:grid-cols-3"
                                            : shotGridCols === 4
                                              ? "md:grid-cols-4"
                                              : ""
                                      }`}
                                    >
                                      {scene.shots.map((shot, shotIndex) => (
                                        <Draggable
                                          key={shot.id}
                                          draggableId={shot.id}
                                          index={shotIndex}
                                        >
                                          {(provided) => (
                                            <div
                                              ref={provided.innerRef}
                                              {...provided.draggableProps}
                                              {...provided.dragHandleProps}
                                            >
                                              <Card className="bg-secondary/20 h-full">
                                                <CardContent className="p-4">
                                                  <div className="flex flex-col h-full">
                                                    {shot.templateImage && (
                                                      <div className="w-full h-32 rounded-lg overflow-hidden flex-shrink-0 mb-3">
                                                        <img
                                                          src={
                                                            shot.templateImage
                                                          }
                                                          alt={shot.name}
                                                          className="w-full h-full object-cover"
                                                        />
                                                      </div>
                                                    )}
                                                    <div className="flex-1 flex flex-col space-y-3">
                                                      <div className="flex items-center gap-2">
                                                        <GripVertical className="w-5 h-5 text-muted-foreground" />
                                                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-background text-xs font-bold flex-shrink-0">
                                                          {shotIndex + 1}
                                                        </div>
                                                        <Input
                                                          value={shot.name}
                                                          onChange={(e) =>
                                                            updateShot(
                                                              scene.id,
                                                              shot.id,
                                                              "name",
                                                              e.target.value,
                                                            )
                                                          }
                                                          className="flex-1 font-semibold"
                                                        />
                                                        <Button
                                                          size="sm"
                                                          variant="ghost"
                                                          onClick={() =>
                                                            deleteShot(
                                                              scene.id,
                                                              shot.id,
                                                            )
                                                          }
                                                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                        >
                                                          ×
                                                        </Button>
                                                      </div>
                                                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                                                        <select
                                                          value={shot.type}
                                                          onChange={(e) =>
                                                            updateShot(
                                                              scene.id,
                                                              shot.id,
                                                              "type",
                                                              e.target.value,
                                                            )
                                                          }
                                                          className="p-2 bg-input border border-border rounded-md text-sm"
                                                        >
                                                          <option value="Wide Shot">
                                                            Wide Shot
                                                          </option>
                                                          <option value="Medium Shot">
                                                            Medium Shot
                                                          </option>
                                                          <option value="Close-up">
                                                            Close-up
                                                          </option>
                                                          <option value="Extreme Close-up">
                                                            Extreme Close-up
                                                          </option>
                                                          <option value="Over Shoulder">
                                                            Over Shoulder
                                                          </option>
                                                          <option value="Two Shot">
                                                            Two Shot
                                                          </option>
                                                          <option value="Establishing Shot">
                                                            Establishing Shot
                                                          </option>
                                                          <option value="Point of View">
                                                            Point of View
                                                          </option>
                                                          <option value="Insert Shot">
                                                            Insert Shot
                                                          </option>
                                                          <option value="Cutaway">
                                                            Cutaway
                                                          </option>
                                                        </select>
                                                        <select
                                                          value={shot.angle}
                                                          onChange={(e) =>
                                                            updateShot(
                                                              scene.id,
                                                              shot.id,
                                                              "angle",
                                                              e.target.value,
                                                            )
                                                          }
                                                          className="p-2 bg-input border border-border rounded-md text-sm"
                                                        >
                                                          <option value="Eye Level">
                                                            Eye Level
                                                          </option>
                                                          <option value="High Angle">
                                                            High Angle
                                                          </option>
                                                          <option value="Low Angle">
                                                            Low Angle
                                                          </option>
                                                          <option value="Dutch Angle">
                                                            Dutch Angle
                                                          </option>
                                                          <option value="Overhead">
                                                            Overhead
                                                          </option>
                                                          <option value="Bird's Eye">
                                                            Bird's Eye
                                                          </option>
                                                          <option value="Worm's Eye">
                                                            Worm's Eye
                                                          </option>
                                                        </select>
                                                      </div>
                                                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                                                        <div className="flex items-center">
                                                          <Timer className="w-4 h-4 mr-2 text-muted-foreground" />
                                                          <Input
                                                            value={
                                                              shot.duration
                                                            }
                                                            onChange={(e) =>
                                                              updateShot(
                                                                scene.id,
                                                                shot.id,
                                                                "duration",
                                                                e.target.value,
                                                              )
                                                            }
                                                            placeholder="Duration"
                                                            className="text-sm"
                                                          />
                                                        </div>

                                                        <select
                                                          value={shot.movement}
                                                          onChange={(e) =>
                                                            updateShot(
                                                              scene.id,
                                                              shot.id,
                                                              "movement",
                                                              e.target.value,
                                                            )
                                                          }
                                                          className="p-2 bg-input border border-border rounded-md text-sm"
                                                        >
                                                          <option value="Static">
                                                            Static
                                                          </option>
                                                          <option value="Pan">
                                                            Pan
                                                          </option>
                                                          <option value="Tilt">
                                                            Tilt
                                                          </option>
                                                          <option value="Dolly In">
                                                            Dolly In
                                                          </option>
                                                          <option value="Dolly Out">
                                                            Dolly Out
                                                          </option>
                                                          <option value="Tracking">
                                                            Tracking
                                                          </option>
                                                          <option value="Handheld">
                                                            Handheld
                                                          </option>
                                                          <option value="Steadicam">
                                                            Steadicam
                                                          </option>
                                                          <option value="Crane">
                                                            Crane
                                                          </option>
                                                          <option value="Zoom">
                                                            Zoom
                                                          </option>
                                                        </select>
                                                      </div>

                                                      {/* Technical Details Accordion */}
                                                      <details className="bg-secondary/30 rounded-md p-2">
                                                        <summary className="cursor-pointer font-medium text-sm flex items-center">
                                                          <Clapperboard className="w-4 h-4 mr-2" />
                                                          Technical Details
                                                        </summary>
                                                        <div className="mt-2 space-y-2 pt-2 border-t border-border/50">
                                                          <div className="flex items-center">
                                                            <Camera className="w-4 h-4 mr-2 text-muted-foreground" />
                                                            <Input
                                                              value={
                                                                shot.cameraDetails ||
                                                                ""
                                                              }
                                                              onChange={(e) =>
                                                                updateShot(
                                                                  scene.id,
                                                                  shot.id,
                                                                  "cameraDetails",
                                                                  e.target
                                                                    .value,
                                                                )
                                                              }
                                                              placeholder="Camera, lens, settings..."
                                                              className="text-sm"
                                                            />
                                                          </div>

                                                          <div className="flex items-center">
                                                            <Aperture className="w-4 h-4 mr-2 text-muted-foreground" />
                                                            <Input
                                                              value={
                                                                shot.lighting ||
                                                                ""
                                                              }
                                                              onChange={(e) =>
                                                                updateShot(
                                                                  scene.id,
                                                                  shot.id,
                                                                  "lighting",
                                                                  e.target
                                                                    .value,
                                                                )
                                                              }
                                                              placeholder="Lighting setup..."
                                                              className="text-sm"
                                                            />
                                                          </div>

                                                          <div className="flex items-center">
                                                            <Users className="w-4 h-4 mr-2 text-muted-foreground" />
                                                            <Input
                                                              value={
                                                                shot.actorPositions ||
                                                                ""
                                                              }
                                                              onChange={(e) =>
                                                                updateShot(
                                                                  scene.id,
                                                                  shot.id,
                                                                  "actorPositions",
                                                                  e.target
                                                                    .value,
                                                                )
                                                              }
                                                              placeholder="Actor positions, blocking..."
                                                              className="text-sm"
                                                            />
                                                          </div>

                                                          <div className="flex items-center">
                                                            <Eye className="w-4 h-4 mr-2 text-muted-foreground" />
                                                            <Input
                                                              value={
                                                                shot.prepTime ||
                                                                ""
                                                              }
                                                              onChange={(e) =>
                                                                updateShot(
                                                                  scene.id,
                                                                  shot.id,
                                                                  "prepTime",
                                                                  e.target
                                                                    .value,
                                                                )
                                                              }
                                                              placeholder="Prep time..."
                                                              className="text-sm"
                                                            />
                                                          </div>
                                                        </div>
                                                      </details>

                                                      <Textarea
                                                        value={shot.description}
                                                        onChange={(e) =>
                                                          updateShot(
                                                            scene.id,
                                                            shot.id,
                                                            "description",
                                                            e.target.value,
                                                          )
                                                        }
                                                        placeholder="Shot description"
                                                        className="text-sm flex-1"
                                                        rows={3}
                                                      />
                                                    </div>
                                                  </div>
                                                </CardContent>
                                              </Card>
                                            </div>
                                          )}
                                        </Draggable>
                                      ))}
                                      {provided.placeholder}
                                    </div>
                                  )}
                                </Droppable>
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          {scenes.length === 0 && (
            <Card className="p-12 text-center border-dashed animate-fade-in-up">
              <Film className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                No scenes detected
              </h3>
              <p className="text-muted-foreground">
                Import a script to automatically detect scenes
              </p>
            </Card>
          )}
        </div>
      </div>
    </DragDropContext>
  );
};

export default SceneManager;
