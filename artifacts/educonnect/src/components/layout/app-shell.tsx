import { Link, useLocation } from "wouter";
import { useAuth } from "@/components/auth-provider";
import { useLogout, getGetCurrentUserQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, Calendar, BookOpen, Users, MessageSquare, Settings,
  LogOut, GraduationCap, ChevronRight
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const studentNav: NavItem[] = [
  { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
  { label: "Minhas Aulas", href: "/student/bookings", icon: BookOpen },
  { label: "Instrutores", href: "/instructors", icon: Users },
  { label: "Mensagens", href: "/student/messages", icon: MessageSquare },
];

const instructorNav: NavItem[] = [
  { label: "Dashboard", href: "/instructor/dashboard", icon: LayoutDashboard },
  { label: "Agenda", href: "/instructor/schedule", icon: Calendar },
  { label: "Aulas", href: "/instructor/classes", icon: BookOpen },
  { label: "Perfil", href: "/instructor/profile", icon: Settings },
  { label: "Mensagens", href: "/instructor/messages", icon: MessageSquare },
];

const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Instrutores", href: "/admin/instructors", icon: Users },
  { label: "Aulas", href: "/admin/bookings", icon: BookOpen },
  { label: "Disciplinas", href: "/admin/disciplines", icon: GraduationCap },
  { label: "Mensagens", href: "/admin/messages", icon: MessageSquare },
];

function NavLink({ item }: { item: NavItem }) {
  const [location] = useLocation();
  const active = location === item.href;
  return (
    <Link href={item.href}>
      <div data-testid={`nav-${item.label.toLowerCase()}`}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
          active
            ? "bg-sidebar-accent text-sidebar-foreground"
            : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
        }`}>
        <item.icon className="h-4 w-4 flex-shrink-0" />
        {item.label}
        {active && <ChevronRight className="h-3.5 w-3.5 ml-auto text-sidebar-primary" />}
      </div>
    </Link>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const logout = useLogout();

  const nav = user?.role === "admin" ? adminNav : user?.role === "instructor" ? instructorNav : studentNav;
  const roleLabel = user?.role === "admin" ? "Administrador" : user?.role === "instructor" ? "Instrutor" : "Aluno";

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        qc.clear();
        window.location.href = "/";
      },
    });
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* SIDEBAR */}
      <aside className="w-64 bg-sidebar flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-sidebar-border">
          <Link href="/">
            <span className="text-xl font-bold text-sidebar-foreground tracking-tight">EduConnect</span>
          </Link>
        </div>

        <div className="px-4 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-sidebar-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-sidebar-primary">{user?.name?.[0] ?? "?"}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.name}</p>
              <p className="text-xs text-sidebar-foreground/50">{roleLabel}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {nav.map((item) => <NavLink key={item.href} item={item} />)}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
