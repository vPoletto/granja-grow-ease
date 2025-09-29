import { MetricCard } from "@/components/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Package, 
  DollarSign, 
  AlertTriangle, 
  TrendingUp,
  Calendar,
  Users
} from "lucide-react";

export default function Dashboard() {
  // Mock data - em produção viria do backend
  const metrics = {
    producaoHoje: 245,
    vendasMes: 15420,
    perdasSemana: 8,
    eficiencia: 94.2
  };

  const recentProduction = [
    { date: "29/09", caixaComum: 80, caixaGrado: 45, caixaMedio: 30, caixaCaipira: 15 },
    { date: "28/09", caixaComum: 75, caixaGrado: 50, caixaMedio: 25, caixaCaipira: 20 },
    { date: "27/09", caixaComum: 90, caixaGrado: 40, caixaMedio: 35, caixaCaipira: 18 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-primary mb-2">Dashboard</h2>
        <p className="text-muted-foreground">
          Visão geral da sua granja - {new Date().toLocaleDateString('pt-BR')}
        </p>
      </div>

      {/* Métricas principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Produção Hoje"
          value={metrics.producaoHoje}
          subtitle="caixas produzidas"
          icon={Package}
          trend={{ value: 8.2, positive: true }}
        />
        <MetricCard
          title="Vendas do Mês"
          value={`R$ ${metrics.vendasMes.toLocaleString()}`}
          subtitle="receita total"
          icon={DollarSign}
          trend={{ value: 12.5, positive: true }}
        />
        <MetricCard
          title="Perdas da Semana"
          value={metrics.perdasSemana}
          subtitle="galinhas perdidas"
          icon={AlertTriangle}
          trend={{ value: -15.3, positive: true }}
        />
        <MetricCard
          title="Eficiência"
          value={`${metrics.eficiencia}%`}
          subtitle="aproveitamento geral"
          icon={TrendingUp}
          trend={{ value: 2.1, positive: true }}
        />
      </div>

      {/* Produção recente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Produção dos Últimos 3 Dias
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentProduction.map((day, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="font-medium">{day.date}</div>
                  <div className="flex gap-4 text-sm">
                    <span className="text-primary">Comum: {day.caixaComum}</span>
                    <span className="text-accent">Grado: {day.caixaGrado}</span>
                    <span className="text-warning">Médio: {day.caixaMedio}</span>
                    <span className="text-success">Caipira: {day.caixaCaipira}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Status do Plantel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total de Galinhas</span>
                <span className="font-semibold text-lg">1,250</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Ativas na Produção</span>
                <span className="font-semibold text-lg text-success">1,178</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Taxa de Mortalidade</span>
                <span className="font-semibold text-lg text-warning">0.64%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2 mt-4">
                <div 
                  className="bg-gradient-to-r from-success to-primary h-2 rounded-full transition-all duration-500" 
                  style={{ width: '94.2%' }}
                />
              </div>
              <p className="text-xs text-muted-foreground text-center">
                Eficiência geral: {metrics.eficiencia}%
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}