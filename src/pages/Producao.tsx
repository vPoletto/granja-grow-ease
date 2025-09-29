import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Package, Plus } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface ProducaoDia {
  date: Date;
  caixaComum: number;
  caixaGrado: number;
  caixaMedio: number;
  caixaCaipira: number;
}

export default function Producao() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [producaoData, setProducaoData] = useState<ProducaoDia[]>([
    {
      date: new Date(),
      caixaComum: 80,
      caixaGrado: 45,
      caixaMedio: 30,
      caixaCaipira: 15
    }
  ]);
  
  const [formData, setFormData] = useState({
    caixaComum: '',
    caixaGrado: '',
    caixaMedio: '',
    caixaCaipira: ''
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
    
    const newProducao: ProducaoDia = {
      date: selectedDate,
      caixaComum: parseInt(formData.caixaComum) || 0,
      caixaGrado: parseInt(formData.caixaGrado) || 0,
      caixaMedio: parseInt(formData.caixaMedio) || 0,
      caixaCaipira: parseInt(formData.caixaCaipira) || 0,
    };

    // Atualizar ou adicionar nova produção
    setProducaoData(prev => {
      const existingIndex = prev.findIndex(
        p => p.date.toDateString() === selectedDate.toDateString()
      );
      
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newProducao;
        return updated;
      } else {
        return [...prev, newProducao];
      }
    });

    setFormData({
      caixaComum: '',
      caixaGrado: '',
      caixaMedio: '',
      caixaCaipira: ''
    });

    toast({
      title: "Produção registrada!",
      description: `Dados salvos para ${format(selectedDate, "dd/MM/yyyy", { locale: ptBR })}`,
    });
  };

  const currentDayData = producaoData.find(
    p => p.date.toDateString() === selectedDate.toDateString()
  );

  const totalDia = currentDayData 
    ? currentDayData.caixaComum + currentDayData.caixaGrado + 
      currentDayData.caixaMedio + currentDayData.caixaCaipira
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-primary mb-2">Quantidade Produzida</h2>
        <p className="text-muted-foreground">
          Registre a produção diária de ovos por tipo de caixa
        </p>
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

        {/* Formulário de Produção */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Registrar Produção
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="caixaComum">Caixa Comum</Label>
                  <Input
                    id="caixaComum"
                    type="number"
                    min="0"
                    value={formData.caixaComum}
                    onChange={(e) => handleInputChange('caixaComum', e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="caixaGrado">Caixa Grado</Label>
                  <Input
                    id="caixaGrado"
                    type="number"
                    min="0"
                    value={formData.caixaGrado}
                    onChange={(e) => handleInputChange('caixaGrado', e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="caixaMedio">Caixa Médio</Label>
                  <Input
                    id="caixaMedio"
                    type="number"
                    min="0"
                    value={formData.caixaMedio}
                    onChange={(e) => handleInputChange('caixaMedio', e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="caixaCaipira">Caixa Caipira</Label>
                  <Input
                    id="caixaCaipira"
                    type="number"
                    min="0"
                    value={formData.caixaCaipira}
                    onChange={(e) => handleInputChange('caixaCaipira', e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Salvar Produção
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Resumo do Dia */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Produção do Dia
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentDayData ? (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Caixa Comum:</span>
                  <span className="font-semibold">{currentDayData.caixaComum}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Caixa Grado:</span>
                  <span className="font-semibold">{currentDayData.caixaGrado}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Caixa Médio:</span>
                  <span className="font-semibold">{currentDayData.caixaMedio}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Caixa Caipira:</span>
                  <span className="font-semibold">{currentDayData.caixaCaipira}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-primary">{totalDia} caixas</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Nenhuma produção registrada para esta data</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Histórico recente */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Produção</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Data</th>
                  <th className="text-left p-2">Comum</th>
                  <th className="text-left p-2">Grado</th>
                  <th className="text-left p-2">Médio</th>
                  <th className="text-left p-2">Caipira</th>
                  <th className="text-left p-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {producaoData
                  .sort((a, b) => b.date.getTime() - a.date.getTime())
                  .slice(0, 5)
                  .map((producao, index) => {
                    const total = producao.caixaComum + producao.caixaGrado + 
                                 producao.caixaMedio + producao.caixaCaipira;
                    return (
                      <tr key={index} className="border-b hover:bg-muted/50">
                        <td className="p-2 font-medium">
                          {format(producao.date, "dd/MM/yyyy", { locale: ptBR })}
                        </td>
                        <td className="p-2">{producao.caixaComum}</td>
                        <td className="p-2">{producao.caixaGrado}</td>
                        <td className="p-2">{producao.caixaMedio}</td>
                        <td className="p-2">{producao.caixaCaipira}</td>
                        <td className="p-2 font-semibold text-primary">{total}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}