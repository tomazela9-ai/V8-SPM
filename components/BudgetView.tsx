import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Save, Calculator } from 'lucide-react';
import { Budget, Currency, INITIAL_MONTHLY, INITIAL_ORG_DATA, MOCK_EXCHANGE_RATES, Product, OrgEntity, CurrencyRate, MonthlyValues, Contract } from '../types';

interface BudgetViewProps {
  data: Budget[];
  onSave: (item: Budget) => void;
  onDelete: (id: string) => void;
  products: Product[];
  orgEntities: OrgEntity[];
  currencies: CurrencyRate[];
  contracts: Contract[];
}

export const BudgetView: React.FC<BudgetViewProps> = ({ data, onSave, onDelete, products, orgEntities, currencies, contracts }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Budget | null>(null);

  // Form State
  const [formData, setFormData] = useState<Budget>({
    id: '',
    description: '',
    comments: '',
    currency: 'BRL',
    year: new Date().getFullYear(),
    contractReference: '',
    monthly: { ...INITIAL_MONTHLY },
    orgData: { ...INITIAL_ORG_DATA }
  });

  const handleOpenModal = (item?: Budget) => {
    if (item) {
      setEditingItem(item);
      setFormData(JSON.parse(JSON.stringify(item))); // Deep copy
    } else {
      setEditingItem(null);
      setFormData({
        id: Math.random().toString(36).substr(2, 9),
        description: '',
        comments: '',
        currency: 'BRL',
        year: new Date().getFullYear(),
        contractReference: '',
        monthly: { ...INITIAL_MONTHLY },
        orgData: { ...INITIAL_ORG_DATA }
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.description) return alert("Descrição é obrigatória");
    onSave(formData);
    setIsModalOpen(false);
  };

  const calculateTotal = (monthly: MonthlyValues) => {
    return Object.values(monthly).reduce((a, b) => Number(a) + Number(b), 0);
  };

  const calculateTotalBRL = (monthly: MonthlyValues, currency: Currency, year: number) => {
    if (currency === 'BRL') return calculateTotal(monthly);
    
    // Find rates for this currency and year
    const rateData = currencies.find(c => c.currency === currency && c.year === year);
    if (!rateData) return calculateTotal(monthly); // Fallback if no rate found (assumes 1:1 or logic error)

    let totalBRL = 0;
    for (const key of Object.keys(monthly) as Array<keyof MonthlyValues>) {
       totalBRL += monthly[key] * rateData.rates[key];
    }
    return totalBRL;
  };

  const totalValue = calculateTotal(formData.monthly);
  const totalValueBRL = calculateTotalBRL(formData.monthly, formData.currency, formData.year);

  // Filters for Selects
  const vps = orgEntities.filter(e => e.type === 'VP');
  const directors = orgEntities.filter(e => e.type === 'Diretor');
  const managers = orgEntities.filter(e => e.type === 'Gerente');
  const coordinators = orgEntities.filter(e => e.type === 'Coordenador');

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Orçamento</h2>
          <p className="text-slate-500">Gestão e controle orçamentário detalhado</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={18} /> Novo Orçamento
        </button>
      </div>

      <div className="flex-1 overflow-auto bg-white rounded-xl shadow-sm border border-slate-200">
        <table className="w-full text-sm text-left text-slate-600">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200 sticky top-0">
            <tr>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">Descrição</th>
              <th className="px-6 py-3">VP / Produto</th>
              <th className="px-6 py-3">Moeda</th>
              <th className="px-6 py-3 text-right">Total (Origem)</th>
              <th className="px-6 py-3 text-right">Total (BRL)</th>
              <th className="px-6 py-3 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => {
              const total = calculateTotal(item.monthly);
              const b_total = calculateTotalBRL(item.monthly, item.currency, item.year);
              return (
                <tr key={item.id} className="bg-white border-b hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{item.id.slice(0, 6)}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold">{item.description}</div>
                    <div className="text-xs text-slate-400">{item.comments || 'Sem comentários'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs">{item.orgData.vp}</div>
                    <div className="font-medium text-slate-800">{item.orgData.product}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${item.currency === 'BRL' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                      {item.currency}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono">
                    {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-bold text-slate-700">
                    {b_total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => handleOpenModal(item)} className="p-1 hover:bg-slate-200 rounded text-blue-600">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => onDelete(item.id)} className="p-1 hover:bg-slate-200 rounded text-red-600">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b sticky top-0 bg-white z-10 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">
                {editingItem ? 'Editar Orçamento' : 'Novo Orçamento'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Section 1: Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Ex: Licença Oracle 2024"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Ano Fiscal</label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={e => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Comentários</label>
                  <textarea
                    value={formData.comments}
                    onChange={e => setFormData({ ...formData, comments: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none h-20 resize-none"
                  />
                </div>
              </div>

              {/* Section 2: Organizational - CONNECTED TO SETTINGS */}
              <div>
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Estrutura Organizacional</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* VP Select */}
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">VP</label>
                     <select 
                        value={formData.orgData.vp}
                        onChange={e => setFormData({ ...formData, orgData: { ...formData.orgData, vp: e.target.value } })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                     >
                       <option value="">Selecione...</option>
                       {vps.map(v => <option key={v.id} value={v.name}>{v.name}</option>)}
                     </select>
                  </div>

                  {/* VP User (Auto-filled or manual if needed, keeping manual for now based on previous req or simple text) */}
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">VP Usuária (Responsável)</label>
                     <input
                        type="text"
                        value={formData.orgData.vpUser}
                        onChange={e => setFormData({ ...formData, orgData: { ...formData.orgData, vpUser: e.target.value } })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                        placeholder="Nome do Responsável"
                     />
                  </div>

                  {/* Directorate Select */}
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Diretoria</label>
                     <select 
                        value={formData.orgData.directorate}
                        onChange={e => setFormData({ ...formData, orgData: { ...formData.orgData, directorate: e.target.value } })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                     >
                       <option value="">Selecione...</option>
                       {directors.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                     </select>
                  </div>

                   {/* Management Select */}
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Gerência</label>
                     <select 
                        value={formData.orgData.management}
                        onChange={e => setFormData({ ...formData, orgData: { ...formData.orgData, management: e.target.value } })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                     >
                       <option value="">Selecione...</option>
                       {managers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                     </select>
                  </div>

                   {/* Coordinator Select */}
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Coordenação</label>
                     <select 
                        value={formData.orgData.coordinator}
                        onChange={e => setFormData({ ...formData, orgData: { ...formData.orgData, coordinator: e.target.value } })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                     >
                       <option value="">Selecione...</option>
                       {coordinators.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                     </select>
                  </div>

                  {/* Product Select */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Produto</label>
                    <select
                      value={formData.orgData.product}
                      onChange={e => setFormData({ ...formData, orgData: { ...formData.orgData, product: e.target.value } })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                    >
                       <option value="">Selecione...</option>
                       {products.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Contrato Relacionado</label>
                    <select
                      value={formData.contractReference}
                      onChange={e => setFormData({ ...formData, contractReference: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                    >
                      <option value="">Selecione...</option>
                      {contracts.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.id.slice(0, 8)} - {c.supplier}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Financials */}
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-2">
                  <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <Calculator size={16} /> Valores Mensais
                  </h4>
                  <div className="flex items-center gap-4">
                     <select
                      value={formData.currency}
                      onChange={e => setFormData({ ...formData, currency: e.target.value as Currency })}
                      className="bg-white border border-slate-300 rounded-md px-2 py-1 text-sm font-bold text-slate-700 outline-none"
                    >
                      <option value="BRL">BRL (R$)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="MXN">MXN ($)</option>
                    </select>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Total {formData.currency}</div>
                      <div className="font-bold text-lg text-slate-900">{totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="text-right pl-4 border-l border-slate-300">
                      <div className="text-xs text-slate-500">Total BRL (Est.)</div>
                      <div className="font-bold text-lg text-emerald-600">{totalValueBRL.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {Object.keys(formData.monthly).map((month) => {
                     const key = month as keyof MonthlyValues;
                     const rateObj = currencies.find(c => c.currency === formData.currency && c.year === formData.year);
                     const rate = rateObj ? rateObj.rates[key] : (formData.currency === 'BRL' ? 1 : 0);
                     
                     return (
                      <div key={month}>
                        <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">{month}</label>
                        <input
                          type="number"
                          value={formData.monthly[key]}
                          onChange={e => setFormData({
                            ...formData,
                            monthly: { ...formData.monthly, [key]: Number(e.target.value) }
                          })}
                          className="w-full border border-slate-300 rounded px-2 py-1.5 text-sm font-mono text-right focus:ring-1 focus:ring-blue-500 outline-none"
                        />
                        <div className="text-[10px] text-right text-slate-400 mt-1">
                          R$ {(formData.monthly[key] * rate).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            <div className="p-6 border-t bg-slate-50 flex justify-end gap-3 rounded-b-2xl">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                Cancelar
              </button>
              <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md flex items-center gap-2 transition-colors">
                <Save size={18} /> Salvar Registro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};