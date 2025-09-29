import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Package, Edit, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface Produto {
  id: string;
  nome: string;
  valor: number;
  criadoEm: Date;
}

export default function Produtos() {
  const [produtos, setProdutos] = useState<Produto[]>([
    {
      id: '1',
      nome: 'Caixa Comum',
      valor: 15.50,
      criadoEm: new Date()
    },
    {
      id: '2',
      nome: 'Caixa Grado',
      valor: 18.00,
      criadoEm: new Date()
    },
    {
      id: '3',
      nome: 'Caixa Médio',
      valor: 20.00,
      criadoEm: new Date()
    },
    {
      id: '4',
      nome: 'Caixa Caipira',
      valor: 25.00,
      criadoEm: new Date()
    }
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Produto | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    valor: ''
  });

  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const valor = parseFloat(formData.valor);
    
    if (editingProduct) {
      // Editar produto existente
      setProdutos(prev => prev.map(produto => 
        produto.id === editingProduct.id 
          ? { ...produto, nome: formData.nome, valor }
          : produto
      ));
      
      toast({
        title: "Produto atualizado!",
        description: `${formData.nome} foi atualizado com sucesso`,
      });
    } else {
      // Criar novo produto
      const novoProduto: Produto = {
        id: Date.now().toString(),
        nome: formData.nome,
        valor,
        criadoEm: new Date()
      };

      setProdutos(prev => [...prev, novoProduto]);
      
      toast({
        title: "Produto cadastrado!",
        description: `${formData.nome} foi adicionado com sucesso`,
      });
    }
    
    setFormData({
      nome: '',
      valor: ''
    });
    
    setIsDialogOpen(false);
    setEditingProduct(null);
  };

  const handleEdit = (produto: Produto) => {
    setEditingProduct(produto);
    setFormData({
      nome: produto.nome,
      valor: produto.valor.toString()
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    const produto = produtos.find(p => p.id === id);
    setProdutos(prev => prev.filter(p => p.id !== id));
    
    toast({
      title: "Produto removido!",
      description: `${produto?.nome} foi removido com sucesso`,
    });
  };

  const openNewProductDialog = () => {
    setEditingProduct(null);
    setFormData({
      nome: '',
      valor: ''
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">Cadastro de Produtos</h2>
          <p className="text-muted-foreground">
            Gerencie os tipos de produtos da sua granja
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" onClick={openNewProductDialog}>
              <Plus className="h-4 w-4" />
              Novo Produto
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                {editingProduct ? 'Editar Produto' : 'Cadastrar Novo Produto'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nome">Nome do Produto</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  placeholder="Ex: Caixa Especial"
                  required
                />
              </div>
              <div>
                <Label htmlFor="valor">Valor Unitário (R$)</Label>
                <Input
                  id="valor"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.valor}
                  onChange={(e) => handleInputChange('valor', e.target.value)}
                  placeholder="0,00"
                  required
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1">
                  {editingProduct ? 'Atualizar' : 'Cadastrar'} Produto
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{produtos.length}</div>
            <p className="text-xs text-muted-foreground">
              Produtos cadastrados
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Menor Preço</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {produtos.length > 0 ? Math.min(...produtos.map(p => p.valor)).toFixed(2) : '0,00'}
            </div>
            <p className="text-xs text-muted-foreground">
              Produto mais barato
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maior Preço</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {produtos.length > 0 ? Math.max(...produtos.map(p => p.valor)).toFixed(2) : '0,00'}
            </div>
            <p className="text-xs text-muted-foreground">
              Produto mais caro
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de produtos */}
      <Card>
        <CardHeader>
          <CardTitle>Produtos Cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          {produtos.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Nenhum produto cadastrado ainda</p>
              <p className="text-sm">Clique em "Novo Produto" para começar</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {produtos.map((produto) => (
                <Card key={produto.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{produto.nome}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Cadastrado em {produto.criadoEm.toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(produto)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja excluir o produto "{produto.nome}"? 
                                Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDelete(produto.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">
                      R$ {produto.valor.toFixed(2)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Valor por unidade
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}