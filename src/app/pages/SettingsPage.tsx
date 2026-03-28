import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { dbConfig } from '../config/database.config';
import { Database, User, Bell, Shield, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Separator } from '../components/ui/separator';
import { Switch } from '../components/ui/switch';

export function SettingsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState({
    lowStock: true,
    newPurchase: false,
    inventoryUpdate: true,
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Profile settings saved successfully');
  };

  const handleSaveNotifications = () => {
    toast.success('Notification preferences saved');
  };

  return (
    <Layout>
      <PageHeader
        title="Settings"
        description="Manage your account and application settings"
      />

      <div className="space-y-6 max-w-4xl">
        {/* User Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              User Profile
            </CardTitle>
            <CardDescription>Update your personal information</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" defaultValue={user?.name} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue={user?.email} />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <div>
                    <Badge variant="outline" className="capitalize">
                      {user?.role}
                    </Badge>
                  </div>
                </div>
              </div>
              <Button type="submit">Save Profile</Button>
            </form>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="h-5 w-5 mr-2" />
              Notifications
            </CardTitle>
            <CardDescription>Manage your notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Low Stock Alerts</p>
                <p className="text-sm text-gray-500">Get notified when items are running low</p>
              </div>
              <Switch
                checked={notifications.lowStock}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, lowStock: checked })
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">New Purchase Notifications</p>
                <p className="text-sm text-gray-500">Get notified when new purchases are recorded</p>
              </div>
              <Switch
                checked={notifications.newPurchase}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, newPurchase: checked })
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Inventory Updates</p>
                <p className="text-sm text-gray-500">Get notified when inventory is updated</p>
              </div>
              <Switch
                checked={notifications.inventoryUpdate}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, inventoryUpdate: checked })
                }
              />
            </div>
            <Button onClick={handleSaveNotifications} className="mt-4">
              Save Preferences
            </Button>
          </CardContent>
        </Card>

        {/* Database Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="h-5 w-5 mr-2" />
              Database Configuration
            </CardTitle>
            <CardDescription>
              Configure direct database access for the application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-2">Current Mode: Mock Data</p>
                  <p>
                    The application is currently running in mock data mode. All CRUD operations are performed on local state.
                    To enable database mode, update the configuration in <code className="bg-blue-100 px-1 rounded">/src/app/config/database.config.ts</code>
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium">Database Status</Label>
                <div className="mt-1">
                  <Badge variant={dbConfig.DB_ENABLED ? 'default' : 'secondary'} className="bg-gray-500">
                    {dbConfig.DB_ENABLED ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Connection URL</Label>
                <Input
                  type="text"
                  value={dbConfig.DB_URL || 'Not configured'}
                  disabled
                  className="mt-1"
                />
              </div>

              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm font-medium mb-2">How to enable database mode:</p>
                <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
                  <li>Open <code className="bg-gray-200 px-1 rounded">/src/app/config/database.config.ts</code></li>
                  <li>Set <code className="bg-gray-200 px-1 rounded">DB_ENABLED</code> to <code className="bg-gray-200 px-1 rounded">true</code></li>
                  <li>Add your database URL, username, and password</li>
                  <li>Restart the application</li>
                  <li>The system will now read and write data directly from the database</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security & Permissions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Security & Permissions
            </CardTitle>
            <CardDescription>Your access level and permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium">Current Role</Label>
                <div className="mt-1">
                  <Badge variant="outline" className="capitalize">
                    {user?.role}
                  </Badge>
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium mb-2">Role Permissions:</p>
                <ul className="text-sm text-gray-700 space-y-1">
                  {user?.role === 'admin' && (
                    <>
                      <li>✓ Full access to all features</li>
                      <li>✓ Manage users and permissions</li>
                      <li>✓ Configure system settings</li>
                      <li>✓ Export all reports and data</li>
                    </>
                  )}
                  {user?.role === 'manager' && (
                    <>
                      <li>✓ Manage inventory and vendors</li>
                      <li>✓ Record purchases</li>
                      <li>✓ View all reports</li>
                      <li>✓ Export data</li>
                    </>
                  )}
                  {user?.role === 'staff' && (
                    <>
                      <li>✓ Update inventory quantities</li>
                      <li>✓ View inventory data</li>
                      <li>✓ Search locations</li>
                      <li>○ Limited export capabilities</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
