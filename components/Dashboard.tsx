import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { Budget, PortfolioItem, Contract, MOCK_EXCHANGE_RATES } from '../types';
import { DollarSign, Briefcase, FileText, TrendingUp } from 'lucide-react';

interface DashboardProps {
  budgets: Budget[];
  portfolio: PortfolioItem[];
  contracts: Contract[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export const Dashboard: React.FC<DashboardProps> = ({ budgets, portfolio, contracts }) => {

  const totalBudgetBRL = useMemo(() => {
    return budgets.reduce((acc, curr) => {
      const totalLocal = Object.values(curr.monthly).reduce((a: number, b: number) => a + b, 0);
      return acc + (totalLocal * MOCK_EXCHANGE_RATES[curr.currency]);
    }, 0);
  }, [budgets]);

  const totalPortfolioBRL = useMemo(() => {
    return portfolio.reduce((acc, curr) => {
      const totalLocal = Object.values(curr.monthly).reduce((a: number, b: number) => a + b, 0);
      return acc + (totalLocal * MOCK_EXCHANGE_RATES[curr.currency]);
    }, 0);
  }, [portfolio]);

  const portfolioByStage = useMemo(() => {
    const counts: Record<string, number> = {};
    portfolio.forEach(p => {
      counts[p.stage] = (counts[p.stage] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [portfolio]);

  const budgetByVP = useMemo(() => {
    const data: Record<string, number> = {};
    budgets.forEach(b => {
      const total = Object.values(b.monthly).reduce((sum: number, val: number) => sum + val, 0);
      const valBRL = total * MOCK_EXCHANGE_RATES[b.currency];
      data[b.orgData.vp] = (data[b.orgData.vp] || 0) + valBRL;
    });
    return Object.keys(data).map(key => ({ name: key || 'N/A', value: data[key] }));
  }, [budgets]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      <h2 className="text-3xl font-bold text-slate-800">Executive Overview</h2>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-medium text-slate-500">Total Orçamento (YTD)</h3>
            <DollarSign className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{formatCurrency(totalBudgetBRL)}</p>
          <span className="text-xs text-green-600 flex items-center mt-1">
            <TrendingUp className="w-3 h-3 mr-1" /> Consolidado em BRL
          </span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-medium text-slate-500">Valor em Portfolio</h3>
            <Briefcase className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{formatCurrency(totalPortfolioBRL)}</p>
          <span className="text-xs text-slate-400 mt-1">{portfolio.length} iniciativas ativas</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-medium text-slate-500">Contratos Ativos</h3>
            <FileText className="w-5 h-5 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{contracts.length}</p>
          <span className="text-xs text-slate-400 mt-1">Gestão de fornecedores</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-medium text-slate-500">Performance de Execução</h3>
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-800">92%</p>
          <span className="text-xs text-slate-400 mt-1">Vs. Planejado</span>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Budget Allocation by VP */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Orçamento por VP (BRL)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetByVP}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `R$${val/1000000}M`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Portfolio Stages */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Status do Portfolio</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={portfolioByStage}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {portfolioByStage.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};