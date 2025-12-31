import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import usePrivacyStore from '@/store/privacyStore';
import useAuthStore from '@/store/authStore';

const Settings = () => {
  const { privacyMode, togglePrivacyMode } = usePrivacyStore();
  const { user } = useAuthStore();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Privacy Settings</CardTitle>
          <CardDescription>Control how sensitive information is displayed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="privacy-mode">Privacy Mode</Label>
              <p className="text-sm text-muted-foreground">
                Blur patient names and diagnosis until hovered
              </p>
            </div>
            <Switch
              id="privacy-mode"
              checked={privacyMode}
              onCheckedChange={togglePrivacyMode}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Name</Label>
            <p className="text-sm text-muted-foreground mt-1">{user?.name || 'N/A'}</p>
          </div>
          <div>
            <Label>Email</Label>
            <p className="text-sm text-muted-foreground mt-1">{user?.email || 'N/A'}</p>
          </div>
          <div>
            <Label>Role</Label>
            <p className="text-sm text-muted-foreground mt-1">{user?.role || 'N/A'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;

