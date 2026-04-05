import { useState } from "react";
import { useListMessages, useReplyMessage, getListMessagesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Send } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AdminMessages() {
  const { data: messages, isLoading } = useListMessages();
  const reply = useReplyMessage();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [replyingId, setReplyingId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");

  const handleReply = (id: number) => {
    if (!replyText) return;
    reply.mutate({ id, data: { content: replyText } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListMessagesQueryKey() });
        setReplyingId(null);
        setReplyText("");
        toast({ title: "Resposta enviada!" });
      },
    });
  };

  const roleColors: Record<string, string> = {
    student: "bg-blue-100 text-blue-700",
    instructor: "bg-purple-100 text-purple-700",
    admin: "bg-gray-100 text-gray-700",
  };
  const roleLabels: Record<string, string> = { student: "Aluno", instructor: "Instrutor", admin: "Admin" };

  return (
    <AppShell>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-2">Mensagens</h1>
        <p className="text-muted-foreground mb-8">Mensagens de alunos e instrutores</p>

        {isLoading ? (
          <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />)}</div>
        ) : messages?.length === 0 ? (
          <div className="text-center py-20">
            <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-40" />
            <p className="text-muted-foreground">Nenhuma mensagem ainda</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages?.map((msg) => (
              <Card key={msg.id} className={!msg.replyContent ? "ring-1 ring-yellow-300" : ""}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{msg.subject}</h3>
                      {!msg.replyContent && <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700 border-yellow-300">Sem resposta</Badge>}
                    </div>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {format(parseISO(msg.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[msg.senderRole] ?? "bg-gray-100 text-gray-700"}`}>
                      {roleLabels[msg.senderRole] ?? msg.senderRole}
                    </span>
                    <span className="text-sm text-muted-foreground">{msg.senderName}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{msg.content}</p>

                  {msg.replyContent ? (
                    <div className="p-3 bg-primary/5 rounded-lg border-l-2 border-primary">
                      <p className="text-xs font-medium text-primary mb-1">Sua resposta</p>
                      <p className="text-sm">{msg.replyContent}</p>
                    </div>
                  ) : replyingId === msg.id ? (
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Escreva sua resposta..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="resize-none h-24"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleReply(msg.id)} disabled={reply.isPending}>
                          <Send className="h-3.5 w-3.5 mr-1" />
                          {reply.isPending ? "Enviando..." : "Enviar resposta"}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setReplyingId(null); setReplyText(""); }}>Cancelar</Button>
                      </div>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => { setReplyingId(msg.id); setReplyText(""); }}>
                      Responder
                    </Button>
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
