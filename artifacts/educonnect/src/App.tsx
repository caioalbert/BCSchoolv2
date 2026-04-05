import { Switch, Route, Redirect, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/api";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { Toaster } from "@/components/ui/toaster";

import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/auth/login";
import RegisterStudentPage from "@/pages/auth/register-student";
import RegisterInstructorPage from "@/pages/auth/register-instructor";
import DisciplinesPage from "@/pages/disciplines";
import InstructorsPage from "@/pages/instructors";
import InstructorProfilePage from "@/pages/instructor-profile";

import StudentDashboard from "@/pages/student/dashboard";
import StudentBookings from "@/pages/student/bookings";
import StudentMessages from "@/pages/student/messages";

import InstructorDashboard from "@/pages/instructor/dashboard";
import InstructorSchedule from "@/pages/instructor/schedule";
import InstructorClasses from "@/pages/instructor/classes";
import InstructorProfile from "@/pages/instructor/profile";
import InstructorMessages from "@/pages/instructor/messages";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminInstructors from "@/pages/admin/instructors";
import AdminBookings from "@/pages/admin/bookings";
import AdminDisciplines from "@/pages/admin/disciplines";
import AdminMessages from "@/pages/admin/messages";

function ProtectedRoute({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: string | string[];
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground animate-pulse">Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (role) {
    const roles = Array.isArray(role) ? role : [role];
    if (!roles.includes(user.role)) {
      const dashboardMap: Record<string, string> = {
        student: "/student/dashboard",
        instructor: "/instructor/dashboard",
        admin: "/admin/dashboard",
      };
      return <Redirect to={dashboardMap[user.role] ?? "/"} />;
    }
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register/student" component={RegisterStudentPage} />
      <Route path="/register/instructor" component={RegisterInstructorPage} />
      <Route path="/disciplines" component={DisciplinesPage} />
      <Route path="/instructors" component={InstructorsPage} />
      <Route path="/instructors/:id" component={InstructorProfilePage} />

      <Route path="/student/dashboard">
        <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
      </Route>
      <Route path="/student/bookings">
        <ProtectedRoute role="student"><StudentBookings /></ProtectedRoute>
      </Route>
      <Route path="/student/messages">
        <ProtectedRoute role="student"><StudentMessages /></ProtectedRoute>
      </Route>

      <Route path="/instructor/dashboard">
        <ProtectedRoute role="instructor"><InstructorDashboard /></ProtectedRoute>
      </Route>
      <Route path="/instructor/schedule">
        <ProtectedRoute role="instructor"><InstructorSchedule /></ProtectedRoute>
      </Route>
      <Route path="/instructor/classes">
        <ProtectedRoute role="instructor"><InstructorClasses /></ProtectedRoute>
      </Route>
      <Route path="/instructor/profile">
        <ProtectedRoute role="instructor"><InstructorProfile /></ProtectedRoute>
      </Route>
      <Route path="/instructor/messages">
        <ProtectedRoute role="instructor"><InstructorMessages /></ProtectedRoute>
      </Route>

      <Route path="/admin/dashboard">
        <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
      </Route>
      <Route path="/admin/instructors">
        <ProtectedRoute role="admin"><AdminInstructors /></ProtectedRoute>
      </Route>
      <Route path="/admin/bookings">
        <ProtectedRoute role="admin"><AdminBookings /></ProtectedRoute>
      </Route>
      <Route path="/admin/disciplines">
        <ProtectedRoute role="admin"><AdminDisciplines /></ProtectedRoute>
      </Route>
      <Route path="/admin/messages">
        <ProtectedRoute role="admin"><AdminMessages /></ProtectedRoute>
      </Route>

      <Route><Redirect to="/" /></Route>
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppRoutes />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}
