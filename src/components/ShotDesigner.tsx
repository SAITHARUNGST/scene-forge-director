import { useState, useRef, useEffect, useCallback } from "react";
import {
  Aperture,
  Camera,
  Eye,
  Users,
  Film,
  Download,
  Grid,
  Move,
  RotateCw,
  Save,
  Plus,
  Trash2,
  ChevronsUpDown,
  Copy,
  CornerDownRight,
  Layers,
  ArrowUpDown,
  Undo,
  Redo,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { type Scene, type Shot } from "@/types/schema";
import { saveComposition, getCompositionByShotId } from "@/lib/db";
import { useToast } from "@/components/ui/use-toast";

interface ShotDesignerProps {
  scenes: Scene[];
  onScenesUpdate: (scenes: Scene[]) => void;
}

interface CameraSetup {
  id: string;
  name: string;
  type: string;
  position: { x: number; y: number };
  rotation: number;
  focalLength: number;
  aperture: number;
}

interface Actor {
  id: string;
  name: string;
  position: { x: number; y: number };
  rotation: number;
  color: string;
}

interface Prop {
  id: string;
  name: string;
  type: string;
  position: { x: number; y: number };
  rotation: number;
  width: number;
  height: number;
}

interface ShotComposition {
  id: string;
  name: string;
  cameras: CameraSetup[];
  actors: Actor[];
  props: Prop[];
  notes: string;
  sceneId: string;
  shotId: string;
}

const ShotDesigner = ({ scenes, onScenesUpdate }: ShotDesignerProps) => {
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [selectedShotId, setSelectedShotId] = useState<string | null>(null);
  const [compositions, setCompositions] = useState<ShotComposition[]>([]);
  const [currentComposition, setCurrentComposition] =
    useState<ShotComposition | null>(null);
  const [tool, setTool] = useState<"camera" | "actor" | "prop" | "move">(
    "camera",
  );
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasScale, setCanvasScale] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<string>("camera");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStartPos, setDragStartPos] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [gridSnap, setGridSnap] = useState<boolean>(false);
  const [gridSize, setGridSize] = useState<number>(25);
  const [snapAngle, setSnapAngle] = useState<boolean>(false);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [history, setHistory] = useState<ShotComposition[]>([]);
  const [clipboardItem, setClipboardItem] = useState<any>(null);
  const [showRulers, setShowRulers] = useState<boolean>(true);
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const { toast } = useToast();

  // Camera presets
  const cameraTypes = [
    { id: "arri-alexa", name: "ARRI Alexa" },
    { id: "red-gemini", name: "RED Gemini" },
    { id: "sony-fx9", name: "Sony FX9" },
    { id: "canon-c300", name: "Canon C300" },
    { id: "blackmagic-ursa", name: "Blackmagic URSA" },
  ];

  // Lens presets
  const lensPresets = [
    { focalLength: 18, name: "18mm (Ultra Wide)" },
    { focalLength: 24, name: "24mm (Wide)" },
    { focalLength: 35, name: "35mm (Moderate Wide)" },
    { focalLength: 50, name: "50mm (Standard)" },
    { focalLength: 85, name: "85mm (Portrait)" },
    { focalLength: 135, name: "135mm (Telephoto)" },
  ];

  // Props presets
  const propTypes = [
    { id: "table", name: "Table", width: 100, height: 60, shape: "rect" },
    { id: "chair", name: "Chair", width: 40, height: 40, shape: "chair" },
    { id: "door", name: "Door", width: 80, height: 10, shape: "door" },
    { id: "window", name: "Window", width: 70, height: 10, shape: "window" },
    { id: "bed", name: "Bed", width: 120, height: 80, shape: "rect" },
    { id: "desk", name: "Desk", width: 90, height: 50, shape: "rect" },
    { id: "sofa", name: "Sofa", width: 110, height: 45, shape: "sofa" },
    { id: "plant", name: "Plant", width: 30, height: 30, shape: "plant" },
    {
      id: "bookshelf",
      name: "Bookshelf",
      width: 100,
      height: 30,
      shape: "bookshelf",
    },
    { id: "tv", name: "TV", width: 80, height: 5, shape: "tv" },
  ];

  useEffect(() => {
    if (scenes.length > 0 && !selectedSceneId) {
      setSelectedSceneId(scenes[0].id);
    }
  }, [scenes, selectedSceneId]);

  useEffect(() => {
    if (selectedSceneId) {
      const scene = scenes.find((s) => s.id === selectedSceneId);
      if (scene && scene.shots.length > 0 && !selectedShotId) {
        setSelectedShotId(scene.shots[0].id);
      }
    }
  }, [selectedSceneId, scenes, selectedShotId]);

  const loadComposition = useCallback(
    async (shotId: string) => {
      try {
        // First check if we have it in local state
        const existingComp = compositions.find(
          (comp) => comp.sceneId === selectedSceneId && comp.shotId === shotId,
        );

        if (existingComp) {
          setCurrentComposition(existingComp);
          return;
        }

        // Try to load from IndexedDB
        const dbComposition = await getCompositionByShotId(shotId);

        if (dbComposition) {
          // Add to local state
          setCompositions((prev) => [...prev, dbComposition]);
          setCurrentComposition(dbComposition);
        } else {
          // Create a new composition
          createNewComposition(shotId);
        }
      } catch (error) {
        console.error("Error loading composition:", error);
        createNewComposition(shotId);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [compositions, selectedSceneId],
  );

  useEffect(() => {
    if (selectedShotId && selectedSceneId) {
      loadComposition(selectedShotId);
    }
  }, [selectedShotId, selectedSceneId, loadComposition]);

  const createNewComposition = useCallback(
    (shotId: string) => {
      if (!selectedSceneId) return;

      const newComp: ShotComposition = {
        id: Date.now().toString(),
        name: `Composition for Shot ${shotId}`,
        cameras: [
          {
            id: Date.now().toString(),
            name: "Main Camera",
            type: "arri-alexa",
            position: { x: 400, y: 300 },
            rotation: 0,
            focalLength: 50,
            aperture: 2.8,
          },
        ],
        actors: [],
        props: [],
        notes: "",
        sceneId: selectedSceneId,
        shotId: shotId,
      };

      setCompositions((prev) => [...prev, newComp]);
      setCurrentComposition(newComp);

      // Initialize history
      setHistory([JSON.parse(JSON.stringify(newComp))]);
      setHistoryIndex(0);
    },
    [selectedSceneId],
  );

  const renderCanvas = useCallback(() => {
    if (!canvasRef.current || !currentComposition) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw rulers if enabled
    if (showRulers) {
      ctx.fillStyle = "#1f293733";
      ctx.fillRect(0, 0, canvas.width, 20); // Top ruler
      ctx.fillRect(0, 0, 20, canvas.height); // Left ruler

      // Draw ruler markings
      ctx.font = "10px sans-serif";
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";

      // Top ruler markings
      for (let x = 0; x < canvas.width; x += gridSize) {
        if (x % (gridSize * 4) === 0) {
          ctx.fillRect(x, 0, 1, 10);
          ctx.fillText(x.toString(), x, 18);
        } else {
          ctx.fillRect(x, 0, 1, 5);
        }
      }

      // Left ruler markings
      ctx.textAlign = "right";
      for (let y = 0; y < canvas.height; y += gridSize) {
        if (y % (gridSize * 4) === 0) {
          ctx.fillRect(0, y, 10, 1);
          ctx.fillText(y.toString(), 18, y + 4);
        } else {
          ctx.fillRect(0, y, 5, 1);
        }
      }
    }

    // Draw grid if enabled
    if (showGrid) {
      ctx.strokeStyle = "#cccccc33";
      ctx.lineWidth = 1;

      // Draw vertical lines
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // Draw horizontal lines
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    // Draw props
    currentComposition.props.forEach((prop) => {
      ctx.save();
      ctx.translate(prop.position.x, prop.position.y);
      ctx.rotate((prop.rotation * Math.PI) / 180);

      const isSelected = selectedElementId === prop.id;
      const propType =
        propTypes.find((p) => p.id === prop.type) || propTypes[0];
      const shape = propType?.shape || "rect";

      // Draw different shapes based on prop type
      switch (shape) {
        case "rect":
          // Standard rectangular shape
          ctx.fillStyle = "#6b7280";
          ctx.fillRect(
            -prop.width / 2,
            -prop.height / 2,
            prop.width,
            prop.height,
          );
          break;

        case "chair":
          // Chair shape
          ctx.fillStyle = "#6b7280";
          // Chair seat
          ctx.fillRect(
            -prop.width / 2,
            -prop.height / 2,
            prop.width,
            prop.height,
          );
          // Chair back
          ctx.fillRect(-prop.width / 2, -prop.height / 2 - 20, prop.width, 10);
          break;

        case "door":
          // Door shape
          ctx.fillStyle = "#6b7280";
          ctx.fillRect(
            -prop.width / 2,
            -prop.height / 2,
            prop.width,
            prop.height,
          );
          // Door swing arc
          ctx.beginPath();
          ctx.arc(
            -prop.width / 2,
            -prop.height / 2,
            prop.width,
            0,
            Math.PI / 2,
          );
          ctx.strokeStyle = "#4b5563";
          ctx.stroke();
          break;

        case "window":
          // Window shape
          ctx.fillStyle = "#6b7280";
          ctx.fillRect(
            -prop.width / 2,
            -prop.height / 2,
            prop.width,
            prop.height,
          );
          // Window panes
          ctx.strokeStyle = "#4b5563";
          ctx.beginPath();
          ctx.moveTo(-prop.width / 2 + prop.width / 2, -prop.height / 2);
          ctx.lineTo(
            -prop.width / 2 + prop.width / 2,
            -prop.height / 2 + prop.height,
          );
          ctx.stroke();
          break;

        case "sofa":
          // Sofa shape
          ctx.fillStyle = "#6b7280";
          // Sofa base
          ctx.fillRect(
            -prop.width / 2,
            -prop.height / 2,
            prop.width,
            prop.height,
          );
          // Sofa back
          ctx.fillRect(-prop.width / 2, -prop.height / 2 - 15, prop.width, 10);
          // Sofa arms
          ctx.fillRect(-prop.width / 2 - 10, -prop.height / 2, 10, prop.height);
          ctx.fillRect(prop.width / 2, -prop.height / 2, 10, prop.height);
          break;

        case "plant":
          // Plant shape
          ctx.fillStyle = "#6b7280";
          // Pot
          ctx.fillRect(
            -prop.width / 3,
            -prop.height / 2,
            prop.width / 1.5,
            prop.height / 3,
          );
          // Plant
          ctx.beginPath();
          ctx.arc(0, -prop.height / 4, prop.width / 2, 0, Math.PI * 2);
          ctx.fillStyle = "#4ade80";
          ctx.fill();
          break;

        case "bookshelf":
          // Bookshelf shape
          ctx.fillStyle = "#6b7280";
          ctx.fillRect(
            -prop.width / 2,
            -prop.height / 2,
            prop.width,
            prop.height,
          );
          // Shelves
          ctx.fillStyle = "#4b5563";
          for (let i = 1; i < 3; i++) {
            ctx.fillRect(
              -prop.width / 2,
              -prop.height / 2 + (prop.height * i) / 3,
              prop.width,
              2,
            );
          }
          break;

        case "tv":
          // TV shape
          ctx.fillStyle = "#1f2937";
          // TV screen
          ctx.fillRect(-prop.width / 2, -prop.height / 2 - 30, prop.width, 30);
          // TV stand
          ctx.fillStyle = "#6b7280";
          ctx.fillRect(
            -prop.width / 4,
            -prop.height / 2,
            prop.width / 2,
            prop.height,
          );
          break;

        default:
          // Default rectangular shape
          ctx.fillStyle = "#6b7280";
          ctx.fillRect(
            -prop.width / 2,
            -prop.height / 2,
            prop.width,
            prop.height,
          );
      }

      // Draw outline
      ctx.strokeStyle = isSelected ? "#fbbf24" : "#4b5563";
      ctx.lineWidth = isSelected ? 3 : 1;
      ctx.strokeRect(
        -prop.width / 2,
        -prop.height / 2,
        prop.width,
        prop.height,
      );

      // Draw name
      ctx.fillStyle = "#ffffff";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(prop.name, 0, 0);

      // If selected, draw move handles
      if (isSelected && tool === "move") {
        // Draw rotation handle
        ctx.beginPath();
        ctx.moveTo(0, -prop.height / 2 - 15);
        ctx.lineTo(0, -prop.height / 2 - 5);
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw circle at the end of the rotation handle
        ctx.beginPath();
        ctx.arc(0, -prop.height / 2 - 20, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#fbbf24";
        ctx.fill();

        // Draw resize handles
        const handlePositions = [
          { x: -prop.width / 2, y: -prop.height / 2 }, // Top-left
          { x: prop.width / 2, y: -prop.height / 2 }, // Top-right
          { x: prop.width / 2, y: prop.height / 2 }, // Bottom-right
          { x: -prop.width / 2, y: prop.height / 2 }, // Bottom-left
        ];

        handlePositions.forEach((pos) => {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#3b82f6";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      ctx.restore();
    });

    // Draw actors
    currentComposition.actors.forEach((actor) => {
      ctx.save();
      ctx.translate(actor.position.x, actor.position.y);
      ctx.rotate((actor.rotation * Math.PI) / 180);

      const isSelected = selectedElementId === actor.id;

      // Draw actor circle
      ctx.fillStyle = actor.color;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();

      // Draw direction indicator
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -30);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw name
      ctx.fillStyle = "#ffffff";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(actor.name, 0, 35);

      // Draw selection indicator
      if (isSelected) {
        // Outer selection ring
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.stroke();

        // If in move mode, add rotation handle
        if (tool === "move") {
          // Draw rotation handle
          ctx.beginPath();
          ctx.moveTo(0, -35);
          ctx.lineTo(0, -45);
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Draw circle at the end of the rotation handle
          ctx.beginPath();
          ctx.arc(0, -50, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#fbbf24";
          ctx.fill();

          // Draw move arrows
          const arrowSize = 8;

          // Draw four directional arrows
          [
            [0, -30],
            [30, 0],
            [0, 30],
            [-30, 0],
          ].forEach(([x, y]) => {
            ctx.beginPath();
            ctx.moveTo(x, y);

            if (y === 0) {
              // Horizontal arrows
              ctx.lineTo(x + Math.sign(x) * arrowSize, y - arrowSize);
              ctx.moveTo(x, y);
              ctx.lineTo(x + Math.sign(x) * arrowSize, y + arrowSize);
            } else {
              // Vertical arrows
              ctx.lineTo(x - arrowSize, y + Math.sign(y) * arrowSize);
              ctx.moveTo(x, y);
              ctx.lineTo(x + arrowSize, y + Math.sign(y) * arrowSize);
            }

            ctx.strokeStyle = "#3b82f6";
            ctx.lineWidth = 2;
            ctx.stroke();
          });
        }
      }

      ctx.restore();
    });

    // Draw cameras
    currentComposition.cameras.forEach((camera) => {
      ctx.save();
      ctx.translate(camera.position.x, camera.position.y);
      ctx.rotate((camera.rotation * Math.PI) / 180);

      const isSelected = selectedElementId === camera.id;

      // Draw camera body
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(-20, -15, 40, 30);

      // Draw lens
      ctx.fillStyle = "#4b5563";
      ctx.fillRect(20, -10, 15, 20);

      // Draw field of view
      const fovWidth = 600; // Max width of FOV
      const fovAngle = Math.max(10, 70 - camera.focalLength / 3); // Wider FOV for shorter focal length

      ctx.beginPath();
      ctx.moveTo(35, 0);
      ctx.lineTo(
        35 + fovWidth,
        -Math.tan((fovAngle * Math.PI) / 180) * fovWidth,
      );
      ctx.lineTo(
        35 + fovWidth,
        Math.tan((fovAngle * Math.PI) / 180) * fovWidth,
      );
      ctx.closePath();
      ctx.fillStyle = "rgba(59, 130, 246, 0.1)";
      ctx.fill();
      ctx.strokeStyle = "rgba(59, 130, 246, 0.5)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw name
      ctx.fillStyle = "#ffffff";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(camera.name, 0, -25);

      // Draw focal length
      ctx.fillStyle = "#d1d5db";
      ctx.font = "10px sans-serif";
      ctx.fillText(`${camera.focalLength}mm`, 0, 50);

      // Draw selection indicator
      if (isSelected) {
        ctx.beginPath();
        ctx.rect(-25, -20, 65, 40);
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.stroke();

        // If in move mode, add movement indicators
        if (tool === "move") {
          // Draw rotation handle
          ctx.beginPath();
          ctx.moveTo(0, -25);
          ctx.lineTo(0, -35);
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Draw circle at the end of the rotation handle
          ctx.beginPath();
          ctx.arc(0, -40, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#fbbf24";
          ctx.fill();

          // Draw focal length adjustment handle
          ctx.beginPath();
          ctx.moveTo(40, 0);
          ctx.lineTo(60, 0);
          ctx.strokeStyle = "#3b82f6";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Draw circle at the end of the focal length handle
          ctx.beginPath();
          ctx.arc(65, 0, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#3b82f6";
          ctx.fill();

          // Draw text for what the handle does
          ctx.fillStyle = "#ffffff";
          ctx.font = "10px sans-serif";
          ctx.fillText("Focal Length", 65, -10);
        }
      }

      ctx.restore();
    });

    // If dragging, show cursor position and coordinates
    if (isDragging && selectedElementId) {
      const selectedElement = getSelectedElement();
      if (selectedElement) {
        const element = selectedElement.element as any;
        const x = element.position.x;
        const y = element.position.y;

        // Draw coordinates
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        ctx.font = "12px monospace";
        ctx.textAlign = "left";

        const coordsText = `X: ${Math.round(x)}, Y: ${Math.round(y)}`;

        // Text outline effect
        ctx.strokeText(coordsText, x + 30, y - 30);
        ctx.fillText(coordsText, x + 30, y - 30);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    canvasRef,
    currentComposition,
    showGrid,
    gridSize,
    showRulers,
    canvasScale,
    selectedElementId,
  ]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !currentComposition) return;

    // If drag just ended, don't process as a click
    if (isDragging) {
      return;
    }

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale;
    const y = (e.clientY - rect.top) / canvasScale;

    // We're adding a new element
    if (tool === "camera") {
      const newCamera: CameraSetup = {
        id: Date.now().toString(),
        name: `Camera ${currentComposition.cameras.length + 1}`,
        type: "arri-alexa",
        position: { x, y },
        rotation: 0,
        focalLength: 50,
        aperture: 2.8,
      };

      // Apply grid snapping if enabled
      if (gridSnap) {
        newCamera.position.x =
          Math.round(newCamera.position.x / gridSize) * gridSize;
        newCamera.position.y =
          Math.round(newCamera.position.y / gridSize) * gridSize;
      }

      const updatedComposition = {
        ...currentComposition,
        cameras: [...currentComposition.cameras, newCamera],
      };

      // Add to history
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(JSON.parse(JSON.stringify(updatedComposition)));
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);

      updateComposition(updatedComposition);
      setSelectedElementId(newCamera.id);
      setActiveTab("camera");
    } else if (tool === "actor") {
      const colors = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"];
      const newActor: Actor = {
        id: Date.now().toString(),
        name: `Actor ${currentComposition.actors.length + 1}`,
        position: { x, y },
        rotation: 0,
        color: colors[currentComposition.actors.length % colors.length],
      };

      // Apply grid snapping if enabled
      if (gridSnap) {
        newActor.position.x =
          Math.round(newActor.position.x / gridSize) * gridSize;
        newActor.position.y =
          Math.round(newActor.position.y / gridSize) * gridSize;
      }

      const updatedComposition = {
        ...currentComposition,
        actors: [...currentComposition.actors, newActor],
      };

      // Add to history
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(JSON.parse(JSON.stringify(updatedComposition)));
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);

      updateComposition(updatedComposition);
      setSelectedElementId(newActor.id);
      setActiveTab("actor");
    } else if (tool === "prop") {
      // Find the default prop type
      const propType = propTypes.find((p) => p.id === "table") || propTypes[0];

      const newProp: Prop = {
        id: Date.now().toString(),
        name: propType.name,
        type: propType.id,
        position: { x, y },
        rotation: 0,
        width: propType.width,
        height: propType.height,
      };

      // Apply grid snapping if enabled
      if (gridSnap) {
        newProp.position.x =
          Math.round(newProp.position.x / gridSize) * gridSize;
        newProp.position.y =
          Math.round(newProp.position.y / gridSize) * gridSize;
      }

      const updatedComposition = {
        ...currentComposition,
        props: [...currentComposition.props, newProp],
      };

      // Add to history
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(JSON.parse(JSON.stringify(updatedComposition)));
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);

      updateComposition(updatedComposition);
      setSelectedElementId(newProp.id);
      setActiveTab("prop");
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !currentComposition) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale;
    const y = (e.clientY - rect.top) / canvasScale;

    console.log("Mouse down at:", x, y);

    // First check if we clicked on any text labels
    // Actor text labels
    for (let i = currentComposition.actors.length - 1; i >= 0; i--) {
      const actor = currentComposition.actors[i];
      // Text appears below the actor, about 35px down
      const textX = actor.position.x;
      const textY = actor.position.y + 35;

      // Check if click is in text area (broader area to make selection easier)
      if (Math.abs(x - textX) < 50 && Math.abs(y - textY) < 15) {
        console.log("Selected actor via text:", actor.name);
        setSelectedElementId(actor.id);
        setActiveTab("actor");

        if (tool === "move") {
          setIsDragging(true);
          setDragStartPos({ x, y });
        }
        return;
      }
    }

    // Camera text labels
    for (let i = currentComposition.cameras.length - 1; i >= 0; i--) {
      const camera = currentComposition.cameras[i];
      // Text appears above the camera (name) and below (focal length)
      const nameY = camera.position.y - 25;
      const focalLengthY = camera.position.y + 50;

      // Check if click is in name text area
      if (Math.abs(x - camera.position.x) < 50 && Math.abs(y - nameY) < 15) {
        console.log("Selected camera via name text:", camera.name);
        setSelectedElementId(camera.id);
        setActiveTab("camera");

        if (tool === "move") {
          setIsDragging(true);
          setDragStartPos({ x, y });
        }
        return;
      }

      // Check if click is in focal length text area
      if (
        Math.abs(x - camera.position.x) < 50 &&
        Math.abs(y - focalLengthY) < 15
      ) {
        console.log("Selected camera via focal length text:", camera.name);
        setSelectedElementId(camera.id);
        setActiveTab("camera");

        if (tool === "move") {
          setIsDragging(true);
          setDragStartPos({ x, y });
        }
        return;
      }
    }

    // Prop text labels (centered in prop)
    for (let i = currentComposition.props.length - 1; i >= 0; i--) {
      const prop = currentComposition.props[i];
      // Text is centered in the prop
      const textX = prop.position.x;
      const textY = prop.position.y;

      // Check if click is in text area (make it a bit bigger than the actual text)
      // This is rotation-aware to handle rotated props
      const dx = x - textX;
      const dy = y - textY;

      // Rotate the point to align with the prop's rotation
      const angle = (-prop.rotation * Math.PI) / 180;
      const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
      const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);

      // Make text hit area more generous but still within prop boundaries
      if (
        Math.abs(rotatedX) < prop.width / 2 &&
        Math.abs(rotatedY) < prop.height / 2
      ) {
        console.log("Selected prop via text:", prop.name);
        setSelectedElementId(prop.id);
        setActiveTab("prop");

        if (tool === "move") {
          setIsDragging(true);
          setDragStartPos({ x, y });
        }
        return;
      }
    }

    // Then check props (make hit detection more generous)
    for (let i = currentComposition.props.length - 1; i >= 0; i--) {
      const prop = currentComposition.props[i];
      // Calculate prop boundaries with rotation taken into account
      const dx = x - prop.position.x;
      const dy = y - prop.position.y;

      // Rotate the point to align with the prop's rotation
      const angle = (-prop.rotation * Math.PI) / 180;
      const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
      const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);

      // Make hit area slightly larger than the actual prop
      const hitAreaWidth = prop.width / 2 + 10;
      const hitAreaHeight = prop.height / 2 + 10;

      if (
        Math.abs(rotatedX) < hitAreaWidth &&
        Math.abs(rotatedY) < hitAreaHeight
      ) {
        console.log("Selected prop:", prop.name);
        setSelectedElementId(prop.id);
        setActiveTab("prop");

        if (tool === "move") {
          setIsDragging(true);
          setDragStartPos({ x, y });
        }
        return;
      }
    }

    // Then check actors (make hit detection more generous)
    for (let i = currentComposition.actors.length - 1; i >= 0; i--) {
      const actor = currentComposition.actors[i];
      const distance = Math.sqrt(
        Math.pow(actor.position.x - x, 2) + Math.pow(actor.position.y - y, 2),
      );

      // Make hit area larger than the visual circle
      if (distance < 35) {
        console.log("Selected actor:", actor.name);
        setSelectedElementId(actor.id);
        setActiveTab("actor");

        if (tool === "move") {
          setIsDragging(true);
          setDragStartPos({ x, y });
        }
        return;
      }
    }

    // Finally check cameras (make hit detection more generous)
    for (let i = currentComposition.cameras.length - 1; i >= 0; i--) {
      const camera = currentComposition.cameras[i];

      // Calculate camera boundaries with rotation taken into account
      const dx = x - camera.position.x;
      const dy = y - camera.position.y;

      // Rotate the point to align with the camera's rotation
      const angle = (-camera.rotation * Math.PI) / 180;
      const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
      const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);

      // Expanded hit area
      if (Math.abs(rotatedX) < 35 && Math.abs(rotatedY) < 25) {
        console.log("Selected camera:", camera.name);
        setSelectedElementId(camera.id);
        setActiveTab("camera");

        if (tool === "move") {
          setIsDragging(true);
          setDragStartPos({ x, y });
        }
        return;
      }

      // Also check for field of view area for camera selection
      // Calculate if point is in the FOV triangle
      const fovWidth = 600; // Max width of FOV
      const fovAngle = Math.max(10, 70 - camera.focalLength / 3); // Wider FOV for shorter focal length

      // Check if point is in the FOV triangle
      const cameraAngle = (camera.rotation * Math.PI) / 180;

      // Camera is at origin, facing right
      // Rotate the click point around the camera position
      const clickDx = x - camera.position.x;
      const clickDy = y - camera.position.y;

      // Rotate the point to align with the camera's forward direction
      const rotatedClickX =
        clickDx * Math.cos(-cameraAngle) - clickDy * Math.sin(-cameraAngle);
      const rotatedClickY =
        clickDx * Math.sin(-cameraAngle) + clickDy * Math.cos(-cameraAngle);

      // Check if point is in the FOV triangle
      if (
        rotatedClickX > 35 && // Beyond lens
        rotatedClickX < 35 + fovWidth && // Within max FOV distance
        Math.abs(rotatedClickY) <
          rotatedClickX * Math.tan((fovAngle * Math.PI) / 180)
      ) {
        // Within FOV angle

        console.log("Selected camera via FOV:", camera.name);
        setSelectedElementId(camera.id);
        setActiveTab("camera");

        if (tool === "move") {
          setIsDragging(true);
          setDragStartPos({ x, y });
        }
        return;
      }
    }

    // If we're adding new elements, don't deselect
    if (tool === "move") {
      // If we didn't click on any element, deselect
      console.log("No element selected, clearing selection");
      setSelectedElementId(null);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (
      !canvasRef.current ||
      !currentComposition ||
      !isDragging ||
      !selectedElementId
    )
      return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale;
    const y = (e.clientY - rect.top) / canvasScale;

    const dx = x - dragStartPos.x;
    const dy = y - dragStartPos.y;

    const selectedElement = getSelectedElement();
    if (!selectedElement) return;

    let newX = 0;
    let newY = 0;

    if (selectedElement.type === "camera") {
      const camera = selectedElement.element as CameraSetup;
      newX = camera.position.x + dx;
      newY = camera.position.y + dy;

      // Apply grid snapping if enabled
      if (gridSnap) {
        newX = Math.round(newX / gridSize) * gridSize;
        newY = Math.round(newY / gridSize) * gridSize;
      }

      updateSelectedElement({ position: { x: newX, y: newY } });
    } else if (selectedElement.type === "actor") {
      const actor = selectedElement.element as Actor;
      newX = actor.position.x + dx;
      newY = actor.position.y + dy;

      if (gridSnap) {
        newX = Math.round(newX / gridSize) * gridSize;
        newY = Math.round(newY / gridSize) * gridSize;
      }

      updateSelectedElement({ position: { x: newX, y: newY } });
    } else if (selectedElement.type === "prop") {
      const prop = selectedElement.element as Prop;
      newX = prop.position.x + dx;
      newY = prop.position.y + dy;

      if (gridSnap) {
        newX = Math.round(newX / gridSize) * gridSize;
        newY = Math.round(newY / gridSize) * gridSize;
      }

      updateSelectedElement({ position: { x: newX, y: newY } });
    }

    setDragStartPos({ x, y });
  };

  const handleCanvasMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);

      // Add to history
      if (currentComposition) {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(JSON.parse(JSON.stringify(currentComposition)));
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      }
    }
  };

  const duplicateSelected = () => {
    if (!selectedElementId || !currentComposition) return;

    const selectedElement = getSelectedElement();
    if (!selectedElement) return;

    const updatedComposition = { ...currentComposition };
    const newId = Date.now().toString();

    if (selectedElement.type === "camera") {
      const camera = JSON.parse(
        JSON.stringify(selectedElement.element),
      ) as CameraSetup;
      camera.id = newId;
      camera.name = `${camera.name} Copy`;
      camera.position = {
        x: camera.position.x + 50,
        y: camera.position.y + 50,
      };
      updatedComposition.cameras = [...currentComposition.cameras, camera];
    } else if (selectedElement.type === "actor") {
      const actor = JSON.parse(
        JSON.stringify(selectedElement.element),
      ) as Actor;
      actor.id = newId;
      actor.name = `${actor.name} Copy`;
      actor.position = {
        x: actor.position.x + 50,
        y: actor.position.y + 50,
      };
      updatedComposition.actors = [...currentComposition.actors, actor];
    } else if (selectedElement.type === "prop") {
      const prop = JSON.parse(JSON.stringify(selectedElement.element)) as Prop;
      prop.id = newId;
      prop.name = `${prop.name} Copy`;
      prop.position = {
        x: prop.position.x + 50,
        y: prop.position.y + 50,
      };
      updatedComposition.props = [...currentComposition.props, prop];
    }

    updateComposition(updatedComposition);
    setSelectedElementId(newId);
  };

  const copySelected = () => {
    if (!selectedElementId || !currentComposition) return;

    const selectedElement = getSelectedElement();
    if (!selectedElement) return;

    setClipboardItem({
      type: selectedElement.type,
      element: JSON.parse(JSON.stringify(selectedElement.element)),
    });
  };

  const pasteElement = () => {
    if (!clipboardItem || !currentComposition) return;

    const updatedComposition = { ...currentComposition };
    const newId = Date.now().toString();

    if (clipboardItem.type === "camera") {
      const camera = JSON.parse(
        JSON.stringify(clipboardItem.element),
      ) as CameraSetup;
      camera.id = newId;
      camera.name = `${camera.name} Copy`;
      camera.position = {
        x: camera.position.x + 50,
        y: camera.position.y + 50,
      };
      updatedComposition.cameras = [...currentComposition.cameras, camera];
    } else if (clipboardItem.type === "actor") {
      const actor = JSON.parse(JSON.stringify(clipboardItem.element)) as Actor;
      actor.id = newId;
      actor.name = `${actor.name} Copy`;
      actor.position = {
        x: actor.position.x + 50,
        y: actor.position.y + 50,
      };
      updatedComposition.actors = [...currentComposition.actors, actor];
    } else if (clipboardItem.type === "prop") {
      const prop = JSON.parse(JSON.stringify(clipboardItem.element)) as Prop;
      prop.id = newId;
      prop.name = `${prop.name} Copy`;
      prop.position = {
        x: prop.position.x + 50,
        y: prop.position.y + 50,
      };
      updatedComposition.props = [...currentComposition.props, prop];
    }

    updateComposition(updatedComposition);
    setSelectedElementId(newId);
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCurrentComposition(
        JSON.parse(JSON.stringify(history[historyIndex - 1])),
      );
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCurrentComposition(
        JSON.parse(JSON.stringify(history[historyIndex + 1])),
      );
    }
  };

  const updatePropType = (type: string) => {
    if (!selectedElementId || !currentComposition) return;

    const selectedElement = getSelectedElement();
    if (!selectedElement || selectedElement.type !== "prop") return;

    const propType = propTypes.find((p) => p.id === type);
    if (!propType) return;

    // Update the prop with new dimensions and type
    updateSelectedElement({
      type,
      width: propType.width,
      height: propType.height,
    });
  };

  const getSelectedElement = () => {
    if (!selectedElementId || !currentComposition) return null;

    const camera = currentComposition.cameras.find(
      (cam) => cam.id === selectedElementId,
    );
    if (camera) return { type: "camera", element: camera };

    const actor = currentComposition.actors.find(
      (actor) => actor.id === selectedElementId,
    );
    if (actor) return { type: "actor", element: actor };

    const prop = currentComposition.props.find(
      (prop) => prop.id === selectedElementId,
    );
    if (prop) return { type: "prop", element: prop };

    return null;
  };

  const updateSelectedElement = (updates: any) => {
    if (!selectedElementId || !currentComposition) return;

    const updatedComposition = { ...currentComposition };

    const selectedElement = getSelectedElement();
    if (!selectedElement) return;

    // Apply angle snapping if enabled
    if (snapAngle && updates.rotation !== undefined) {
      updates.rotation = Math.round(updates.rotation / 15) * 15;
    }

    // Apply aspect ratio locking for props
    if (selectedElement.type === "prop" && lockAspectRatio) {
      const prop = selectedElement.element as Prop;
      const originalRatio = prop.width / prop.height;

      if (updates.width !== undefined && updates.height === undefined) {
        updates.height = Math.round(updates.width / originalRatio);
      } else if (updates.height !== undefined && updates.width === undefined) {
        updates.width = Math.round(updates.height * originalRatio);
      }
    }

    if (selectedElement.type === "camera") {
      updatedComposition.cameras = currentComposition.cameras.map((cam) =>
        cam.id === selectedElementId ? { ...cam, ...updates } : cam,
      );
    } else if (selectedElement.type === "actor") {
      updatedComposition.actors = currentComposition.actors.map((actor) =>
        actor.id === selectedElementId ? { ...actor, ...updates } : actor,
      );
    } else if (selectedElement.type === "prop") {
      updatedComposition.props = currentComposition.props.map((prop) =>
        prop.id === selectedElementId ? { ...prop, ...updates } : prop,
      );
    }

    updateComposition(updatedComposition);
  };

  const handleCanvasMouseLeave = () => {
    if (isDragging) {
      // Add to history when dragging ends
      if (currentComposition) {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(JSON.parse(JSON.stringify(currentComposition)));
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      }
      setIsDragging(false);
    }
  };

  const handleSaveComposition = async () => {
    if (!currentComposition) return;

    try {
      setIsSaving(true);
      await saveComposition(currentComposition);
      toast({
        title: "Success",
        description: "Shot composition saved successfully",
      });
    } catch (error) {
      console.error("Error saving composition:", error);
      toast({
        title: "Error",
        description: "Failed to save shot composition",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateComposition = (composition: ShotComposition) => {
    setCurrentComposition(composition);
    setCompositions(
      compositions.map((comp) =>
        comp.id === composition.id ? composition : comp,
      ),
    );

    // Update shot details in the scene
    const updatedScenes = scenes.map((scene) => {
      if (scene.id === selectedSceneId) {
        const updatedShots = scene.shots.map((shot) => {
          if (shot.id === selectedShotId) {
            return {
              ...shot,
              composition: composition.id,
            };
          }
          return shot;
        });

        return {
          ...scene,
          shots: updatedShots,
        };
      }
      return scene;
    });

    onScenesUpdate(updatedScenes);

    // Auto-save composition to IndexedDB
    saveComposition(composition).catch((error) => {
      console.error("Error auto-saving composition:", error);
    });
  };

  const handleDeleteSelected = () => {
    if (!selectedElementId || !currentComposition) return;

    const updatedComposition = { ...currentComposition };
    const selectedElement = getSelectedElement();

    if (!selectedElement) return;

    if (selectedElement.type === "camera") {
      updatedComposition.cameras = currentComposition.cameras.filter(
        (cam) => cam.id !== selectedElementId,
      );
    } else if (selectedElement.type === "actor") {
      updatedComposition.actors = currentComposition.actors.filter(
        (actor) => actor.id !== selectedElementId,
      );
    } else if (selectedElement.type === "prop") {
      updatedComposition.props = currentComposition.props.filter(
        (prop) => prop.id !== selectedElementId,
      );
    }

    // Add to history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(updatedComposition)));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    updateComposition(updatedComposition);
    setSelectedElementId(null);
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="animate-fade-in-up">
          <h1 className="text-xl sm:text-2xl font-display font-semibold text-foreground tracking-tight">
            Shot Designer
          </h1>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Design camera setups and blocking
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={undo}
                  disabled={historyIndex <= 0}
                >
                  <Undo className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Undo</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={redo}
                  disabled={historyIndex >= history.length - 1}
                >
                  <Redo className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Redo</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button variant="outline" className="hover:bg-primary/10">
            <Download className="w-4 h-4 mr-2" />
            Export Setup
          </Button>
          <Button
            className="gold-gradient text-background hover:opacity-90"
            onClick={handleSaveComposition}
            disabled={!currentComposition || isSaving}
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Scene and Shot Selection */}
      <Card className="animate-fade-in-up bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Film className="w-5 h-5 text-primary" />
            Scene and Shot Selection
          </CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">Scene</label>
            <Select
              value={selectedSceneId || ""}
              onValueChange={(value) => setSelectedSceneId(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a scene" />
              </SelectTrigger>
              <SelectContent>
                {scenes.map((scene, index) => (
                  <SelectItem key={scene.id} value={scene.id}>
                    Scene {index + 1}: {scene.heading}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">Shot</label>
            <Select
              value={selectedShotId || ""}
              onValueChange={(value) => setSelectedShotId(value)}
              disabled={!selectedSceneId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a shot" />
              </SelectTrigger>
              <SelectContent>
                {selectedSceneId &&
                  scenes
                    .find((s) => s.id === selectedSceneId)
                    ?.shots.map((shot, index) => (
                      <SelectItem key={shot.id} value={shot.id}>
                        Shot {index + 1}: {shot.name}
                      </SelectItem>
                    ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Main Designer Area */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6">
        {/* ELEMENTS PANEL */}
        <Card className="xl:col-span-2 bg-card/50 backdrop-blur-sm max-h-[40vh] xl:max-h-[70vh] overflow-auto">
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg">Properties</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Cameras */}
            <div>
              <div className="font-semibold text-primary mb-1 flex items-center gap-2">
                <Camera className="w-4 h-4" /> Cameras
              </div>
              {currentComposition?.cameras.length === 0 && (
                <div className="text-xs text-muted-foreground mb-2">
                  No cameras
                </div>
              )}
              {currentComposition?.cameras.map((camera) => (
                <div
                  key={camera.id}
                  className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${selectedElementId === camera.id ? "bg-primary/10 border border-primary" : "hover:bg-secondary/30"}`}
                  onClick={() => {
                    setSelectedElementId(camera.id);
                    setActiveTab("camera");
                  }}
                >
                  <Camera className="w-4 h-4 text-primary" />
                  <span className="flex-1 truncate">{camera.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {camera.focalLength}mm
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSelected();
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
            {/* Actors */}
            <div>
              <div className="font-semibold text-primary mb-1 flex items-center gap-2 mt-4">
                <Users className="w-4 h-4" /> Actors
              </div>
              {currentComposition?.actors.length === 0 && (
                <div className="text-xs text-muted-foreground mb-2">
                  No actors
                </div>
              )}
              {currentComposition?.actors.map((actor) => (
                <div
                  key={actor.id}
                  className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${selectedElementId === actor.id ? "bg-primary/10 border border-primary" : "hover:bg-secondary/30"}`}
                  onClick={() => {
                    setSelectedElementId(actor.id);
                    setActiveTab("actor");
                  }}
                >
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ background: actor.color }}
                  />
                  <span className="flex-1 truncate">{actor.name}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSelected();
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
            {/* Props */}
            <div>
              <div className="font-semibold text-primary mb-1 flex items-center gap-2 mt-4">
                <Aperture className="w-4 h-4" /> Props
              </div>
              {currentComposition?.props.length === 0 && (
                <div className="text-xs text-muted-foreground mb-2">
                  No props
                </div>
              )}
              {currentComposition?.props.map((prop) => (
                <div
                  key={prop.id}
                  className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${selectedElementId === prop.id ? "bg-primary/10 border border-primary" : "hover:bg-secondary/30"}`}
                  onClick={() => {
                    setSelectedElementId(prop.id);
                    setActiveTab("prop");
                  }}
                >
                  <Aperture className="w-4 h-4 text-primary" />
                  <span className="flex-1 truncate">{prop.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {prop.type}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSelected();
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tools Panel */}
        <Card className="xl:col-span-3 bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg">Tools</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={tool === "camera" ? "default" : "outline"}
                      className={
                        tool === "camera" ? "gold-gradient text-background" : ""
                      }
                      onClick={() => setTool("camera")}
                      size="sm"
                    >
                      <Camera className="w-4 h-4 sm:mr-2" />
                      <span className="hidden sm:inline">Camera</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Add camera to set</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={tool === "actor" ? "default" : "outline"}
                      className={
                        tool === "actor" ? "gold-gradient text-background" : ""
                      }
                      onClick={() => setTool("actor")}
                      size="sm"
                    >
                      <Users className="w-4 h-4 sm:mr-2" />
                      <span className="hidden sm:inline">Actor</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Add actor to set</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={tool === "prop" ? "default" : "outline"}
                      className={
                        tool === "prop" ? "gold-gradient text-background" : ""
                      }
                      onClick={() => setTool("prop")}
                      size="sm"
                    >
                      <Aperture className="w-4 h-4 sm:mr-2" />
                      <span className="hidden sm:inline">Prop</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Add prop to set</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={tool === "move" ? "default" : "outline"}
                      className={
                        tool === "move" ? "gold-gradient text-background" : ""
                      }
                      onClick={() => setTool("move")}
                      size="sm"
                    >
                      <Move className="w-4 h-4 sm:mr-2" />
                      <span className="hidden sm:inline">Move</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Select and move elements</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            <div className="flex flex-wrap gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowGrid(!showGrid)}
                    >
                      <Grid className="w-4 h-4 mr-2" />
                      {showGrid ? "Hide Grid" : "Show Grid"}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Toggle grid visibility</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowRulers(!showRulers)}
                    >
                      <ArrowUpDown className="w-4 h-4 mr-2" />
                      {showRulers ? "Hide Rulers" : "Show Rulers"}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Toggle rulers</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={duplicateSelected}
                      disabled={!selectedElementId}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Duplicate
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Duplicate selected element</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleDeleteSelected}
                      disabled={!selectedElementId}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete selected element</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="gridSnap"
                  checked={gridSnap}
                  onCheckedChange={(checked) => setGridSnap(checked === true)}
                />
                <label
                  htmlFor="gridSnap"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Snap to grid
                </label>
              </div>

              {gridSnap && (
                <div className="pl-6 space-y-2">
                  <label className="text-sm font-medium">
                    Grid Size: {gridSize}px
                  </label>
                  <Slider
                    value={[gridSize]}
                    onValueChange={(value) => setGridSize(value[0])}
                    min={5}
                    max={50}
                    step={5}
                  />
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="snapAngle"
                  checked={snapAngle}
                  onCheckedChange={(checked) => setSnapAngle(checked === true)}
                />
                <label
                  htmlFor="snapAngle"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Snap rotation to 15° increments
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="lockAspect"
                  checked={lockAspectRatio}
                  onCheckedChange={(checked) =>
                    setLockAspectRatio(checked === true)
                  }
                />
                <label
                  htmlFor="lockAspect"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Lock aspect ratio when resizing
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Zoom: {Math.round(canvasScale * 100)}%
              </label>
              <Slider
                value={[canvasScale]}
                onValueChange={(value) => setCanvasScale(value[0])}
                min={0.5}
                max={2}
                step={0.1}
              />
            </div>

            {/* Properties Panel */}
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="mt-6"
            >
              <TabsList className="w-full">
                <TabsTrigger value="camera" className="flex-1">
                  Camera
                </TabsTrigger>
                <TabsTrigger value="actor" className="flex-1">
                  Actor
                </TabsTrigger>
                <TabsTrigger value="prop" className="flex-1">
                  Prop
                </TabsTrigger>
              </TabsList>

              <TabsContent value="camera" className="space-y-4 pt-4">
                {selectedElementId &&
                getSelectedElement()?.type === "camera" ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Camera Name</label>
                      <Input
                        value={
                          (getSelectedElement()?.element as CameraSetup)
                            ?.name || ""
                        }
                        onChange={(e) =>
                          updateSelectedElement({ name: e.target.value })
                        }
                        placeholder="Camera name"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Camera Type</label>
                      <Select
                        value={
                          (getSelectedElement()?.element as CameraSetup)
                            ?.type || ""
                        }
                        onValueChange={(value) =>
                          updateSelectedElement({ type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select camera type" />
                        </SelectTrigger>
                        <SelectContent>
                          {cameraTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {type.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Focal Length:{" "}
                        {
                          (getSelectedElement()?.element as CameraSetup)
                            ?.focalLength
                        }
                        mm
                      </label>
                      <Slider
                        value={[
                          (getSelectedElement()?.element as CameraSetup)
                            ?.focalLength || 50,
                        ]}
                        onValueChange={(value) =>
                          updateSelectedElement({ focalLength: value[0] })
                        }
                        min={18}
                        max={135}
                        step={1}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Rotation:{" "}
                        {
                          (getSelectedElement()?.element as CameraSetup)
                            ?.rotation
                        }
                        °
                      </label>
                      <Slider
                        value={[
                          (getSelectedElement()?.element as CameraSetup)
                            ?.rotation || 0,
                        ]}
                        onValueChange={(value) =>
                          updateSelectedElement({ rotation: value[0] })
                        }
                        min={0}
                        max={359}
                        step={1}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {lensPresets.map((lens) => (
                        <Button
                          key={lens.focalLength}
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateSelectedElement({
                              focalLength: lens.focalLength,
                            })
                          }
                        >
                          {lens.name}
                        </Button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Select a camera or add one to the set</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="actor" className="space-y-4 pt-4">
                {selectedElementId && getSelectedElement()?.type === "actor" ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Actor Name</label>
                      <Input
                        value={
                          (getSelectedElement()?.element as Actor)?.name || ""
                        }
                        onChange={(e) =>
                          updateSelectedElement({ name: e.target.value })
                        }
                        placeholder="Actor name"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Rotation:{" "}
                        {(getSelectedElement()?.element as Actor)?.rotation}°
                      </label>
                      <Slider
                        value={[
                          (getSelectedElement()?.element as Actor)?.rotation ||
                            0,
                        ]}
                        onValueChange={(value) =>
                          updateSelectedElement({ rotation: value[0] })
                        }
                        min={0}
                        max={359}
                        step={1}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Color</label>
                      <div className="grid grid-cols-5 gap-2">
                        {[
                          "#ef4444",
                          "#3b82f6",
                          "#10b981",
                          "#f59e0b",
                          "#8b5cf6",
                        ].map((color) => (
                          <button
                            key={color}
                            className="w-8 h-8 rounded-full border-2 border-transparent hover:border-white"
                            style={{ backgroundColor: color }}
                            onClick={() => updateSelectedElement({ color })}
                          />
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Select an actor or add one to the set</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="prop" className="space-y-4 pt-4">
                {selectedElementId && getSelectedElement()?.type === "prop" ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Prop Name</label>
                      <Input
                        value={
                          (getSelectedElement()?.element as Prop)?.name || ""
                        }
                        onChange={(e) =>
                          updateSelectedElement({ name: e.target.value })
                        }
                        placeholder="Prop name"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Type</label>
                      <Select
                        value={
                          (getSelectedElement()?.element as Prop)?.type || ""
                        }
                        onValueChange={(value) => updatePropType(value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select prop type" />
                        </SelectTrigger>
                        <SelectContent>
                          {propTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {type.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Rotation:{" "}
                        {(getSelectedElement()?.element as Prop)?.rotation}°
                      </label>
                      <Slider
                        value={[
                          (getSelectedElement()?.element as Prop)?.rotation ||
                            0,
                        ]}
                        onValueChange={(value) =>
                          updateSelectedElement({ rotation: value[0] })
                        }
                        min={0}
                        max={359}
                        step={snapAngle ? 15 : 1}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Width:{" "}
                          {(getSelectedElement()?.element as Prop)?.width}px
                        </label>
                        <Slider
                          value={[
                            (getSelectedElement()?.element as Prop)?.width ||
                              100,
                          ]}
                          onValueChange={(value) =>
                            updateSelectedElement({ width: value[0] })
                          }
                          min={20}
                          max={300}
                          step={5}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Height:{" "}
                          {(getSelectedElement()?.element as Prop)?.height}px
                        </label>
                        <Slider
                          value={[
                            (getSelectedElement()?.element as Prop)?.height ||
                              60,
                          ]}
                          onValueChange={(value) =>
                            updateSelectedElement({ height: value[0] })
                          }
                          min={20}
                          max={300}
                          step={5}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Position</label>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-xs">
                            X:{" "}
                            {
                              (getSelectedElement()?.element as Prop)?.position
                                .x
                            }
                          </label>
                          <Input
                            type="number"
                            value={
                              (getSelectedElement()?.element as Prop)?.position
                                .x || 0
                            }
                            onChange={(e) => {
                              const x = parseInt(e.target.value);
                              if (!isNaN(x)) {
                                const position = {
                                  ...(getSelectedElement()?.element as Prop)
                                    ?.position,
                                  x,
                                };
                                updateSelectedElement({ position });
                              }
                            }}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs">
                            Y:{" "}
                            {
                              (getSelectedElement()?.element as Prop)?.position
                                .y
                            }
                          </label>
                          <Input
                            type="number"
                            value={
                              (getSelectedElement()?.element as Prop)?.position
                                .y || 0
                            }
                            onChange={(e) => {
                              const y = parseInt(e.target.value);
                              if (!isNaN(y)) {
                                const position = {
                                  ...(getSelectedElement()?.element as Prop)
                                    ?.position,
                                  y,
                                };
                                updateSelectedElement({ position });
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <Aperture className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Select a prop or add one to the set</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Canvas Area */}
        <div className="xl:col-span-7 bg-card/30 rounded-lg p-3 sm:p-4 border border-border">
          <div className="text-xs sm:text-sm text-muted-foreground mb-4">
            {selectedSceneId && selectedShotId ? (
              <>
                <span className="font-medium text-foreground">
                  {scenes.find((s) => s.id === selectedSceneId)?.heading} -
                </span>{" "}
                {
                  scenes
                    .find((s) => s.id === selectedSceneId)
                    ?.shots.find((s) => s.id === selectedShotId)?.name
                }
              </>
            ) : (
              "Select a scene and shot to start designing"
            )}
          </div>

          <div
            className="relative overflow-hidden rounded-lg border border-border"
            style={{ height: "50vh", maxHeight: "600px" }}
          >
            {currentComposition ? (
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                className="w-full h-full bg-secondary/10"
                onClick={handleCanvasClick}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={() => {
                  if (isDragging) {
                    // Add to history when dragging ends
                    if (currentComposition) {
                      const newHistory = history.slice(0, historyIndex + 1);
                      newHistory.push(
                        JSON.parse(JSON.stringify(currentComposition)),
                      );
                      setHistory(newHistory);
                      setHistoryIndex(newHistory.length - 1);
                    }
                    setIsDragging(false);
                  }
                }}
                onMouseLeave={() => {
                  if (isDragging) {
                    // Add to history when dragging ends
                    if (currentComposition) {
                      const newHistory = history.slice(0, historyIndex + 1);
                      newHistory.push(
                        JSON.parse(JSON.stringify(currentComposition)),
                      );
                      setHistory(newHistory);
                      setHistoryIndex(newHistory.length - 1);
                    }
                    setIsDragging(false);
                  }
                }}
                style={{
                  transform: `scale(${canvasScale})`,
                  transformOrigin: "center",
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-secondary/10">
                <div className="text-center">
                  <Aperture className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold">
                    Select a Scene and Shot
                  </h3>
                  <p className="text-muted-foreground mt-2">
                    Choose a scene and shot to start designing your camera setup
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShotDesigner;
