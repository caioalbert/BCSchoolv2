import { useState } from "react";
import { Link } from "wouter";
import { useListDisciplines, useListInstructors } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Search, ArrowRight, Users } from "lucide-react";

export default function DisciplinesPage() {
  const [search, setSearch] = useState("");
  const { data: disciplines, isLoading } = useListDisciplines();

  const filtered = disciplines?.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.description.toLowerCase().includes(search.toLowerCase()) ||
    d.category.toLowerCase().includes(search.toLowerCase())
  );

  const categories = [...new Set(filtered?.map((d) => d.category) ?? [])];

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/"><span className="text-xl font-bold text-primary">EduConnect</span></Link>
          <div className="flex items-center gap-3">
            <Link href="/login"><Button variant="outline" size="sm">Entrar</Button></Link>
            <Link href="/register/student"><Button size="sm">Cadastrar</Button></Link>
          </div>
        </div>
      </nav>
      <div className="pt-24 pb-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-10">
            <h1 className="text-4xl font-bold mb-3">Disciplinas</h1>
            <p className="text-muted-foreground text-lg">Explore as areas de ensino disponíveis na plataforma</p>
          </div>
          <div className="relative mb-8 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              data-testid="input-search"
              placeholder="Buscar disciplinas..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-40 rounded-lg bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-10">
              {categories.map((cat) => (
                <div key={cat}>
                  <div className="flex items-center gap-2 mb-4">
                    <h2 className="text-lg font-semibold">{cat}</h2>
                    <Badge variant="secondary">{filtered?.filter((d) => d.category === cat).length}</Badge>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered?.filter((d) => d.category === cat).map((d) => (
                      <Link key={d.id} href={`/instructors?disciplineId=${d.id}`}>
                        <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group h-full">
                          <CardContent className="p-5 flex flex-col h-full">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                              <BookOpen className="h-5 w-5 text-primary" />
                            </div>
                            <h3 className="font-semibold mb-1">{d.name}</h3>
                            <p className="text-sm text-muted-foreground flex-1 line-clamp-2">{d.description}</p>
                            <div className="mt-3 flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Users className="h-3.5 w-3.5" />
                                {d.instructorCount} instrutor{d.instructorCount !== 1 ? "es" : ""}
                              </div>
                              <ArrowRight className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              {filtered?.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  Nenhuma disciplina encontrada para "{search}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
