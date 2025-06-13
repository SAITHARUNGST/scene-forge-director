import { useState, useEffect } from 'react';
import { CallSheet, ScheduledScene, CrewCall, CastCall, MealBreak } from '@/types/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, Clock, MapPin, Users, AlertTriangle, FileText } from 'lucide-react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CallSheetEditorProps {
  callSheet: CallSheet;
  scenes: any[];
  onSave: (callSheet: CallSheet) => void;
  onCancel: () => void;
}

const CallSheetEditor = ({ callSheet, scenes, onSave, onCancel }: CallSheetEditorProps) => {
  const [editedCallSheet, setEditedCallSheet] = useState<CallSheet>(callSheet);
  const [activeTab, setActiveTab] = useState('general');

  const handleChange = (field: keyof CallSheet, value: any) => {
    setEditedCallSheet({
      ...editedCallSheet,
      [field]: value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(editedCallSheet);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Tabs defaultValue="general" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="general">General Info</TabsTrigger>
          <TabsTrigger value="scenes">Scheduled Scenes</TabsTrigger>
          <TabsTrigger value="cast">Cast Calls</TabsTrigger>
          <TabsTrigger value="crew">Crew Calls</TabsTrigger>
          <TabsTrigger value="meals">Meal Breaks</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Shooting Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="date"
                  type="date"
                  className="pl-10"
                  value={editedCallSheet.date}
                  onChange={(e) => handleChange('date', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="dayNumber">Shooting Day #</Label>
              <Input
                id="dayNumber"
                type="number"
                min={1}
                value={editedCallSheet.dayNumber}
                onChange={(e) => handleChange('dayNumber', parseInt(e.target.value))}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="generalCallTime">General Call Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="generalCallTime"
                  type="time"
                  className="pl-10"
                  value={editedCallSheet.generalCallTime}
                  onChange={(e) => handleChange('generalCallTime', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="shootingCallTime">Shooting Call Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="shootingCallTime"
                  type="time"
                  className="pl-10"
                  value={editedCallSheet.shootingCallTime}
                  onChange={(e) => handleChange('shootingCallTime', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="estimatedWrap">Estimated Wrap Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="estimatedWrap"
                  type="time"
                  className="pl-10"
                  value={editedCallSheet.estimatedWrap}
                  onChange={(e) => handleChange('estimatedWrap', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="location">Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="location"
                  className="pl-10"
                  placeholder="Enter shooting location"
                  value={editedCallSheet.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="weatherForecast">Weather Forecast</Label>
              <Input
                id="weatherForecast"
                placeholder="Weather forecast"
                value={editedCallSheet.weatherForecast || ''}
                onChange={(e) => handleChange('weatherForecast', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="productionContact">Production Contact</Label>
              <Input
                id="productionContact"
                placeholder="Name and phone number"
                value={editedCallSheet.productionContact || ''}
                onChange={(e) => handleChange('productionContact', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="nearestHospital">Nearest Hospital</Label>
              <Input
                id="nearestHospital"
                placeholder="Hospital name and address"
                value={editedCallSheet.nearestHospital || ''}
                onChange={(e) => handleChange('nearestHospital', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select 
                value={editedCallSheet.status} 
                onValueChange={(value) => handleChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="final">Final</SelectItem>
                  <SelectItem value="distributed">Distributed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="scenes">
          <div className="text-center p-8">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Scene Scheduling</h3>
            <p className="text-muted-foreground mt-2 mb-4">
              Here you will be able to add and schedule scenes for this shooting day.
            </p>
            <p className="text-sm text-muted-foreground">
              Full scene scheduling implementation will be added in the next version.
            </p>
          </div>
        </TabsContent>
        
        <TabsContent value="cast">
          <div className="text-center p-8">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Cast Call Times</h3>
            <p className="text-muted-foreground mt-2 mb-4">
              Here you will be able to manage call times for all cast members.
            </p>
            <p className="text-sm text-muted-foreground">
              Full cast call management will be added in the next version.
            </p>
          </div>
        </TabsContent>
        
        <TabsContent value="crew">
          <div className="text-center p-8">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Crew Call Times</h3>
            <p className="text-muted-foreground mt-2 mb-4">
              Here you will be able to manage call times for all crew members.
            </p>
            <p className="text-sm text-muted-foreground">
              Full crew call management will be added in the next version.
            </p>
          </div>
        </TabsContent>
        
        <TabsContent value="meals">
          <div className="text-center p-8">
            <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Meal Break Schedule</h3>
            <p className="text-muted-foreground mt-2 mb-4">
              Here you will be able to schedule meal breaks for the shooting day.
            </p>
            <p className="text-sm text-muted-foreground">
              Full meal break scheduling will be added in the next version.
            </p>
          </div>
        </TabsContent>
        
        <TabsContent value="notes" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="notes">General Notes</Label>
            <Textarea
              id="notes"
              placeholder="Enter any general notes for the call sheet"
              className="min-h-[100px]"
              value={editedCallSheet.notes || ''}
              onChange={(e) => handleChange('notes', e.target.value)}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="equipmentNotes">Equipment Notes</Label>
              <Textarea
                id="equipmentNotes"
                placeholder="Equipment requirements"
                className="min-h-[100px]"
                value={editedCallSheet.equipmentNotes || ''}
                onChange={(e) => handleChange('equipmentNotes', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="transportNotes">Transport Notes</Label>
              <Textarea
                id="transportNotes"
                placeholder="Transportation details"
                className="min-h-[100px]"
                value={editedCallSheet.transportNotes || ''}
                onChange={(e) => handleChange('transportNotes', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="safetyNotes">Safety Notes</Label>
              <Textarea
                id="safetyNotes"
                placeholder="Safety information"
                className="min-h-[100px]"
                value={editedCallSheet.safetyNotes || ''}
                onChange={(e) => handleChange('safetyNotes', e.target.value)}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save Call Sheet</Button>
      </div>
    </form>
  );
};

export default CallSheetEditor; 