import { useState } from "react";
import { useListInstructors, useApproveInstructor, useRejectInstructor, getListInstructorsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock } from "lucide-react";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const statusLabels: Record<string, string> = {
  pending: "Pendente",
  approved: "Aprovado",
  rejected: "Rejeitado",
};

export default function AdminInstructors() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const { data: instructors, isLoading } = useListInstructors({ status: statusFilter as any, disciplineId: undefined });
  const approve = useApproveInstructor();
  const reject = useRejectInstructor();
  const qc = useQueryClient();
  const { toast } = useToast();

  const handleApprove = (id: number) => {
    approve.mutate({ id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListInstructorsQueryKey() });
        toast({ title: "Instrutor aprovado!" });
      },
    });
  };

  const handleReject = () => {
    if (!rejectId) return;
    reject.mutate({ id: rejectId, data: { reason: rejectReason || null } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListInstructorsQueryKey() });
        setRejectId(null);
        setRejectReason("");
        toast({ title: "Instrutor rejeitado" });
      },
    });
  };

  return (
    <AppShell>
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Instrutores</h1>
            <p className="text-muted-foreground mt-1">Gerencie os instrutores da plataforma</p>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pendentes</SelectItem>
              <SelectItem value="approved">Aprovados</SelectItem>
              <SelectItem value="rejected">Rejeitados</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />)}</div>
        ) : instructors?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            {statusFilter === "pending" ? "Nenhum instrutor aguardando aprovacao" : `Nenhum instrutor ${statusLabels[statusFilter]?.toLowerCase()}`}
          </div>
        ) : (
          <div className="space-y-4">
            {instructors?.map((instructor) => (
              <Card key={instructor.id} data-testid={`instructor-card-${instructor.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                        <span className="text-lg font-bold text-primary">{instructor.name[0]}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{instructor.name}</h3>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[instructor.status]}`}>
                            {statusLabels[instructor.status]}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{instructor.email}</p>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{instructor.bio}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span>R$ {instructor.hourlyRate.toFixed(0)}/h</span>
                          <span>{instructor.skills}</span>
                        </div>
                        {instructor.disciplines.length > 0 && (
                          <div className="flex gap-1 flex-wrap mt-2">
                            {instructor.disciplines.map((d) => (
                              <Badge key={d.id} variant="secondary" className="text-xs">{d.name}</Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    {instructor.status === "pending" && (
                      <div className="flex gap-2 flex-shrink-0">
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleApprove(instructor.id)}
                          disabled={approve.isPending}
                          data-testid={`button-approve-${instructor.id}`}
                        >
                          <CheckCircle className="h-3.5 w-3.5 mr-1" />
                          Aprovar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-500 border-red-200 hover:bg-red-50"
                          onClick={() => setRejectId(instructor.id)}
                          data-testid={`button-reject-${instructor.id}`}
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1" />
                          Rejeitar
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!rejectId} onOpenChange={() => { setRejectId(null); setRejectReason(""); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar instrutor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-3">Opcional: informe o motivo da rejeicao</p>
              <Textarea
                placeholder="Motivo (opcional)..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="resize-none"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="destructive" onClick={handleReject} disabled={reject.isPending}>
                {reject.isPending ? "Rejeitando..." : "Confirmar rejeicao"}
              </Button>
              <Button variant="outline" onClick={() => setRejectId(null)}>Cancelar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
