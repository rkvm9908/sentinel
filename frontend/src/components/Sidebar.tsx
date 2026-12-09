
import {
  ShieldCheck,
  LayoutDashboard,
  History,
  Settings,
  LogOut,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

export default function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  const { user, signOut } = useAuth();

  const navigationItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "history",
      label: "Scan History",
      icon: History,
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
    },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to sign out. Please try again.");
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <ShieldCheck size={28} />
        <h2>Sentinel</h2>
      </div>

      <nav className="sidebar-navigation">
        <p className="sidebar-section-title">MENU</p>

        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.id}
              className={
                activePage === item.id
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        {user && (
          <>
            <p className="sidebar-user-email">
              {user.email}
            </p>

            <button
              type="button"
              className="sidebar-link"
              onClick={handleLogout}
            >
              <LogOut size={19} />
              <span>Sign Out</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
