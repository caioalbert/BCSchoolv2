import { useState } from "react";
import { Link, useSearch } from "wouter";
import { useListInstructors, useListDisciplines } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Star, Clock, DollarSign } from "lucide-react";

export default function InstructorsPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialDiscipline = params.get("disciplineId") ? parseInt(params.get("disciplineId")!) : undefined;

  const [searchText, setSearchText] = useState("");
  const [selectedDiscipline, setSelectedDiscipline] = useState<number | undefined>(initialDiscipline);

  const { data: disciplines } = useListDisciplines();
  const { data: instructors, isLoading } = useListInstructors({
    disciplineId: selectedDiscipline,
    status: undefined,
  });

  const filtered = instructors?.filter((i) =>
    i.name.toLowerCase().includes(searchText.toLowerCase()) ||
    i.bio.toLowerCase().includes(searchText.toLowerCase()) ||
    i.skills.toLowerCase().includes(searchText.toLowerCase())
  );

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
          <h1 className="text-4xl font-bold mb-3">Instrutores</h1>
          <p className="text-muted-foreground text-lg mb-8">Profissionais aprovados e verificados pela plataforma</p>

          <div className="flex gap-4 mb-8 flex-col sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                data-testid="input-search"
                placeholder="Buscar por nome, bio ou competencias..."
                className="pl-10"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <Select
              value={selectedDiscipline?.toString() ?? "all"}
              onValueChange={(v) => setSelectedDiscipline(v === "all" ? undefined : parseInt(v))}
            >
              <SelectTrigger className="w-full sm:w-56" data-testid="select-discipline">
                <SelectValue placeholder="Todas as disciplinas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as disciplinas</SelectItem>
                {disciplines?.map((d) => (
                  <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <div key={i} className="h-52 rounded-lg bg-muted animate-pulse" />)}
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">{filtered?.length ?? 0} instrutor{(filtered?.length ?? 0) !== 1 ? "es" : ""} encontrado{(filtered?.length ?? 0) !== 1 ? "s" : ""}</p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered?.map((instructor) => (
                  <Link key={instructor.id} href={`/instructors/${instructor.id}`}>
                    <Card data-testid={`card-instructor-${instructor.id}`} className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer h-full">
                      <CardContent className="p-6 flex flex-col h-full">
                        <div className="flex items-start gap-3 mb-4">
                          <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg font-bold text-primary">{instructor.name[0]}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold">{instructor.name}</h3>
                            <div className="flex items-center gap-1 mt-0.5">
                              {instructor.rating ? (
                                <>
                                  <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                                  <span className="text-xs">{instructor.rating.toFixed(1)}</span>
                                </>
                              ) : (
                                <span className="text-xs text-muted-foreground">Novo</span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1 text-sm font-bold text-primary">
                              <DollarSign className="h-3.5 w-3.5" />
                              R$ {instructor.hourlyRate.toFixed(0)}/h
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 flex-1 mb-4">{instructor.bio}</p>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {instructor.skills.split(",").slice(0, 3).map((s, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">{s.trim()}</Badge>
                          ))}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground pt-2 border-t border-border">
                          <Clock className="h-3.5 w-3.5" />
                          {instructor.totalClasses} aulas realizadas
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
              {filtered?.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  Nenhum instrutor encontrado com esses filtros
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
