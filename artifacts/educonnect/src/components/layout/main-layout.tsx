import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-primary">EduConnect</Link>
          <nav className="flex gap-4">
            <Link href="/disciplines" className="text-sm font-medium hover:text-primary">Disciplines</Link>
            <Link href="/instructors" className="text-sm font-medium hover:text-primary">Instructors</Link>
          </nav>
          <div className="flex gap-4">
            <Link href="/login" className="text-sm font-medium hover:text-primary mt-2">Log in</Link>
            <Button asChild><Link href="/register/student">Sign up</Link></Button>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t py-8 mt-12 bg-white">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} EduConnect. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
