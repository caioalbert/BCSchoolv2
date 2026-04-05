import { Link } from "wouter";
import { useListDisciplines, useListInstructors } from "@workspace/api-client-react";
import { BookOpen, Users, Calendar, CheckCircle, ArrowRight, Star, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  const { data: disciplines } = useListDisciplines();
  const { data: instructors } = useListInstructors({ status: undefined, disciplineId: undefined });

  return (
    <div className="min-h-screen bg-background">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <span className="text-xl font-bold text-primary tracking-tight">EduConnect</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/disciplines">
              <Button variant="ghost" size="sm">Disciplinas</Button>
            </Link>
            <Link href="/instructors">
              <Button variant="ghost" size="sm">Instrutores</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">Entrar</Button>
            </Link>
            <Link href="/register/student">
              <Button size="sm">Comece agora</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="pt-32 pb-24 px-6 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-4xl mx-auto text-center">
          <Badge variant="secondary" className="mb-6 text-sm font-medium px-4 py-1.5">
            Aulas ao vivo, 1 a 1
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Aprenda com os melhores
            <br />
            <span className="text-primary">instrutores ao vivo</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Sessões personalizadas 1 a 1 com instrutores especializados. Escolha sua trilha, agende no seu horario e evolua com acompanhamento real.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register/student">
              <Button size="lg" className="px-8 py-6 text-base">
                Comece a aprender <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/register/instructor">
              <Button size="lg" variant="outline" className="px-8 py-6 text-base">
                Seja um instrutor
              </Button>
            </Link>
          </div>
          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Instrutores aprovados</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Link Meet incluido</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Horario flexivel</span>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Como funciona</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-xl mx-auto">De zero ao agendamento em 4 passos simples</p>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: BookOpen, step: "01", title: "Escolha a disciplina", desc: "Desenvolvimento, DevOps, Java, JavaScript, Ruby e muito mais" },
              { icon: Users, step: "02", title: "Encontre um instrutor", desc: "Veja perfis, competencias e o valor por hora de cada instrutor" },
              { icon: Calendar, step: "03", title: "Agende sua aula", desc: "Escolha o dia e horario disponivel no calendario do instrutor" },
              { icon: CheckCircle, step: "04", title: "Acesse ao vivo", desc: "Receba o link do Google Meet e aprenda com acompanhamento real" },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
                  <item.icon className="h-8 w-8 text-primary" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">{item.step}</span>
                </div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DISCIPLINES */}
      {disciplines && disciplines.length > 0 && (
        <section className="py-24 px-6 bg-muted/30">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold mb-2">Disciplinas</h2>
                <p className="text-muted-foreground">Areas de ensino disponíveis na plataforma</p>
              </div>
              <Link href="/disciplines">
                <Button variant="outline">Ver todas <ArrowRight className="ml-1 h-4 w-4" /></Button>
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {disciplines.slice(0, 8).map((d) => (
                <Link key={d.id} href={`/disciplines`}>
                  <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group">
                    <CardContent className="p-5">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <h3 className="font-semibold text-sm mb-1">{d.name}</h3>
                      <p className="text-xs text-muted-foreground">{d.instructorCount} instrutor{d.instructorCount !== 1 ? "es" : ""}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* INSTRUCTORS */}
      {instructors && instructors.length > 0 && (
        <section className="py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold mb-2">Instrutores em destaque</h2>
                <p className="text-muted-foreground">Profissionais aprovados e verificados</p>
              </div>
              <Link href="/instructors">
                <Button variant="outline">Ver todos <ArrowRight className="ml-1 h-4 w-4" /></Button>
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {instructors.slice(0, 3).map((instructor) => (
                <Link key={instructor.id} href={`/instructors/${instructor.id}`}>
                  <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                          <span className="text-lg font-bold text-primary">{instructor.name[0]}</span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold truncate">{instructor.name}</h3>
                          <div className="flex items-center gap-1 mt-0.5">
                            {instructor.rating ? (
                              <>
                                <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                                <span className="text-xs text-muted-foreground">{instructor.rating.toFixed(1)}</span>
                              </>
                            ) : (
                              <span className="text-xs text-muted-foreground">Novo instrutor</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{instructor.bio}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-sm font-semibold text-primary">
                          R$ {instructor.hourlyRate.toFixed(0)}/h
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {instructor.totalClasses} aulas
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Pronto para comecar?</h2>
          <p className="text-primary-foreground/80 mb-8 text-lg">Cadastre-se como aluno e agende sua primeira aula hoje mesmo.</p>
          <Link href="/register/student">
            <Button size="lg" variant="secondary" className="px-8">
              Criar conta gratuita <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">EduConnect</span>
          <span>© {new Date().getFullYear()} EduConnect. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}
