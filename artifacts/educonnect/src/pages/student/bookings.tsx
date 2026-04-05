import { useState } from "react";
import { Link } from "wouter";
import { useListBookings, useConfirmBookingStudent, useCancelBooking, getListBookingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ExternalLink, CheckCircle, XCircle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    confirmed: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    cancelled: "bg-red-100 text-red-700",
  };
  const labels: Record<string, string> = {
    confirmed: "Confirmada",
    completed: "Concluída",
    pending: "Pendente",
    cancelled: "Cancelada",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${map[status] ?? "bg-gray-100 text-gray-700"}`}>
      {labels[status] ?? status}
    </span>
  );
}

export default function StudentBookings() {
  const [statusFilter, setStatusFilter] = useState("all");
  const { data: bookings, isLoading } = useListBookings({});
  const confirmStudent = useConfirmBookingStudent();
  const cancel = useCancelBooking();
  const qc = useQueryClient();
  const { toast } = useToast();

  const filtered = statusFilter === "all" ? bookings : bookings?.filter((b) => b.status === statusFilter);

  const handleConfirm = (id: number) => {
    confirmStudent.mutate({ id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        toast({ title: "Aula confirmada!", description: "Obrigado por confirmar a realizacao da aula." });
      },
    });
  };

  const handleCancel = (id: number) => {
    cancel.mutate({ id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        toast({ title: "Aula cancelada" });
      },
    });
  };

  return (
    <AppShell>
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Minhas Aulas</h1>
            <p className="text-muted-foreground mt-1">Gerencie suas aulas agendadas</p>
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
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />)}
          </div>
        ) : filtered?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p>Nenhuma aula encontrada</p>
            <Link href="/instructors">
              <Button className="mt-4">Agendar uma aula</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered?.map((booking) => (
              <Card key={booking.id} data-testid={`booking-card-${booking.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={booking.status} />
                        <span className="text-xs text-muted-foreground">
                          {format(parseISO(booking.scheduledAt), "EEEE, d 'de' MMMM 'de' yyyy 'as' HH:mm", { locale: ptBR })}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{booking.hours} hora{booking.hours > 1 ? "s" : ""} · R$ {booking.totalPrice.toFixed(2)}</p>

                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span>Aluno: {booking.studentConfirmed ? "Confirmou" : "Aguardando"}</span>
                        <span>Instrutor: {booking.instructorConfirmed ? "Confirmou" : "Aguardando"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {booking.meetLink && booking.status === "confirmed" && (
                        <a href={booking.meetLink} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm">
                            <ExternalLink className="h-3.5 w-3.5 mr-1" />
                            Entrar na reuniao
                          </Button>
                        </a>
                      )}
                      {booking.status === "confirmed" && !booking.studentConfirmed && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 border-green-200 hover:bg-green-50"
                          onClick={() => handleConfirm(booking.id)}
                          disabled={confirmStudent.isPending}
                          data-testid={`button-confirm-${booking.id}`}
                        >
                          <CheckCircle className="h-3.5 w-3.5 mr-1" />
                          Confirmar aula
                        </Button>
                      )}
                      {booking.status === "confirmed" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleCancel(booking.id)}
                          disabled={cancel.isPending}
                          data-testid={`button-cancel-${booking.id}`}
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1" />
                          Cancelar
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
