import { useState } from "react";
import { useListAllBookings } from "@workspace/api-client-react";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExternalLink } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const statusMap: Record<string, { label: string; className: string }> = {
  confirmed: { label: "Confirmada", className: "bg-blue-100 text-blue-700" },
  completed: { label: "Concluída", className: "bg-green-100 text-green-700" },
  pending: { label: "Pendente", className: "bg-yellow-100 text-yellow-700" },
  cancelled: { label: "Cancelada", className: "bg-red-100 text-red-700" },
};

export default function AdminBookings() {
  const [statusFilter, setStatusFilter] = useState("all");
  const { data: bookings, isLoading } = useListAllBookings({});

  const filtered = statusFilter === "all" ? bookings : bookings?.filter((b) => b.status === statusFilter);

  return (
    <AppShell>
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Todas as Aulas</h1>
            <p className="text-muted-foreground mt-1">{bookings?.length ?? 0} aulas no total</p>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="confirmed">Confirmadas</SelectItem>
              <SelectItem value="completed">Concluídas</SelectItem>
              <SelectItem value="cancelled">Canceladas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />)}</div>
        ) : filtered?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Nenhuma aula encontrada</div>
        ) : (
          <div className="space-y-3">
            {filtered?.map((booking) => {
              const s = statusMap[booking.status];
              return (
                <Card key={booking.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${s?.className ?? "bg-gray-100 text-gray-700"}`}>
                            {s?.label ?? booking.status}
                          </span>
                          <span className="text-sm">{booking.studentName}</span>
                          <span className="text-muted-foreground text-sm">com</span>
                          <span className="text-sm font-medium">{booking.instructorName}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {booking.disciplineName} · {format(parseISO(booking.scheduledAt), "dd/MM/yyyy 'as' HH:mm", { locale: ptBR })} · {booking.hours}h · R$ {booking.totalPrice.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Confirmacoes: Aluno {booking.studentConfirmed ? "✓" : "✗"} · Instrutor {booking.instructorConfirmed ? "✓" : "✗"}
                        </p>
                      </div>
                      {booking.meetLink && (
                        <a href={booking.meetLink} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm">
                            <ExternalLink className="h-3.5 w-3.5 mr-1" />
                            Meet
                          </Button>
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
