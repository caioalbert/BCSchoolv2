import { Link } from "wouter";
import { useListBookings, useGetCurrentUser } from "@workspace/api-client-react";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Calendar, CheckCircle, Clock, ExternalLink, ArrowRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

function statusBadge(status: string) {
  const map: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    confirmed: { label: "Confirmada", variant: "default" },
    completed: { label: "Concluída", variant: "secondary" },
    pending: { label: "Pendente", variant: "outline" },
    cancelled: { label: "Cancelada", variant: "destructive" },
  };
  const s = map[status] ?? { label: status, variant: "outline" };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

export default function StudentDashboard() {
  const { data: user } = useGetCurrentUser();
  const { data: bookings, isLoading } = useListBookings({});

  const upcoming = bookings?.filter((b) => b.status === "confirmed" && new Date(b.scheduledAt) > new Date()) ?? [];
  const completed = bookings?.filter((b) => b.status === "completed") ?? [];
  const total = bookings?.length ?? 0;

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Bem-vindo, {user?.name?.split(" ")[0]}</h1>
          <p className="text-muted-foreground mt-1">Acompanhe suas aulas e progresso</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{total}</p>
                  <p className="text-xs text-muted-foreground">Total de aulas</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{upcoming.length}</p>
                  <p className="text-xs text-muted-foreground">Proximas aulas</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completed.length}</p>
                  <p className="text-xs text-muted-foreground">Concluídas</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Classes */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Proximas aulas</CardTitle>
              <Link href="/student/bookings"><Button variant="ghost" size="sm">Ver todas <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button></Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 rounded bg-muted animate-pulse" />)}</div>
              ) : upcoming.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-40" />
                  <p className="text-sm text-muted-foreground">Nenhuma aula agendada</p>
                  <Link href="/instructors"><Button variant="outline" size="sm" className="mt-3">Encontrar instrutor</Button></Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcoming.slice(0, 4).map((booking) => (
                    <Link key={booking.id} href={`/student/bookings/${booking.id}`}>
                      <div data-testid={`booking-${booking.id}`} className="p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/5 transition-colors cursor-pointer">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{format(parseISO(booking.scheduledAt), "dd/MM/yyyy 'as' HH:mm", { locale: ptBR })}</p>
                            <p className="text-xs text-muted-foreground">{booking.hours}h · R$ {booking.totalPrice.toFixed(2)}</p>
                          </div>
                          {statusBadge(booking.status)}
                        </div>
                        {booking.meetLink && (
                          <a href={booking.meetLink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                            <Button variant="outline" size="sm" className="mt-2 text-xs h-7">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Google Meet
                            </Button>
                          </a>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Comecar a aprender</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/disciplines">
                <div className="p-4 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/5 transition-colors cursor-pointer flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Explorar disciplinas</p>
                    <p className="text-xs text-muted-foreground">Veja todas as areas disponíveis</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
                </div>
              </Link>
              <Link href="/instructors">
                <div className="p-4 rounded-lg border border-border hover:border-primary/40 hover:bg-accent/5 transition-colors cursor-pointer flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Encontrar instrutores</p>
                    <p className="text-xs text-muted-foreground">Agende uma aula 1 a 1</p>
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
