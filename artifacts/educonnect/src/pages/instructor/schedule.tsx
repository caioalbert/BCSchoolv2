import { useState } from "react";
import { useGetCurrentUser, useGetInstructorAvailability, useCreateAvailabilitySlot, useDeleteAvailabilitySlot, getGetInstructorAvailabilityQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Calendar, Clock } from "lucide-react";
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function InstructorSchedule() {
  const { data: user } = useGetCurrentUser();
  const instructorId = user?.instructorId;
  const qc = useQueryClient();
  const { toast } = useToast();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showAdd, setShowAdd] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");

  const monthStr = format(currentMonth, "yyyy-MM");
  const { data: slots } = useGetInstructorAvailability(instructorId ?? 0, { month: monthStr }, {
    query: { enabled: !!instructorId, queryKey: getGetInstructorAvailabilityQueryKey(instructorId ?? 0, { month: monthStr }) },
  });

  const createSlot = useCreateAvailabilitySlot();
  const deleteSlot = useDeleteAvailabilitySlot();

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const firstDayOfWeek = getDay(startOfMonth(currentMonth));

  const slotsByDate: Record<string, typeof slots> = {};
  for (const slot of slots ?? []) {
    if (!slotsByDate[slot.date]) slotsByDate[slot.date] = [];
    slotsByDate[slot.date]!.push(slot);
  }

  const handleDayClick = (date: Date) => {
    setSelectedDate(format(date, "yyyy-MM-dd"));
    setShowAdd(true);
  };

  const handleAdd = () => {
    if (!instructorId || !selectedDate) return;
    createSlot.mutate({ id: instructorId, data: { date: selectedDate, startTime, endTime } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetInstructorAvailabilityQueryKey(instructorId, { month: monthStr }) });
        setShowAdd(false);
        toast({ title: "Horario adicionado!" });
      },
      onError: (err: any) => {
        toast({ title: "Erro", description: err?.data?.error, variant: "destructive" });
      },
    });
  };

  const handleDelete = (slotId: number) => {
    deleteSlot.mutate({ slotId }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetInstructorAvailabilityQueryKey(instructorId ?? 0, { month: monthStr }) });
        toast({ title: "Horario removido" });
      },
      onError: (err: any) => {
        toast({ title: "Erro", description: err?.data?.error, variant: "destructive" });
      },
    });
  };

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Minha Agenda</h1>
          <p className="text-muted-foreground mt-1">Defina seus horarios de disponibilidade</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>Anterior</Button>
                    <Button variant="outline" size="sm" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>Proximo</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"].map((d) => (
                    <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={i} />)}
                  {days.map((day) => {
                    const dateStr = format(day, "yyyy-MM-dd");
                    const daySlots = slotsByDate[dateStr] ?? [];
                    const hasSlots = daySlots.length > 0;
                    const isCurrentMonth = isSameMonth(day, currentMonth);
                    return (
                      <div
                        key={dateStr}
                        onClick={() => handleDayClick(day)}
                        className={`p-1 rounded-lg cursor-pointer text-center min-h-[56px] border transition-colors ${
                          hasSlots
                            ? "border-primary/40 bg-primary/5 hover:bg-primary/10"
                            : "border-transparent hover:border-border hover:bg-muted/50"
                        } ${!isCurrentMonth ? "opacity-30" : ""}`}
                      >
                        <span className="text-sm">{format(day, "d")}</span>
                        {hasSlots && (
                          <div className="mt-1 flex flex-wrap gap-0.5 justify-center">
                            {daySlots.slice(0, 2).map((s) => (
                              <div key={s.id} className={`w-1.5 h-1.5 rounded-full ${s.isBooked ? "bg-green-500" : "bg-primary"}`} />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary" />Disponível</div>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500" />Agendado</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Slots List */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Horarios do mes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {slots?.length === 0 ? (
                  <div className="text-center py-6">
                    <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                    <p className="text-sm text-muted-foreground">Clique em um dia no calendario para adicionar horarios</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {Object.entries(slotsByDate).sort().map(([date, dateSlots]) => (
                      <div key={date} className="mb-3">
                        <p className="text-xs font-semibold text-muted-foreground mb-1">
                          {format(parseISO(date), "dd/MM - EEEE", { locale: ptBR })}
                        </p>
                        {dateSlots?.map((slot) => (
                          <div key={slot.id} className="flex items-center justify-between py-1.5">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{slot.startTime} - {slot.endTime}</span>
                              {slot.isBooked && <Badge variant="secondary" className="text-xs">Agendado</Badge>}
                            </div>
                            {!slot.isBooked && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 w-7 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                                onClick={() => handleDelete(slot.id)}
                                data-testid={`button-delete-slot-${slot.id}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Add Slot Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar horario em {selectedDate}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Hora de início</Label>
                <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              </div>
              <div>
                <Label>Hora de termino</Label>
                <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
              </div>
            </div>
            <Button className="w-full" onClick={handleAdd} disabled={createSlot.isPending}>
              <Plus className="h-4 w-4 mr-1" />
              {createSlot.isPending ? "Salvando..." : "Adicionar horario"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
