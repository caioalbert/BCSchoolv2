import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import { useState } from "react";
import { useRegisterInstructor, useListDisciplines } from "@workspace/api-client-react";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, CheckCircle } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
  phone: z.string().optional(),
  bio: z.string().min(30, "Bio deve ter ao menos 30 caracteres"),
  hourlyRate: z.coerce.number().min(10, "Valor mínimo: R$10/h"),
  skills: z.string().min(5, "Informe suas competencias"),
});

type FormData = z.infer<typeof schema>;

export default function RegisterInstructorPage() {
  const { toast } = useToast();
  const { data: disciplines } = useListDisciplines();
  const register = useRegisterInstructor();
  const [selectedDisciplines, setSelectedDisciplines] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", phone: "", bio: "", hourlyRate: 80, skills: "" },
  });

  const toggleDiscipline = (id: number) => {
    setSelectedDisciplines((prev) => prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]);
  };

  const onSubmit = (data: FormData) => {
    register.mutate({ data: { ...data, phone: data.phone || null, disciplineIds: selectedDisciplines } }, {
      onSuccess: () => setDone(true),
      onError: (err: any) => {
        toast({ title: "Erro no cadastro", description: err?.data?.error || "Tente novamente", variant: "destructive" });
      },
    });
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
        <Card className="max-w-md w-full shadow-lg">
          <CardContent className="pt-8 pb-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Cadastro enviado!</h2>
            <p className="text-muted-foreground mb-6">Seu cadastro foi recebido e sera analisado pelo nosso time administrativo. Voce sera notificado quando for aprovado.</p>
            <Link href="/login">
              <Button>Ir para login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/">
            <div className="inline-flex items-center gap-2 text-2xl font-bold text-primary">
              <BookOpen className="h-7 w-7" />
              EduConnect
            </div>
          </Link>
        </div>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Cadastro de Instrutor</CardTitle>
            <CardDescription>Preencha seu perfil. Nosso time irá analisar e aprovar seu cadastro.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome completo</FormLabel>
                      <FormControl><Input placeholder="Seu nome" {...field} /></FormControl>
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
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input placeholder="seu@email.com" type="email" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl><Input placeholder="Mínimo 6 caracteres" type="password" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="bio" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio profissional</FormLabel>
                    <FormControl><Textarea placeholder="Conte sobre sua experiencia, trajetoria e o que voce ensina..." className="resize-none h-24" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="skills" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Competencias</FormLabel>
                    <FormControl><Input placeholder="Ex: React, Node.js, TypeScript, Docker..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="hourlyRate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor por hora (R$)</FormLabel>
                    <FormControl><Input type="number" min="10" placeholder="80" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {disciplines && disciplines.length > 0 && (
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

                <Button type="submit" className="w-full" disabled={register.isPending}>
                  {register.isPending ? "Enviando..." : "Enviar cadastro"}
                </Button>
              </form>
            </Form>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Ja tem conta? <Link href="/login" className="text-primary font-medium hover:underline">Entrar</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
