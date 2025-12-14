import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { BudgetView } from './components/BudgetView';
import { PortfolioView } from './components/PortfolioView';
import { ContractView } from './components/ContractView';
import { SettingsView } from './components/SettingsView';
import { Budget, PortfolioItem, Contract, INITIAL_MONTHLY, Product, Supplier, CurrencyRate, OrgEntity, StageDefinition } from './types';

// Dummy Initial Data
const DUMMY_BUDGET: Budget[] = [
  {
    id: 'b1', description: 'Licenciamento Microsoft', comments: 'Renovação Anual', currency: 'USD', year: 2024, contractReference: 'CTR-001',
    monthly: { jan: 10000, feb: 10000, mar: 10000, apr: 10000, may: 10000, jun: 10000, jul: 10000, aug: 10000, sep: 10000, oct: 10000, nov: 10000, dec: 10000 },
    orgData: { vp: 'Tecnologia', vpUser: 'Carlos Silva', directorate: 'Infraestrutura', management: 'Ops', coordinator: 'João', product: 'Azure Cloud' }
  },
  {
    id: 'b2', description: 'Consultoria SAP', comments: 'Projeto Migração', currency: 'BRL', year: 2024, contractReference: 'CTR-002',
    monthly: { jan: 50000, feb: 150000, mar: 150000, apr: 50000, may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 },
    orgData: { vp: 'Finanças', vpUser: 'Ana Souza', directorate: 'Sistemas', management: 'ERP', coordinator: 'Maria', product: 'S/4 HANA' }
  }
];

// Updated dummy portfolio to match new Stage types
const DUMMY_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'p1', stage: 'Execução', shortDescription: 'Migração Cloud', longDescription: 'Migração de 80% dos servidores on-premise para AWS.', currency: 'BRL', year: 2024, contractReference: '',
    monthly: { ...INITIAL_MONTHLY, jan: 20000, feb: 30000 },
    orgData: { vp: 'Tecnologia', vpUser: 'Carlos Silva', directorate: 'Infraestrutura', management: 'Ops', coordinator: 'João', product: 'Azure Cloud' },
    status: 'On Track'
  },
  {
    id: 'p2', stage: 'Backlog', shortDescription: 'Novo App Vendas', longDescription: 'Desenvolvimento mobile nativo para força de vendas.', currency: 'BRL', year: 2024, contractReference: '',
    monthly: { ...INITIAL_MONTHLY, mar: 50000 },
    orgData: { vp: 'Comercial', vpUser: 'Pedro Santos', directorate: 'Digital', management: 'Mobile', coordinator: 'Lucas', product: 'App' },
    status: 'At Risk'
  }
];

const DUMMY_CONTRACTS: Contract[] = [
  {
    id: 'c1', supplier: 'Microsoft Corp', contractValue: 120000, readjustmentIndex: 'N/A', signatureDate: '2023-12-01', startDate: '2024-01-01', endDate: '2024-12-31',
    renewalType: 'Automatico', currency: 'USD', renewalNoticeDays: 45,
    monthlyCost: { jan: 10000, feb: 10000, mar: 10000, apr: 10000, may: 10000, jun: 10000, jul: 10000, aug: 10000, sep: 10000, oct: 10000, nov: 10000, dec: 10000 }
  }
];

// --- New Dummy Data ---
const DUMMY_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Microsoft Corp', responsible: 'John Tech' },
  { id: 's2', name: 'SAP AG', responsible: 'Hans Grub' },
  { id: 's3', name: 'AWS Services', responsible: 'Bezos Team' }
];

const DUMMY_PRODUCTS: Product[] = [
  { id: 'prod1', name: 'Azure Cloud', supplierId: 's1' },
  { id: 'prod2', name: 'Office 365', supplierId: 's1' },
  { id: 'prod3', name: 'S/4 HANA', supplierId: 's2' }
];

const DUMMY_STAGES: StageDefinition[] = [
  { id: 'st1', name: 'Backlog', order: 1, approverIds: [] },
  { id: 'st2', name: 'Funil', order: 2, approverIds: ['dir1'] },
  { id: 'st3', name: 'Plano', order: 3, approverIds: ['vp1'] },
  { id: 'st4', name: 'Execução', order: 4, approverIds: [] },
  { id: 'st5', name: 'Acompanhamento', order: 5, approverIds: [] },
  { id: 'st6', name: 'Conclusão', order: 6, approverIds: [] },
];

const DUMMY_ORG: OrgEntity[] = [
  { id: 'vp1', name: 'Tecnologia', type: 'VP', responsible: 'Carlos Silva', email: 'carlos@cio.com' },
  { id: 'vp2', name: 'Finanças', type: 'VP', responsible: 'Ana Souza', email: 'ana@cio.com' },
  { id: 'dir1', name: 'Infraestrutura', type: 'Diretor', responsible: 'Roberto', email: 'roberto@cio.com' }
];

const DUMMY_RATES: CurrencyRate[] = [
  { 
    id: 'cr1', currency: 'USD', year: 2024, 
    rates: { jan: 5.10, feb: 5.12, mar: 5.15, apr: 5.20, may: 5.25, jun: 5.30, jul: 5.30, aug: 5.30, sep: 5.30, oct: 5.30, nov: 5.30, dec: 5.30 } 
  },
  { 
    id: 'cr2', currency: 'EUR', year: 2024, 
    rates: { jan: 5.50, feb: 5.55, mar: 5.60, apr: 5.65, may: 5.70, jun: 5.75, jul: 5.75, aug: 5.75, sep: 5.75, oct: 5.75, nov: 5.75, dec: 5.75 } 
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // State for data (simulating database)
  const [budgets, setBudgets] = useState<Budget[]>(DUMMY_BUDGET);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(DUMMY_PORTFOLIO);
  const [contracts, setContracts] = useState<Contract[]>(DUMMY_CONTRACTS);

  // New States
  const [products, setProducts] = useState<Product[]>(DUMMY_PRODUCTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(DUMMY_SUPPLIERS);
  const [currencies, setCurrencies] = useState<CurrencyRate[]>(DUMMY_RATES);
  const [stages, setStages] = useState<StageDefinition[]>(DUMMY_STAGES);
  const [orgEntities, setOrgEntities] = useState<OrgEntity[]>(DUMMY_ORG);

  // Logo State
  const [logoUrl, setLogoUrl] = useState<string>('');

  // Budget Handlers
  const saveBudget = (item: Budget) => {
    setBudgets(prev => {
      const idx = prev.findIndex(b => b.id === item.id);
      if (idx >= 0) {
        const newArr = [...prev];
        newArr[idx] = item;
        return newArr;
      }
      return [...prev, item];
    });
  };
  const deleteBudget = (id: string) => setBudgets(prev => prev.filter(b => b.id !== id));

  // Portfolio Handlers
  const savePortfolio = (item: PortfolioItem) => {
    setPortfolio(prev => {
      const idx = prev.findIndex(p => p.id === item.id);
      if (idx >= 0) {
        const newArr = [...prev];
        newArr[idx] = item;
        return newArr;
      }
      return [...prev, item];
    });
  };
  const deletePortfolio = (id: string) => setPortfolio(prev => prev.filter(p => p.id !== id));

  // Contract Handlers
  const saveContract = (item: Contract) => {
    setContracts(prev => {
      const idx = prev.findIndex(c => c.id === item.id);
      if (idx >= 0) {
        const newArr = [...prev];
        newArr[idx] = item;
        return newArr;
      }
      return [...prev, item];
    });
  };
  const deleteContract = (id: string) => setContracts(prev => prev.filter(c => c.id !== id));

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} logoUrl={logoUrl} />
      
      <main className="flex-1 overflow-hidden relative">
        <div className="h-full overflow-y-auto">
          {activeTab === 'dashboard' && (
            <Dashboard budgets={budgets} portfolio={portfolio} contracts={contracts} />
          )}
          
          {activeTab === 'budget' && (
            <BudgetView 
              data={budgets} 
              onSave={saveBudget} 
              onDelete={deleteBudget}
              products={products}
              orgEntities={orgEntities}
              currencies={currencies}
              contracts={contracts}
            />
          )}

          {activeTab === 'portfolio' && (
            <PortfolioView 
              data={portfolio} 
              onSave={savePortfolio} 
              onDelete={deletePortfolio}
              stages={stages}
              products={products}
              orgEntities={orgEntities}
              currencies={currencies}
            />
          )}

          {activeTab === 'contracts' && (
            <ContractView 
              data={contracts} 
              onSave={saveContract} 
              onDelete={deleteContract}
              suppliers={suppliers}
              currencies={currencies}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView 
              products={products} setProducts={setProducts}
              suppliers={suppliers} setSuppliers={setSuppliers}
              currencies={currencies} setCurrencies={setCurrencies}
              stages={stages} setStages={setStages}
              orgEntities={orgEntities} setOrgEntities={setOrgEntities}
              logoUrl={logoUrl} setLogoUrl={setLogoUrl}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;