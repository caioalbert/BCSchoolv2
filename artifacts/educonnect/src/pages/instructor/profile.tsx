import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetCurrentUser, useGetInstructor, useUpdateInstructor, useListDisciplines, getGetInstructorQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AppShell from "@/components/layout/app-shell";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const schema = z.object({
  bio: z.string().min(10, "Bio muito curta"),
  hourlyRate: z.coerce.number().min(10, "Minimo R$10/h"),
  skills: z.string().min(5, "Informe competencias"),
  phone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function InstructorProfile() {
  const { data: user } = useGetCurrentUser();
  const instructorId = user?.instructorId;
  const { data: instructor } = useGetInstructor(instructorId ?? 0, {
    query: { enabled: !!instructorId, queryKey: ["getInstructor", instructorId] },
  });
  const { data: disciplines } = useListDisciplines();
  const [selectedDisciplines, setSelectedDisciplines] = useState<number[]>([]);
  const update = useUpdateInstructor();
  const qc = useQueryClient();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { bio: "", hourlyRate: 80, skills: "", phone: "" },
  });

  useEffect(() => {
    if (instructor) {
      form.reset({
        bio: instructor.bio,
        hourlyRate: instructor.hourlyRate,
        skills: instructor.skills,
        phone: instructor.phone ?? "",
      });
      setSelectedDisciplines(instructor.disciplines.map((d) => d.id));
    }
  }, [instructor]);

  const toggleDiscipline = (id: number) => {
    setSelectedDisciplines((prev) => prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]);
  };

  const onSubmit = (data: FormData) => {
    if (!instructorId) return;
    update.mutate({ id: instructorId, data: { ...data, disciplineIds: selectedDisciplines } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetInstructorQueryKey(instructorId) });
        toast({ title: "Perfil atualizado!" });
      },
      onError: (err: any) => {
        toast({ title: "Erro ao salvar", description: err?.data?.error, variant: "destructive" });
      },
    });
  };

  return (
    <AppShell>
      <div className="p-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-2">Meu Perfil</h1>
        <p className="text-muted-foreground mb-8">Atualize suas informacoes profissionais</p>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informacoes profissionais</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="bio" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio profissional</FormLabel>
                    <FormControl><Textarea className="resize-none h-28" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="skills" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Competencias</FormLabel>
                    <FormControl><Input placeholder="React, Node.js, Python..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="hourlyRate" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor por hora (R$)</FormLabel>
                      <FormControl><Input type="number" min="10" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone</FormLabel>
                      <FormControl><Input placeholder="(11) 99999-9999" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {disciplines && (
                  <div>
                    <p className="text-sm font-medium mb-3">Disciplinas que voce ensina</p>
                    <div className="grid grid-cols-2 gap-2">
                      {disciplines.map((d) => (
                        <div key={d.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`disc-${d.id}`}
                            checked={selectedDisciplines.includes(d.id)}
                            onCheckedChange={() => toggleDiscipline(d.id)}
                          />
                          <label htmlFor={`disc-${d.id}`} className="text-sm cursor-pointer">{d.name}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button type="submit" disabled={update.isPending}>
                  {update.isPending ? "Salvando..." : "Salvar alteracoes"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
