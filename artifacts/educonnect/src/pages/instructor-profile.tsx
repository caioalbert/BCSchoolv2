import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { useGetInstructor, useCreateBooking, useListDisciplines, getListBookingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Star, Clock, DollarSign, Calendar, CheckCircle, ExternalLink } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function InstructorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const instructorId = parseInt(id);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: instructor, isLoading } = useGetInstructor(instructorId, {
    query: { queryKey: ["getInstructor", instructorId] },
  });

  const createBooking = useCreateBooking();
  const [showBook, setShowBook] = useState(false);
  const [selectedDiscipline, setSelectedDiscipline] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [hours, setHours] = useState(1);
  const [notes, setNotes] = useState("");
  const [bookingDone, setBookingDone] = useState<any>(null);

  const availableSlots = instructor?.availability?.filter((s) => !s.isBooked) ?? [];

  // Group available slots by date
  const slotsByDate: Record<string, typeof availableSlots> = {};
  for (const slot of availableSlots) {
    if (!slotsByDate[slot.date]) slotsByDate[slot.date] = [];
    slotsByDate[slot.date].push(slot);
  }

  const handleBook = () => {
    if (!user) { setLocation("/login"); return; }
    if (user.role !== "student") { toast({ title: "Apenas alunos podem agendar aulas", variant: "destructive" }); return; }
    setShowBook(true);
  };

  const submitBooking = () => {
    if (!selectedDiscipline || !selectedSlot) {
      toast({ title: "Selecione a disciplina e o horario", variant: "destructive" });
      return;
    }
    createBooking.mutate({
      data: {
        instructorId,
        disciplineId: selectedDiscipline,
        availabilitySlotId: selectedSlot,
        hours,
        notes: notes || null,
      },
    }, {
      onSuccess: (booking: any) => {
        setBookingDone(booking);
        qc.invalidateQueries({ queryKey: getListBookingsQueryKey() });
      },
      onError: (err: any) => {
        toast({ title: "Erro ao agendar", description: err?.data?.error, variant: "destructive" });
      },
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Carregando perfil...</div>
      </div>
    );
  }

  if (!instructor) {
    return <div className="min-h-screen flex items-center justify-center">Instrutor nao encontrado</div>;
  }

  const totalPrice = (instructor.hourlyRate * hours).toFixed(2);

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/"><span className="text-xl font-bold text-primary">EduConnect</span></Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Link href={`/${user.role}/dashboard`}><Button variant="outline" size="sm">Minha conta</Button></Link>
            ) : (
              <Link href="/login"><Button variant="outline" size="sm">Entrar</Button></Link>
            )}
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-16 px-6 max-w-5xl mx-auto">
        <Link href="/instructors">
          <Button variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-1" /> Voltar aos instrutores
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* LEFT: Profile */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                    <span className="text-3xl font-bold text-primary">{instructor.name[0]}</span>
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">{instructor.name}</h1>
                    <div className="flex items-center gap-2 mt-1">
                      {instructor.rating ? (
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{instructor.rating.toFixed(1)}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Novo instrutor</span>
                      )}
                      <span className="text-muted-foreground">·</span>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {instructor.totalClasses} aulas
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-muted-foreground leading-relaxed mb-6">{instructor.bio}</p>

                <div className="mb-4">
                  <h3 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">Competencias</h3>
                  <div className="flex flex-wrap gap-2">
                    {instructor.skills.split(",").map((s, i) => (
                      <Badge key={i} variant="secondary">{s.trim()}</Badge>
                    ))}
                  </div>
                </div>

                {instructor.disciplines.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">Disciplinas</h3>
                    <div className="flex flex-wrap gap-2">
                      {instructor.disciplines.map((d) => (
                        <Badge key={d.id} className="bg-primary/10 text-primary">{d.name}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Availability */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Horarios disponíveis
                </CardTitle>
              </CardHeader>
              <CardContent>
                {availableSlots.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Nenhum horario disponível no momento.</p>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(slotsByDate).sort().map(([date, slots]) => (
                      <div key={date}>
                        <p className="text-sm font-medium mb-2">
                          {format(parseISO(date), "EEEE, d 'de' MMMM", { locale: ptBR })}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {slots.map((slot) => (
                            <Badge key={slot.id} variant="outline" className="text-xs py-1 px-2">
                              {slot.startTime} - {slot.endTime}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* RIGHT: Booking card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <span className="text-2xl font-bold">R$ {instructor.hourlyRate.toFixed(0)}</span>
                  <span className="text-muted-foreground">/hora</span>
                </div>
                <Button
                  data-testid="button-book"
                  className="w-full"
                  onClick={handleBook}
                  disabled={availableSlots.length === 0}
                >
                  {availableSlots.length === 0 ? "Sem horarios disponíveis" : "Agendar aula"}
                </Button>
                <p className="text-xs text-muted-foreground text-center mt-3">Link do Google Meet enviado apos o agendamento</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* BOOKING DIALOG */}
      <Dialog open={showBook} onOpenChange={setShowBook}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{bookingDone ? "Aula agendada!" : `Agendar com ${instructor.name}`}</DialogTitle>
          </DialogHeader>

          {bookingDone ? (
            <div className="space-y-4 text-center py-4">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
              <p className="font-medium">Aula confirmada!</p>
              <p className="text-sm text-muted-foreground">Voce ja pode acessar o link da reuniao abaixo:</p>
              {bookingDone.meetLink && (
                <a href={bookingDone.meetLink} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="w-full">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Acessar Google Meet
                  </Button>
                </a>
              )}
              <Button className="w-full" onClick={() => { setShowBook(false); setLocation("/student/bookings"); }}>
                Ver minhas aulas
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label>Disciplina</Label>
                <Select onValueChange={(v) => setSelectedDiscipline(parseInt(v))}>
                  <SelectTrigger data-testid="select-book-discipline">
                    <SelectValue placeholder="Selecione a disciplina" />
                  </SelectTrigger>
                  <SelectContent>
                    {instructor.disciplines.map((d) => (
                      <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Horario disponível</Label>
                <Select onValueChange={(v) => setSelectedSlot(parseInt(v))}>
                  <SelectTrigger data-testid="select-book-slot">
                    <SelectValue placeholder="Escolha o horario" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(slotsByDate).sort().map(([date, slots]) => (
                      <div key={date}>
                        <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">
                          {format(parseISO(date), "dd/MM/yyyy")}
                        </p>
                        {slots.map((slot) => (
                          <SelectItem key={slot.id} value={slot.id.toString()}>
                            {slot.startTime} - {slot.endTime}
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Quantidade de horas</Label>
                <Input
                  data-testid="input-hours"
                  type="number"
                  min="1"
                  max="8"
                  value={hours}
                  onChange={(e) => setHours(parseInt(e.target.value) || 1)}
                />
              </div>

              <div>
                <Label>Observacoes (opcional)</Label>
                <Textarea
                  data-testid="input-notes"
                  placeholder="Topicos que deseja abordar, nivel de experiencia..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="resize-none"
                />
              </div>

              <div className="p-3 bg-primary/5 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>R$ {instructor.hourlyRate.toFixed(0)}/h × {hours}h</span>
                  <span className="font-bold text-primary">R$ {totalPrice}</span>
                </div>
              </div>

              <Button
                data-testid="button-confirm-booking"
                className="w-full"
                onClick={submitBooking}
                disabled={createBooking.isPending}
              >
                {createBooking.isPending ? "Agendando..." : "Confirmar agendamento"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
