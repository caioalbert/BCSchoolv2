import { Link } from "wouter";
import { useGetInstructorStats, useListBookings, useGetCurrentUser } from "@workspace/api-client-react";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Calendar, CheckCircle, DollarSign, TrendingUp, Clock, ExternalLink, ArrowRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function InstructorDashboard() {
  const { data: user } = useGetCurrentUser();
  const { data: stats } = useGetInstructorStats();
  const { data: bookings } = useListBookings({});

  const upcoming = bookings?.filter((b) => b.status === "confirmed" && new Date(b.scheduledAt) > new Date()) ?? [];

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Bem-vindo, {user?.name?.split(" ")[0]}</h1>
          <p className="text-muted-foreground mt-1">Gerencie suas aulas e disponibilidade</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: BookOpen, label: "Total de aulas", value: stats?.totalClasses ?? 0, color: "text-primary bg-primary/10" },
            { icon: Calendar, label: "Proximas aulas", value: stats?.upcomingClasses ?? 0, color: "text-blue-600 bg-blue-100" },
            { icon: CheckCircle, label: "Concluídas", value: stats?.completedClasses ?? 0, color: "text-green-600 bg-green-100" },
            { icon: DollarSign, label: "Ganhos totais", value: `R$ ${(stats?.totalEarnings ?? 0).toFixed(0)}`, color: "text-purple-600 bg-purple-100" },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Proximas aulas</CardTitle>
              <Link href="/instructor/classes">
                <Button variant="ghost" size="sm">Ver todas <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
              </Link>
            </CardHeader>
            <CardContent>
              {upcoming.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-40" />
                  <p className="text-sm text-muted-foreground">Nenhuma aula agendada</p>
                  <Link href="/instructor/schedule">
                    <Button variant="outline" size="sm" className="mt-3">Gerenciar disponibilidade</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcoming.slice(0, 4).map((b) => (
                    <div key={b.id} className="p-3 rounded-lg border border-border">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium">{format(parseISO(b.scheduledAt), "dd/MM/yyyy 'as' HH:mm", { locale: ptBR })}</p>
                          <p className="text-xs text-muted-foreground">{b.hours}h · R$ {b.totalPrice.toFixed(2)}</p>
                        </div>
                        <Badge variant="secondary" className="text-xs">Confirmada</Badge>
                      </div>
                      {b.meetLink && (
                        <a href={b.meetLink} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="mt-2 text-xs h-7">
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Google Meet
                          </Button>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Acoes rapidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/instructor/schedule">
                <div className="p-4 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/5 transition-colors cursor-pointer flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Gerenciar agenda</p>
                    <p className="text-xs text-muted-foreground">Defina seus horarios disponíveis</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
                </div>
              </Link>
              <Link href="/instructor/profile">
                <div className="p-4 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/5 transition-colors cursor-pointer flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Atualizar perfil</p>
                    <p className="text-xs text-muted-foreground">Bio, competencias e valor/hora</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
                </div>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
