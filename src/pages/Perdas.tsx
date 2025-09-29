import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, AlertTriangle, TrendingDown, Plus, Settings } from "lucide-react";
import { format, addMonths, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface RegistroPerdas {
  date: Date;
  mortes: number;
}

interface ConfiguracaoInicial {
  totalGalinhas: number;
  dataInicio: Date;
}

export default function Perdas() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [configuracao, setConfiguracao] = useState<ConfiguracaoInicial>({
    totalGalinhas: 1250,
    dataInicio: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 dias atrás
  });
  
  const [registrosPerdas, setRegistrosPerdas] = useState<RegistroPerdas[]>([
    { date: new Date(), mortes: 2 },
    { date: new Date(Date.now() - 86400000), mortes: 1 },
    { date: new Date(Date.now() - 2 * 86400000), mortes: 3 },
    { date: new Date(Date.now() - 3 * 86400000), mortes: 0 },
    { date: new Date(Date.now() - 4 * 86400000), mortes: 1 },
  ]);

  const [formData, setFormData] = useState({
    mortes: ''
  });

  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [configForm, setConfigForm] = useState({
    totalGalinhas: configuracao.totalGalinhas.toString(),
    dataInicio: configuracao.dataInicio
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
    
    const mortes = parseInt(formData.mortes) || 0;
    
    const novoRegistro: RegistroPerdas = {
      date: selectedDate,
      mortes
    };

    // Atualizar ou adicionar novo registro
    setRegistrosPerdas(prev => {
      const existingIndex = prev.findIndex(
        p => p.date.toDateString() === selectedDate.toDateString()
      );
      
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = novoRegistro;
        return updated;
      } else {
        return [...prev, novoRegistro];
      }
    });

    setFormData({ mortes: '' });

    toast({
      title: "Registro salvo!",
      description: `${mortes} morte(s) registrada(s) para ${format(selectedDate, "dd/MM/yyyy", { locale: ptBR })}`,
    });
  };

  const handleConfigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    setConfiguracao({
      totalGalinhas: parseInt(configForm.totalGalinhas),
      dataInicio: configForm.dataInicio
    });

    setIsConfigOpen(false);

    toast({
      title: "Configuração atualizada!",
      description: "As projeções foram recalculadas com os novos dados",
    });
  };

  // Cálculos de estatísticas
  const totalMortes = registrosPerdas.reduce((acc, reg) => acc + reg.mortes, 0);
  const diasComRegistro = registrosPerdas.length;
  const mediaMortesPorDia = diasComRegistro > 0 ? totalMortes / diasComRegistro : 0;
  
  const galinhasAtivas = configuracao.totalGalinhas - totalMortes;
  const taxaMortalidade = configuracao.totalGalinhas > 0 
    ? (totalMortes / configuracao.totalGalinhas) * 100 
    : 0;

  // Projeções
  const diasDesdeInicio = differenceInDays(new Date(), configuracao.dataInicio);
  const taxaMortalidadeDiaria = diasDesdeInicio > 0 ? totalMortes / diasDesdeInicio : 0;

  const projecao6Meses = Math.round(taxaMortalidadeDiaria * 180); // 6 meses
  const projecao12Meses = Math.round(taxaMortalidadeDiaria * 365); // 12 meses

  const galinhasRestantes6Meses = Math.max(0, galinhasAtivas - projecao6Meses);
  const galinhasRestantes12Meses = Math.max(0, galinhasAtivas - projecao12Meses);

  const currentDayData = registrosPerdas.find(
    p => p.date.toDateString() === selectedDate.toDateString()
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">Controle de Perdas</h2>
          <p className="text-muted-foreground">
            Monitore a mortalidade e faça projeções para o plantel
          </p>
        </div>
        
        <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Configurações
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Configuração Inicial
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleConfigSubmit} className="space-y-4">
              <div>
                <Label htmlFor="totalGalinhas">Total de Galinhas Inicial</Label>
                <Input
                  id="totalGalinhas"
                  type="number"
                  min="1"
                  value={configForm.totalGalinhas}
                  onChange={(e) => setConfigForm(prev => ({ ...prev, totalGalinhas: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label>Data de Início do Controle</Label>
                <Calendar
                  mode="single"
                  selected={configForm.dataInicio}
                  onSelect={(date) => date && setConfigForm(prev => ({ ...prev, dataInicio: date }))}
                  locale={ptBR}
                  className="pointer-events-auto"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsConfigOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1">
                  Salvar Configuração
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Métricas principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Galinhas Ativas</CardTitle>
            <AlertTriangle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{galinhasAtivas}</div>
            <p className="text-xs text-muted-foreground">
              de {configuracao.totalGalinhas} iniciais
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Perdas</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{totalMortes}</div>
            <p className="text-xs text-muted-foreground">
              {mediaMortesPorDia.toFixed(1)} por dia em média
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Mortalidade</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{taxaMortalidade.toFixed(2)}%</div>
            <p className="text-xs text-muted-foreground">
              Do plantel inicial
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dias Monitorados</CardTitle>
            <CalendarIcon className="h-4 w-4 text-info" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-info">{diasComRegistro}</div>
            <p className="text-xs text-muted-foreground">
              Desde {format(configuracao.dataInicio, "dd/MM/yyyy", { locale: ptBR })}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendário */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Selecionar Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              locale={ptBR}
              className="pointer-events-auto"
            />
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium">Data selecionada:</p>
              <p className="text-lg font-bold text-primary">
                {format(selectedDate, "dd/MM/yyyy", { locale: ptBR })}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Formulário de Registro */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Registrar Perdas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="mortes">Número de Mortes</Label>
                <Input
                  id="mortes"
                  type="number"
                  min="0"
                  value={formData.mortes}
                  onChange={(e) => handleInputChange('mortes', e.target.value)}
                  placeholder="0"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Quantas galinhas foram encontradas mortas neste dia?
                </p>
              </div>
              <Button type="submit" className="w-full">
                Salvar Registro
              </Button>
            </form>

            {currentDayData && (
              <div className="mt-4 p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">Registro atual:</p>
                <p className="text-lg text-destructive font-semibold">
                  {currentDayData.mortes} morte(s)
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Projeções */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Projeções
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-warning/10 rounded-lg border border-warning/20">
                <h4 className="font-semibold text-warning mb-2">6 Meses</h4>
                <p className="text-sm text-muted-foreground">Perdas projetadas:</p>
                <p className="text-xl font-bold text-destructive">{projecao6Meses}</p>
                <p className="text-sm text-muted-foreground">Galinhas restantes:</p>
                <p className="text-xl font-bold text-success">{galinhasRestantes6Meses}</p>
              </div>

              <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                <h4 className="font-semibold text-destructive mb-2">12 Meses</h4>
                <p className="text-sm text-muted-foreground">Perdas projetadas:</p>
                <p className="text-xl font-bold text-destructive">{projecao12Meses}</p>
                <p className="text-sm text-muted-foreground">Galinhas restantes:</p>
                <p className="text-xl font-bold text-success">{galinhasRestantes12Meses}</p>
              </div>

              <div className="text-xs text-muted-foreground">
                * Projeções baseadas na média de {taxaMortalidadeDiaria.toFixed(2)} mortes/dia
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Histórico recente */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Perdas (Últimos 10 dias)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Data</th>
                  <th className="text-left p-2">Mortes</th>
                  <th className="text-left p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {registrosPerdas
                  .sort((a, b) => b.date.getTime() - a.date.getTime())
                  .slice(0, 10)
                  .map((registro, index) => (
                    <tr key={index} className="border-b hover:bg-muted/50">
                      <td className="p-2 font-medium">
                        {format(registro.date, "dd/MM/yyyy", { locale: ptBR })}
                      </td>
                      <td className="p-2">
                        <span className={cn(
                          "font-semibold",
                          registro.mortes === 0 ? "text-success" : "text-destructive"
                        )}>
                          {registro.mortes}
                        </span>
                      </td>
                      <td className="p-2">
                        <span className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium",
                          registro.mortes === 0 
                            ? "bg-success/10 text-success" 
                            : registro.mortes <= 2
                            ? "bg-warning/10 text-warning"
                            : "bg-destructive/10 text-destructive"
                        )}>
                          {registro.mortes === 0 ? "Normal" : 
                           registro.mortes <= 2 ? "Atenção" : "Crítico"}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}