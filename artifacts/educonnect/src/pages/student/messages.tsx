import { useState } from "react";
import { useListMessages, useSendMessage, getListMessagesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Send, MessageSquare } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function StudentMessages() {
  const { data: messages, isLoading } = useListMessages();
  const send = useSendMessage();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [showForm, setShowForm] = useState(false);

  const handleSend = () => {
    if (!subject || !content) return;
    send.mutate({ data: { subject, content } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListMessagesQueryKey() });
        setSubject("");
        setContent("");
        setShowForm(false);
        toast({ title: "Mensagem enviada!" });
      },
    });
  };

  return (
    <AppShell>
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Mensagens</h1>
            <p className="text-muted-foreground mt-1">Fale com o suporte da plataforma</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Send className="h-4 w-4 mr-2" />
            Nova mensagem
          </Button>
        </div>

        {showForm && (
          <Card className="mb-6">
            <CardContent className="p-5 space-y-4">
              <h3 className="font-semibold">Nova mensagem</h3>
              <div>
                <Label>Assunto</Label>
                <Input placeholder="Assunto da mensagem" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div>
                <Label>Mensagem</Label>
                <Textarea placeholder="Descreva sua duvida ou feedback..." className="resize-none h-28" value={content} onChange={(e) => setContent(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSend} disabled={send.isPending}>{send.isPending ? "Enviando..." : "Enviar"}</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />)}</div>
        ) : messages?.length === 0 ? (
          <div className="text-center py-20">
            <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-40" />
            <p className="text-muted-foreground">Nenhuma mensagem ainda</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages?.map((msg) => (
              <Card key={msg.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="font-medium">{msg.subject}</h3>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {format(parseISO(msg.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{msg.content}</p>
                  {msg.replyContent && (
                    <div className="p-3 bg-primary/5 rounded-lg border-l-2 border-primary">
                      <p className="text-xs font-medium text-primary mb-1">Resposta do suporte</p>
                      <p className="text-sm">{msg.replyContent}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
