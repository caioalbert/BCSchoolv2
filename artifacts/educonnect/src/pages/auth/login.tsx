import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { useLogin, getGetCurrentUserQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { BookOpen } from "lucide-react";

const schema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha obrigatória"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const login = useLogin();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: FormData) => {
    login.mutate({ data }, {
      onSuccess: async (res: any) => {
        await qc.invalidateQueries({ queryKey: getGetCurrentUserQueryKey() });
        const role = res.user?.role;
        if (role === "admin") setLocation("/admin/dashboard");
        else if (role === "instructor") setLocation("/instructor/dashboard");
        else setLocation("/student/dashboard");
      },
      onError: () => {
        toast({ title: "Erro", description: "Email ou senha inválidos", variant: "destructive" });
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-md">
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
            <CardTitle>Entrar na plataforma</CardTitle>
            <CardDescription>Acesse sua conta para continuar aprendendo</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input data-testid="input-email" placeholder="seu@email.com" type="email" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl><Input data-testid="input-password" placeholder="••••••••" type="password" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button data-testid="button-login" type="submit" className="w-full" disabled={login.isPending}>
                  {login.isPending ? "Entrando..." : "Entrar"}
                </Button>
              </form>
            </Form>
            <div className="mt-6 text-center space-y-2 text-sm text-muted-foreground">
              <p>Nao tem conta? <Link href="/register/student" className="text-primary font-medium hover:underline">Cadastre-se como aluno</Link></p>
              <p>E instrutor? <Link href="/register/instructor" className="text-primary font-medium hover:underline">Cadastre-se aqui</Link></p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
