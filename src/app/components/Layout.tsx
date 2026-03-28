import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Package,
  MapPin,
  Users,
  ShoppingCart,
  Activity,
  Sparkles,
  FileText,
  Settings,
  LogOut,
  Menu,
  Search,
  Bell,
  User,
  X,
  Bot,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { getInventory } from "../services/dataService";
import { AIChatbot } from "./AIChatbot";

interface LayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Inventory", href: "/inventory", icon: Package },
  { name: "Location Finder", href: "/locations", icon: MapPin },
  { name: "Vendors", href: "/vendors", icon: Users },
  { name: "Purchases", href: "/purchases", icon: ShoppingCart },
  { name: "Activity Logs", href: "/activity", icon: Activity },
  { name: "AI Query", href: "/ai-query", icon: Sparkles },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState<
    Array<{
      id: string;
      type: "low_stock" | "update" | "system";
      title: string;
      message: string;
      timestamp: Date;
      read: boolean;
    }>
  >([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    const loadNotifications = async () => {
      const inventory = await getInventory();
      const lowStockItems = inventory.filter(
        (item) => item.currentQuantity <= item.minQuantity,
      );

      const lowStockNotifications = lowStockItems.map((item) => ({
        id: `low-stock-${item.id}`,
        type: "low_stock" as const,
        title: "Low Stock Alert",
        message: `${item.name} is running low (${item.currentQuantity} ${item.unit} remaining)`,
        timestamp: new Date(),
        read: false,
      }));

      const systemNotifications = [
        {
          id: "system-1",
          type: "system" as const,
          title: "System Update",
          message: "Inventory system is up to date",
          timestamp: new Date(Date.now() - 3600000),
          read: false,
        },
      ];

      setNotifications([...lowStockNotifications, ...systemNotifications]);
    };

    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
            <img
              src="/amg_holdings.jpeg"
              alt="AMG Holdings"
              className={`object-contain transition-all duration-300 ${sidebarOpen ? "h-18 w-18 max-w-full" : "h-8 w-8 rounded"}`}
            />
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  {sidebarOpen && <span className="ml-3">{item.name}</span>}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar toggle */}
          <div className="p-3 border-t border-gray-200">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-full"
            >
              <Menu className="h-5 w-5" />
              {sidebarOpen && <span className="ml-3">Collapse</span>}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div
        className={`transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-20"}`}
      >
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-6">
            {/* Search */}
            <div className="flex-1 max-w-lg">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search inventory, locations, vendors..."
                  className="pl-10 bg-gray-50"
                />
              </div>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setNotificationOpen(!notificationOpen)}
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                      {unreadCount}
                    </span>
                  )}
                </Button>
              </div>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {user?.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {user && (
                      <div className="text-left">
                        <div className="text-sm font-medium">{user.name}</div>
                        <div className="text-xs text-gray-500 capitalize">
                          {user.role}
                        </div>
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/settings")}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/settings")}>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">{children}</main>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white px-6 py-4 text-center text-sm text-gray-500">
          Developed by{" "}
          <span className="font-semibold text-gray-700">Caliber Engineer</span>
        </footer>
      </div>

      {/* Notification Panel */}
      {notificationOpen && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-50"
          onClick={() => setNotificationOpen(false)}
        >
          <div
            className="absolute right-0 top-0 w-96 h-full bg-white shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Notifications</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setNotificationOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <ScrollArea className="h-[calc(100%-8rem)]">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b border-gray-200 ${
                      notification.read ? "bg-gray-50" : "bg-white"
                    }`}
                  >
                    <div className="flex gap-3">
                      <Bell
                        className={`h-5 w-5 flex-shrink-0 ${
                          notification.type === "low_stock"
                            ? "text-red-500"
                            : notification.type === "system"
                              ? "text-blue-500"
                              : "text-gray-500"
                        }`}
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium">
                          {notification.title}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {notification.message}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {new Date(notification.timestamp).toLocaleString()}
                        </div>
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => markAsRead(notification.id)}
                            className="mt-2 h-7 text-xs"
                          >
                            Mark as Read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500">
                  No notifications
                </div>
              )}
            </ScrollArea>
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
              <Button
                variant="outline"
                size="sm"
                onClick={markAllAsRead}
                className="w-full"
              >
                Mark All as Read
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* AI Chatbot Flyout */}
      <AIChatbot isOpen={chatbotOpen} onClose={() => setChatbotOpen(false)} />

      {/* Chatbot FAB */}
      {!chatbotOpen && (
        <Button
          onClick={() => setChatbotOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg bg-blue-600 hover:bg-blue-700 z-40"
        >
          <Bot className="h-6 w-6" />
        </Button>
      )}
    </div>
  );
}
