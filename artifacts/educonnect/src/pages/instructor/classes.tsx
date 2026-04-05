import { useListBookings, useConfirmBookingInstructor, getListBookingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ExternalLink, CheckCircle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const statusMap: Record<string, { label: string; className: string }> = {
  confirmed: { label: "Confirmada", className: "bg-blue-100 text-blue-700" },
  completed: { label: "Concluída", className: "bg-green-100 text-green-700" },
  pending: { label: "Pendente", className: "bg-yellow-100 text-yellow-700" },
  cancelled: { label: "Cancelada", className: "bg-red-100 text-red-700" },
};

export default function InstructorClasses() {
  const { data: bookings, isLoading } = useListBookings({});
  const confirmInstructor = useConfirmBookingInstructor();
  const qc = useQueryClient();
  const { toast } = useToast();

  const handleConfirm = (id: number) => {
    confirmInstructor.mutate({ id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        toast({ title: "Aula confirmada!" });
      },
    });
  };

  const sorted = [...(bookings ?? [])].sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime());

  return (
    <AppShell>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-2">Minhas Aulas</h1>
        <p className="text-muted-foreground mb-8">Historico e proximas aulas</p>

        {isLoading ? (
          <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />)}</div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Nenhuma aula ainda</div>
        ) : (
          <div className="space-y-4">
            {sorted.map((booking) => {
              const s = statusMap[booking.status] ?? { label: booking.status, className: "bg-gray-100 text-gray-700" };
              return (
                <Card key={booking.id} data-testid={`class-card-${booking.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.className}`}>
                            {s.label}
                          </span>
                          <span className="text-sm text-muted-foreground">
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
                        {booking.meetLink && (
                          <a href={booking.meetLink} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm">
                              <ExternalLink className="h-3.5 w-3.5 mr-1" />
                              Google Meet
                            </Button>
                          </a>
                        )}
                        {booking.status === "confirmed" && !booking.instructorConfirmed && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 border-green-200 hover:bg-green-50"
                            onClick={() => handleConfirm(booking.id)}
                            disabled={confirmInstructor.isPending}
                            data-testid={`button-confirm-instructor-${booking.id}`}
                          >
                            <CheckCircle className="h-3.5 w-3.5 mr-1" />
                            Confirmar realizacao
                          </Button>
                        )}
                      </div>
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
