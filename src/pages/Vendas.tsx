import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, ShoppingCart, Filter, Plus, Receipt } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Venda {
  id: string;
  date: Date;
  cliente: string;
  produto: string;
  quantidade: number;
  valorUnitario: number;
  formaPagamento: string;
  total: number;
}

export default function Vendas() {
  const [vendas, setVendas] = useState<Venda[]>([
    {
      id: '1',
      date: new Date(),
      cliente: 'João Silva',
      produto: 'Caixa Comum',
      quantidade: 10,
      valorUnitario: 15.50,
      formaPagamento: 'Dinheiro',
      total: 155
    },
    {
      id: '2',
      date: new Date(Date.now() - 86400000),
      cliente: 'Maria Santos',
      produto: 'Caixa Caipira',
      quantidade: 5,
      valorUnitario: 25.00,
      formaPagamento: 'PIX',
      total: 125
    }
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [filtroData, setFiltroData] = useState<Date>();
  const [filtroProduto, setFiltroProduto] = useState<string>("all");
  const [filtroCliente, setFiltroCliente] = useState<string>("");

  const [formData, setFormData] = useState({
    cliente: '',
    produto: '',
    quantidade: '',
    valorUnitario: '',
    formaPagamento: ''
  });

  const { toast } = useToast();

  const produtos = ['Caixa Comum', 'Caixa Grado', 'Caixa Médio', 'Caixa Caipira'];
  const formasPagamento = ['Dinheiro', 'PIX', 'Cartão', 'Transferência'];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const quantidade = parseInt(formData.quantidade);
    const valorUnitario = parseFloat(formData.valorUnitario);
    
    const novaVenda: Venda = {
      id: Date.now().toString(),
      date: new Date(),
      cliente: formData.cliente,
      produto: formData.produto,
      quantidade,
      valorUnitario,
      formaPagamento: formData.formaPagamento,
      total: quantidade * valorUnitario
    };

    setVendas(prev => [novaVenda, ...prev]);
    
    setFormData({
      cliente: '',
      produto: '',
      quantidade: '',
      valorUnitario: '',
      formaPagamento: ''
    });

    setIsDialogOpen(false);

    toast({
      title: "Venda registrada!",
      description: `Venda de R$ ${novaVenda.total.toFixed(2)} registrada com sucesso`,
    });
  };

  // Filtrar vendas
  const vendasFiltradas = vendas.filter(venda => {
    const matchData = !filtroData || 
      venda.date.toDateString() === filtroData.toDateString();
    const matchProduto = !filtroProduto || filtroProduto === "all" || venda.produto === filtroProduto;
    const matchCliente = !filtroCliente || 
      venda.cliente.toLowerCase().includes(filtroCliente.toLowerCase());
    
    return matchData && matchProduto && matchCliente;
  });

  const totalVendas = vendasFiltradas.reduce((acc, venda) => acc + venda.total, 0);
  const quantidadeVendas = vendasFiltradas.length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">Vendas</h2>
          <p className="text-muted-foreground">
            Gerencie suas vendas e analise o desempenho
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nova Venda
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Registrar Nova Venda
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="cliente">Cliente</Label>
                <Input
                  id="cliente"
                  value={formData.cliente}
                  onChange={(e) => handleInputChange('cliente', e.target.value)}
                  placeholder="Nome do cliente"
                  required
                />
              </div>
              <div>
                <Label htmlFor="produto">Produto</Label>
                <Select value={formData.produto} onValueChange={(value) => handleInputChange('produto', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {produtos.map(produto => (
                      <SelectItem key={produto} value={produto}>{produto}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quantidade">Quantidade</Label>
                  <Input
                    id="quantidade"
                    type="number"
                    min="1"
                    value={formData.quantidade}
                    onChange={(e) => handleInputChange('quantidade', e.target.value)}
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="valorUnitario">Valor Unitário</Label>
                  <Input
                    id="valorUnitario"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.valorUnitario}
                    onChange={(e) => handleInputChange('valorUnitario', e.target.value)}
                    placeholder="0,00"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="formaPagamento">Forma de Pagamento</Label>
                <Select value={formData.formaPagamento} onValueChange={(value) => handleInputChange('formaPagamento', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a forma de pagamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {formasPagamento.map(forma => (
                      <SelectItem key={forma} value={forma}>{forma}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1">
                  Registrar Venda
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cards de métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Vendas</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {totalVendas.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {quantidadeVendas} vendas realizadas
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {quantidadeVendas > 0 ? (totalVendas / quantidadeVendas).toFixed(2) : '0,00'}
            </div>
            <p className="text-xs text-muted-foreground">
              Valor médio por venda
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vendas Hoje</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {vendas.filter(v => v.date.toDateString() === new Date().toDateString()).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Vendas do dia atual
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-48">
              <Label>Filtrar por Data</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !filtroData && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filtroData ? format(filtroData, "dd/MM/yyyy", { locale: ptBR }) : "Selecionar data"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={filtroData}
                    onSelect={setFiltroData}
                    initialFocus
                    locale={ptBR}
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <div className="flex-1 min-w-48">
              <Label>Filtrar por Produto</Label>
              <Select value={filtroProduto} onValueChange={setFiltroProduto}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os produtos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os produtos</SelectItem>
                  {produtos.map(produto => (
                    <SelectItem key={produto} value={produto}>{produto}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex-1 min-w-48">
              <Label>Filtrar por Cliente</Label>
              <Input
                placeholder="Nome do cliente"
                value={filtroCliente}
                onChange={(e) => setFiltroCliente(e.target.value)}
              />
            </div>

            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setFiltroData(undefined);
                  setFiltroProduto("all");
                  setFiltroCliente("");
                }}
              >
                Limpar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de vendas */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Vendas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Data</th>
                  <th className="text-left p-3">Cliente</th>
                  <th className="text-left p-3">Produto</th>
                  <th className="text-left p-3">Qtd</th>
                  <th className="text-left p-3">Valor Unit.</th>
                  <th className="text-left p-3">Pagamento</th>
                  <th className="text-left p-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {vendasFiltradas.map((venda) => (
                  <tr key={venda.id} className="border-b hover:bg-muted/50">
                    <td className="p-3">
                      {format(venda.date, "dd/MM/yyyy", { locale: ptBR })}
                    </td>
                    <td className="p-3 font-medium">{venda.cliente}</td>
                    <td className="p-3">{venda.produto}</td>
                    <td className="p-3">{venda.quantidade}</td>
                    <td className="p-3">R$ {venda.valorUnitario.toFixed(2)}</td>
                    <td className="p-3">{venda.formaPagamento}</td>
                    <td className="p-3 font-semibold text-primary">
                      R$ {venda.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {vendasFiltradas.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Nenhuma venda encontrada com os filtros aplicados</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}