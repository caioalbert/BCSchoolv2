import { useState } from "react";
import { useListDisciplines, useCreateDiscipline, useUpdateDiscipline, useDeleteDiscipline, getListDisciplinesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AppShell from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, BookOpen, Users } from "lucide-react";

export default function AdminDisciplines() {
  const { data: disciplines, isLoading } = useListDisciplines();
  const create = useCreateDiscipline();
  const update = useUpdateDiscipline();
  const deleteDiscipline = useDeleteDiscipline();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [showCreate, setShowCreate] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", description: "", category: "" });

  const resetForm = () => setForm({ name: "", description: "", category: "" });

  const handleCreate = () => {
    create.mutate({ data: { name: form.name, description: form.description, category: form.category } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDisciplinesQueryKey() });
        setShowCreate(false);
        resetForm();
        toast({ title: "Disciplina criada!" });
      },
    });
  };

  const handleEdit = (d: any) => {
    setEditId(d.id);
    setForm({ name: d.name, description: d.description, category: d.category });
  };

  const handleUpdate = () => {
    if (!editId) return;
    update.mutate({ id: editId, data: { name: form.name, description: form.description, category: form.category } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDisciplinesQueryKey() });
        setEditId(null);
        resetForm();
        toast({ title: "Disciplina atualizada!" });
      },
    });
  };

  const handleDelete = (id: number) => {
    if (!confirm("Tem certeza que deseja excluir esta disciplina?")) return;
    deleteDiscipline.mutate({ id }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDisciplinesQueryKey() });
        toast({ title: "Disciplina removida" });
      },
    });
  };

  const FormFields = () => (
    <div className="space-y-4">
      <div>
        <Label>Nome</Label>
        <Input placeholder="Ex: JavaScript" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div>
        <Label>Descricao</Label>
        <Textarea placeholder="Descricao da disciplina..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="resize-none" />
      </div>
      <div>
        <Label>Categoria</Label>
        <Input placeholder="Ex: Desenvolvimento Web, DevOps..." value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
      </div>
    </div>
  );

  return (
    <AppShell>
      <div className="p-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Disciplinas</h1>
            <p className="text-muted-foreground mt-1">Gerencie as areas de ensino da plataforma</p>
          </div>
          <Button onClick={() => { resetForm(); setShowCreate(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Nova disciplina
          </Button>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />)}</div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {disciplines?.map((d) => (
              <Card key={d.id} data-testid={`discipline-card-${d.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEdit(d)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-400 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(d.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <h3 className="font-semibold mb-1">{d.name}</h3>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{d.description}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="bg-muted px-2 py-0.5 rounded-full">{d.category}</span>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {d.instructorCount}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nova disciplina</DialogTitle></DialogHeader>
          <FormFields />
          <div className="flex gap-2 mt-2">
            <Button onClick={handleCreate} disabled={create.isPending}>{create.isPending ? "Criando..." : "Criar"}</Button>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancelar</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit */}
      <Dialog open={!!editId} onOpenChange={() => { setEditId(null); resetForm(); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar disciplina</DialogTitle></DialogHeader>
          <FormFields />
          <div className="flex gap-2 mt-2">
            <Button onClick={handleUpdate} disabled={update.isPending}>{update.isPending ? "Salvando..." : "Salvar"}</Button>
            <Button variant="outline" onClick={() => { setEditId(null); resetForm(); }}>Cancelar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
