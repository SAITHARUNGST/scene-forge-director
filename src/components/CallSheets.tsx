import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  CalendarClock,
  Plus,
  Search,
  ChevronRight,
  Edit,
  Trash2,
  Download,
  Send,
  Clock,
  Calendar,
  Users,
  CheckCircle2,
  Clipboard,
  AlertTriangle,
  MapPin,
  FileCheck,
  X,
} from "lucide-react";
import {
  getCallSheetsByProjectId,
  saveCallSheet,
  deleteCallSheet,
  getScheduledScenesByCallSheetId,
  getCastCallsByCallSheetId,
  getCrewCallsByCallSheetId,
  getMealBreaksByCallSheetId,
} from "@/lib/db";
import { CallSheet } from "@/types/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import CallSheetEditor from "./CallSheetEditor";

interface CallSheetsProps {
  projectId: string;
  projectName: string;
  scenes: any[];
  onScenesUpdate: (scenes: any[]) => void;
}

const CallSheets = ({
  projectId,
  projectName,
  scenes,
  onScenesUpdate,
}: CallSheetsProps) => {
  const [callSheets, setCallSheets] = useState<CallSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCallSheet, setSelectedCallSheet] = useState<CallSheet | null>(
    null,
  );
  const [showEditor, setShowEditor] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const loadCallSheets = useCallback(async () => {
    setLoading(true);
    try {
      const sheets = await getCallSheetsByProjectId(projectId);
      // Sort by date (newest first)
      sheets.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
      setCallSheets(sheets);
    } catch (error) {
      console.error("Error loading call sheets:", error);
      toast({
        title: "Error",
        description: "Failed to load call sheets",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [projectId, toast]);

  useEffect(() => {
    loadCallSheets();
  }, [loadCallSheets]);

  const handleCreateCallSheet = () => {
    // Initialize new call sheet
    const newCallSheet: Partial<CallSheet> = {
      projectId: projectId,
      date: new Date().toISOString().split("T")[0],
      dayNumber: callSheets.length + 1,
      generalCallTime: "07:00",
      shootingCallTime: "08:00",
      estimatedWrap: "18:00",
      location: "",
      scheduledScenes: [],
      crewCalls: [],
      castCalls: [],
      mealBreaks: [],
      status: "draft",
      created: new Date().toISOString(),
    };
    setSelectedCallSheet(newCallSheet as CallSheet);
    setShowEditor(true);
  };

  const handleEditCallSheet = (callSheet: CallSheet) => {
    setSelectedCallSheet(callSheet);
    setShowEditor(true);
  };

  const handleDeleteCallSheet = (id: string) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    try {
      await deleteCallSheet(deleteId);
      setCallSheets(callSheets.filter((sheet) => sheet.id !== deleteId));
      toast({
        title: "Success",
        description: "Call sheet deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting call sheet:", error);
      toast({
        title: "Error",
        description: "Failed to delete call sheet",
        variant: "destructive",
      });
    } finally {
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  const handleSaveCallSheet = async (callSheet: CallSheet) => {
    try {
      const id = await saveCallSheet(callSheet);

      // If it's a new call sheet, add it to the list
      if (!callSheet.id) {
        const savedCallSheet = { ...callSheet, id };
        setCallSheets([savedCallSheet, ...callSheets]);
      } else {
        // Update existing call sheet in the list
        const updatedCallSheets = callSheets.map((sheet) =>
          sheet.id === callSheet.id ? callSheet : sheet,
        );
        setCallSheets(updatedCallSheets);
      }

      setShowEditor(false);
      toast({
        title: "Success",
        description: "Call sheet saved successfully",
      });

      // Refresh the list to ensure we have the latest data
      loadCallSheets();
    } catch (error) {
      console.error("Error saving call sheet:", error);
      toast({
        title: "Error",
        description: "Failed to save call sheet",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "EEEE, MMMM d, yyyy");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return (
          <Badge variant="outline" className="bg-secondary text-foreground">
            Draft
          </Badge>
        );
      case "final":
        return (
          <Badge className="bg-primary text-primary-foreground">Final</Badge>
        );
      case "distributed":
        return <Badge className="bg-green-600 text-white">Distributed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredCallSheets = callSheets.filter((sheet) => {
    if (!searchQuery) return true;
    const lowerCaseQuery = searchQuery.toLowerCase();
    return (
      sheet.date.toLowerCase().includes(lowerCaseQuery) ||
      sheet.location.toLowerCase().includes(lowerCaseQuery) ||
      `day ${sheet.dayNumber}`.includes(lowerCaseQuery) ||
      sheet.status.toLowerCase().includes(lowerCaseQuery)
    );
  });

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <header className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-semibold text-foreground tracking-tight">
              Call Sheets
            </h1>
            <p className="text-muted-foreground text-xs mt-0.5">
              Daily schedules for{" "}
              <span className="text-foreground/70 font-medium">
                {projectName}
              </span>
            </p>
          </div>

          <Button
            onClick={handleCreateCallSheet}
            className="gold-gradient text-background hover:opacity-90 w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Call Sheet
          </Button>
        </div>
      </header>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by date, location, or status…"
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
          <span className="ml-3">Loading call sheets...</span>
        </div>
      ) : filteredCallSheets.length > 0 ? (
        <div className="grid gap-4">
          {filteredCallSheets.map((callSheet) => (
            <Card key={callSheet.id} className="transition-all hover:shadow-md">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  <div className="sm:w-1/4 bg-muted p-4 flex flex-col justify-center items-center text-center border-b sm:border-b-0 sm:border-r border-border">
                    <h3 className="text-lg font-semibold">
                      Day {callSheet.dayNumber}
                    </h3>
                    <p className="text-muted-foreground mb-1 text-sm">
                      {formatDate(callSheet.date)}
                    </p>
                    {getStatusBadge(callSheet.status)}
                  </div>

                  <div className="sm:w-3/4 p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-1">
                          <Clock className="h-4 w-4" />
                          <span className="text-sm">Call Time</span>
                        </div>
                        <p className="font-medium">
                          {callSheet.generalCallTime}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-1">
                          <MapPin className="h-4 w-4" />
                          <span className="text-sm">Location</span>
                        </div>
                        <p className="font-medium line-clamp-1">
                          {callSheet.location || "Not specified"}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-1">
                          <Clipboard className="h-4 w-4" />
                          <span className="text-sm">Scenes</span>
                        </div>
                        <p className="font-medium">
                          {callSheet.scheduledScenes?.length || 0} scheduled
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditCallSheet(callSheet)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>

                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        Export PDF
                      </Button>

                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteCallSheet(callSheet.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <CalendarClock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Call Sheets Found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery
              ? "No call sheets match your search criteria. Try a different search term."
              : "Create your first call sheet to plan your production days."}
          </p>
          {!searchQuery && (
            <Button onClick={handleCreateCallSheet}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Call Sheet
            </Button>
          )}
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Call Sheet</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this call sheet? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Call Sheet Editor Modal */}
      {showEditor && selectedCallSheet && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <Card className="w-full max-w-5xl max-h-[90vh] overflow-auto">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>
                  {selectedCallSheet.id
                    ? "Edit Call Sheet"
                    : "Create New Call Sheet"}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowEditor(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <CardDescription>
                {selectedCallSheet.id
                  ? `Editing call sheet for Day ${selectedCallSheet.dayNumber} - ${formatDate(selectedCallSheet.date)}`
                  : "Fill in the details to create a new call sheet"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CallSheetEditor
                callSheet={selectedCallSheet}
                scenes={scenes}
                onSave={handleSaveCallSheet}
                onCancel={() => setShowEditor(false)}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CallSheets;
