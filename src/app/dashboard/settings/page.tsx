import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace Settings</CardTitle>
      </CardHeader>
      <CardContent className="grid max-w-xl gap-5">
        <div className="grid gap-2">
          <Label htmlFor="workspace-name">Workspace name</Label>
          <Input id="workspace-name" defaultValue="Production APIs" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="notification-email">Notification email</Label>
          <Input id="notification-email" type="email" defaultValue="alerts@example.com" />
        </div>
      </CardContent>
    </Card>
  );
}
