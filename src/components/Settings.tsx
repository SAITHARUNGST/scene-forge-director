
import { Settings as SettingsIcon, User, Palette, Download, Bell } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

const Settings = () => {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
          <SettingsIcon className="w-8 h-8" />
          Settings
        </h1>
        <p className="text-muted-foreground mt-2">Customize your filmmaking workspace</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Director Name</label>
              <Input placeholder="Your name" defaultValue="Christopher Nolan" />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Production Company</label>
              <Input placeholder="Company name" defaultValue="SceneForge Studios" />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input type="email" placeholder="director@example.com" />
            </div>
            
            <Button className="w-full gold-gradient text-background">
              Update Profile
            </Button>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm" style={{ animationDelay: '0.1s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Cinema Mode</div>
                <div className="text-sm text-muted-foreground">Enhanced dark theme</div>
              </div>
              <Switch defaultChecked />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Grid Lines</div>
                <div className="text-sm text-muted-foreground">Show composition guides</div>
              </div>
              <Switch defaultChecked />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Auto-save</div>
                <div className="text-sm text-muted-foreground">Save work automatically</div>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Export Settings */}
        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm" style={{ animationDelay: '0.2s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5 text-primary" />
              Export Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Default Format</label>
              <select className="w-full p-2 bg-input border border-border rounded-md">
                <option>PDF Storyboard</option>
                <option>Shot List (Excel)</option>
                <option>Final Draft Script</option>
                <option>Avid Media Composer</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Frame Aspect Ratio</label>
              <select className="w-full p-2 bg-input border border-border rounded-md">
                <option>16:9 (Widescreen)</option>
                <option>4:3 (Standard)</option>
                <option>2.35:1 (Cinemascope)</option>
                <option>1.85:1 (Cinema)</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Include Notes</div>
                <div className="text-sm text-muted-foreground">Export director's notes</div>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="animate-fade-in-up bg-card/80 backdrop-blur-sm" style={{ animationDelay: '0.3s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Template Updates</div>
                <div className="text-sm text-muted-foreground">New template notifications</div>
              </div>
              <Switch defaultChecked />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Collaboration</div>
                <div className="text-sm text-muted-foreground">Team sharing notifications</div>
              </div>
              <Switch />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Export Complete</div>
                <div className="text-sm text-muted-foreground">Export completion alerts</div>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <Card className="animate-fade-in-up bg-card/50 backdrop-blur-sm" style={{ animationDelay: '0.4s' }}>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="outline" className="flex-1 hover:bg-primary/10">
              Export All Projects
            </Button>
            <Button variant="outline" className="flex-1 hover:bg-destructive/10 text-destructive border-destructive">
              Reset to Defaults
            </Button>
            <Button className="flex-1 gold-gradient text-background">
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;
