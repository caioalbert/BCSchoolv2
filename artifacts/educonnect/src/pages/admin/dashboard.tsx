import { useGetDashboardSummary, useGetRecentBookings } from "@workspace/api-client-react";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, CheckCircle, DollarSign, Clock, MessageSquare } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const statusMap: Record<string, { label: string; className: string }> = {
  confirmed: { label: "Confirmada", className: "bg-blue-100 text-blue-700" },
  completed: { label: "Concluída", className: "bg-green-100 text-green-700" },
  pending: { label: "Pendente", className: "bg-yellow-100 text-yellow-700" },
  cancelled: { label: "Cancelada", className: "bg-red-100 text-red-700" },
};

export default function AdminDashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();
  const { data: recentBookings } = useGetRecentBookings();

  const stats = [
    { icon: Users, label: "Total de alunos", value: summary?.totalStudents ?? 0, color: "text-primary bg-primary/10" },
    { icon: Users, label: "Total de instrutores", value: summary?.totalInstructors ?? 0, color: "text-accent bg-accent/10" },
    { icon: Clock, label: "Instrutores pendentes", value: summary?.pendingInstructors ?? 0, color: "text-yellow-600 bg-yellow-100", highlight: (summary?.pendingInstructors ?? 0) > 0 },
    { icon: BookOpen, label: "Total de aulas", value: summary?.totalBookings ?? 0, color: "text-blue-600 bg-blue-100" },
    { icon: CheckCircle, label: "Aulas concluídas", value: summary?.completedBookings ?? 0, color: "text-green-600 bg-green-100" },
    { icon: DollarSign, label: "Receita total", value: `R$ ${(summary?.totalRevenue ?? 0).toFixed(2)}`, color: "text-emerald-600 bg-emerald-100" },
    { icon: MessageSquare, label: "Mensagens sem resposta", value: summary?.unreadMessages ?? 0, color: "text-red-500 bg-red-100", highlight: (summary?.unreadMessages ?? 0) > 0 },
  ];

  return (
    <AppShell>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-2">Painel Administrativo</h1>
        <p className="text-muted-foreground mb-8">Visao geral da plataforma</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label} className={stat.highlight ? "ring-2 ring-yellow-400" : ""}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${stat.color}`}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xl font-bold">{isLoading ? "..." : stat.value}</p>
                    <p className="text-xs text-muted-foreground leading-tight">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aulas recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {recentBookings?.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhuma aula ainda</p>
            ) : (
              <div className="space-y-3">
                {recentBookings?.map((b) => {
                  const s = statusMap[b.status];
                  return (
                    <div key={b.id} className="flex items-center justify-between gap-4 p-3 rounded-lg border border-border">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{b.studentName} com {b.instructorName}</p>
                        <p className="text-xs text-muted-foreground">{b.disciplineName} · {format(parseISO(b.scheduledAt), "dd/MM/yyyy", { locale: ptBR })} · R$ {b.totalPrice.toFixed(2)}</p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${s?.className ?? "bg-gray-100 text-gray-700"}`}>
                        {s?.label ?? b.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
