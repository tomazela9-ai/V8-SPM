import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, X, Save, FileText, AlertTriangle, Calendar, Calculator, ArrowDown, Filter } from 'lucide-react';
import { Contract, Currency, INITIAL_MONTHLY, Supplier, CurrencyRate, MonthlyValues } from '../types';

interface ContractViewProps {
  data: Contract[];
  onSave: (item: Contract) => void;
  onDelete: (id: string) => void;
  suppliers: Supplier[];
  currencies: CurrencyRate[];
}

export const ContractView: React.FC<ContractViewProps> = ({ data, onSave, onDelete, suppliers, currencies }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Contract | null>(null);
  const [filterSupplier, setFilterSupplier] = useState<string>('');
  const [filterIndex, setFilterIndex] = useState<string>('');

  const [formData, setFormData] = useState<Contract>({
    id: '',
    supplier: '',
    contractValue: 0,
    readjustmentIndex: 'IPCA',
    signatureDate: '',
    startDate: '',
    endDate: '',
    renewalType: 'Automatico',
    monthlyCost: { ...INITIAL_MONTHLY },
    currency: 'BRL',
    renewalNoticeDays: 30
  });

  const handleOpenModal = (item?: Contract) => {
    if (item) {
      setEditingItem(item);
      setFormData(JSON.parse(JSON.stringify(item)));
    } else {
      setEditingItem(null);
      setFormData({
        id: Math.random().toString(36).substr(2, 9),
        supplier: '',
        contractValue: 0,
        readjustmentIndex: 'IPCA',
        signatureDate: new Date().toISOString().split('T')[0],
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
        renewalType: 'Automatico',
        monthlyCost: { ...INITIAL_MONTHLY },
        currency: 'BRL',
        renewalNoticeDays: 30
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.supplier) return alert("Fornecedor é obrigatório");
    onSave(formData);
    setIsModalOpen(false);
  };

  const handleDistribute = () => {
    if (!formData.contractValue) return;
    const monthlyVal = formData.contractValue / 12;
    const newMonthly = { ...formData.monthlyCost };
    (Object.keys(newMonthly) as Array<keyof MonthlyValues>).forEach(k => {
      newMonthly[k] = Number(monthlyVal.toFixed(2));
    });
    setFormData({ ...formData, monthlyCost: newMonthly });
  };

  // Helper to check if a contract is expiring soon (generic alert logic for cards)
  const isExpiringSoon = (endDate: string, noticeDays: number) => {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = Math.abs(end.getTime() - today.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return end > today && diffDays <= noticeDays + 30; // 30 days buffer on top of notice
  };

  const calculateTotalBRL = (monthly: MonthlyValues, currency: Currency, startYear: number) => {
      if (currency === 'BRL') return Object.values(monthly).reduce((a,b)=>a+b,0);
      
      // Get all available rates for this currency
      const currencyRates = currencies.filter(c => c.currency === currency);
      
      // 1. Try to find rates for the exact contract start year
      let rateData = currencyRates.find(c => c.year === startYear);
      
      // 2. Fallback: If rates for that year are not available, default to the most recent available year
      if (!rateData && currencyRates.length > 0) {
        // Sort descending by year to find the most recent one
        // Using [...currencyRates] to ensure we don't mutate the original array
        const sortedRates = [...currencyRates].sort((a, b) => b.year - a.year);
        rateData = sortedRates[0];
      }

      const totalNative = Object.values(monthly).reduce((a,b)=>a+b,0);
      
      if (!rateData) return totalNative; // Fallback if no rates exist for this currency at all

      let totalBRL = 0;
      for (const key of Object.keys(monthly) as Array<keyof MonthlyValues>) {
         totalBRL += monthly[key] * rateData.rates[key];
      }
      return totalBRL;
  };

  // Optimized filtering
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchesSupplier = filterSupplier ? item.supplier === filterSupplier : true;
      const matchesIndex = filterIndex ? item.readjustmentIndex === filterIndex : true;
      return matchesSupplier && matchesIndex;
    });
  }, [data, filterSupplier, filterIndex]);

  const uniqueIndices = useMemo(() => {
    return Array.from(new Set(data.map(item => item.readjustmentIndex).filter(Boolean))).sort();
  }, [data]);

  // Sort suppliers for dropdown
  const sortedSuppliers = useMemo(() => {
    return [...suppliers].sort((a, b) => a.name.localeCompare(b.name));
  }, [suppliers]);

  // Logic for the specific alert section (Next 30 Days)
  const expiringContracts = useMemo(() => {
    return filteredData.filter(item => {
      const end = new Date(item.endDate);
      const today = new Date();
      today.setHours(0,0,0,0); // Normalize today
      
      // Calculate difference in days
      const diffTime = end.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return diffDays >= 0 && diffDays <= 30;
    });
  }, [filteredData]);

  const currentMonthlyTotal = Object.values(formData.monthlyCost).reduce((a, b) => a + b, 0);
  
  // Calculate BRL in Modal for display
  const modalStartYear = new Date(formData.startDate).getFullYear();
  const modalEstimatedBRL = calculateTotalBRL(formData.monthlyCost, formData.currency, modalStartYear);

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Contratos</h2>
          <p className="text-slate-500">Gestão de Fornecedores e Vigências</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Index Filter */}
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={filterIndex}
              onChange={(e) => setFilterIndex(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <option value="">Todos Índices</option>
              {uniqueIndices.map(idx => (
                <option key={idx} value={idx}>{idx}</option>
              ))}
            </select>
          </div>

          {/* Supplier Filter */}
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={filterSupplier}
              onChange={(e) => setFilterSupplier(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <option value="">Todos os Fornecedores</option>
              {sortedSuppliers.map(s => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus size={18} /> Novo Contrato
          </button>
        </div>
      </div>

      {/* Expiring Soon Section */}
      {expiringContracts.length > 0 && (
        <div className="mb-8 bg-orange-50 border border-orange-200 rounded-xl p-5 shadow-sm animate-fade-in">
           <div className="flex items-center gap-2 mb-4">
             <div className="bg-orange-100 p-2 rounded-full text-orange-600">
               <AlertTriangle size={20} />
             </div>
             <div>
               <h3 className="font-bold text-orange-800 text-lg">Atenção: Vencimentos Próximos</h3>
               <p className="text-xs text-orange-600">Contratos expirando nos próximos 30 dias</p>
             </div>
           </div>
           
           <div className="bg-white rounded-lg border border-orange-100 overflow-hidden">
             <table className="w-full text-sm text-left">
               <thead className="bg-orange-50 text-orange-800 font-semibold border-b border-orange-100">
                 <tr>
                   <th className="px-4 py-3">Fornecedor</th>
                   <th className="px-4 py-3">Data Final</th>
                   <th className="px-4 py-3">Aviso Prévio</th>
                   <th className="px-4 py-3 text-right">Ações</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-orange-50">
                 {expiringContracts.map(c => (
                   <tr key={c.id} className="hover:bg-orange-50/50 transition-colors">
                     <td className="px-4 py-3 font-medium text-slate-700">{c.supplier}</td>
                     <td className="px-4 py-3 text-slate-600 flex items-center gap-2">
                       <Calendar size={14} className="text-orange-400" />
                       {new Date(c.endDate).toLocaleDateString()}
                     </td>
                     <td className="px-4 py-3 text-slate-600">{c.renewalNoticeDays} dias</td>
                     <td className="px-4 py-3 text-right">
                       <button 
                         onClick={() => handleOpenModal(c)}
                         className="text-orange-600 hover:text-orange-800 text-xs font-bold uppercase tracking-wider border border-orange-200 px-3 py-1 rounded hover:bg-orange-100 transition-colors"
                       >
                         Revisar
                       </button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-auto pb-10">
        {filteredData.map(item => {
           const expiring = isExpiringSoon(item.endDate, item.renewalNoticeDays);
           const totalMonthly = Object.values(item.monthlyCost).reduce((a: number, b: number) => a+b, 0);
           const year = new Date(item.startDate).getFullYear(); // Approximate year for rate lookup
           const totalBRL = calculateTotalBRL(item.monthlyCost, item.currency, year);

           return (
            <div key={item.id} className={`bg-white rounded-xl p-6 border shadow-sm relative overflow-hidden group ${expiring ? 'border-amber-400 ring-1 ring-amber-100' : 'border-slate-200'}`}>
              {expiring && (
                 <div className="absolute top-0 right-0 bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-bl-lg flex items-center gap-1 font-bold">
                   <AlertTriangle size={12} /> Renovação Próxima
                 </div>
              )}
              
              <div className="flex justify-between items-start mb-4">
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                     <FileText size={20} />
                   </div>
                   <div>
                     <h3 className="font-bold text-slate-800">{item.supplier}</h3>
                     <p className="text-xs text-slate-400">ID: {item.id.slice(0,8)}</p>
                   </div>
                 </div>
                 <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleOpenModal(item)} className="p-1.5 hover:bg-slate-100 rounded text-blue-600"><Edit2 size={16}/></button>
                    <button onClick={() => onDelete(item.id)} className="p-1.5 hover:bg-slate-100 rounded text-red-600"><Trash2 size={16}/></button>
                 </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                   <span className="text-slate-500">Vigência</span>
                   <span className="font-medium text-slate-700">{new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                   <span className="text-slate-500">Valor Contrato</span>
                   <span className="font-medium text-slate-700">
                     {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: item.currency }).format(item.contractValue)}
                   </span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                   <span className="text-slate-500">Fluxo Mensal (Total)</span>
                   <span className="font-medium text-slate-700">
                     {totalMonthly.toLocaleString('pt-BR', { style: 'currency', currency: item.currency })}
                   </span>
                </div>
                {item.currency !== 'BRL' && (
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-500">Estimado em BRL</span>
                    <span className="font-medium text-slate-700">
                      {totalBRL.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                   <span className="text-slate-500">Reajuste / Aviso</span>
                   <span className="font-medium text-slate-700">{item.readjustmentIndex} / {item.renewalNoticeDays} dias</span>
                </div>
              </div>
            </div>
           );
        })}
        {filteredData.length === 0 && (
            <div className="col-span-full text-center py-20 text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-300">
                <Filter size={48} className="mx-auto mb-3 opacity-20" />
                <p>Nenhum contrato encontrado para este filtro.</p>
            </div>
        )}
      </div>

       {/* Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
             <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">
                {editingItem ? 'Editar Contrato' : 'Novo Contrato'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="col-span-2">
                     <label className="block text-sm font-medium text-slate-700 mb-1">Fornecedor</label>
                     <select 
                       value={formData.supplier} 
                       onChange={e => setFormData({...formData, supplier: e.target.value})} 
                       className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                     >
                       <option value="">Selecione...</option>
                       {sortedSuppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                     </select>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Valor Total Contrato</label>
                     <div className="relative">
                       <span className="absolute left-3 top-2 text-slate-400 text-xs">{formData.currency}</span>
                       <input 
                          type="number" 
                          value={formData.contractValue} 
                          onChange={e => setFormData({...formData, contractValue: Number(e.target.value)})} 
                          className="w-full border border-slate-300 rounded-lg pl-10 pr-3 py-2 outline-none font-medium"
                        />
                     </div>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Moeda</label>
                     <select value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value as Currency})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none">
                       <option value="BRL">BRL</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="MXN">MXN</option>
                     </select>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Data Início</label>
                     <input type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"/>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Data Final</label>
                     <input type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"/>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Índice Reajuste</label>
                     <input type="text" value={formData.readjustmentIndex} onChange={e => setFormData({...formData, readjustmentIndex: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"/>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Aviso Renovação (Dias)</label>
                     <input type="number" value={formData.renewalNoticeDays} onChange={e => setFormData({...formData, renewalNoticeDays: Number(e.target.value)})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"/>
                   </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-sm font-bold text-slate-700">Fluxo Mensal (Previsão de Pagamento)</h4>
                    <div className="flex items-center gap-3">
                        <div className={`text-xs font-bold px-2 py-1 rounded border ${Math.abs(currentMonthlyTotal - formData.contractValue) > 0.05 ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-green-100 text-green-700 border-green-200'}`}>
                            Soma: {currentMonthlyTotal.toLocaleString('pt-BR', { style: 'currency', currency: formData.currency })}
                        </div>
                        {/* Live Conversion Display in Modal */}
                        {formData.currency !== 'BRL' && (
                            <div className="text-xs font-bold px-2 py-1 rounded border bg-blue-100 text-blue-700 border-blue-200" title={`Conversão baseada no ano: ${modalStartYear} (ou mais recente)`}>
                                Estimado BRL: {modalEstimatedBRL.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </div>
                        )}
                        <button 
                            type="button" 
                            onClick={handleDistribute}
                            className="text-xs flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1.5 rounded hover:bg-blue-200 transition-colors font-medium"
                            title="Distribuir valor total igualmente nos 12 meses"
                        >
                            <ArrowDown size={14} /> Distribuir Total (1/12)
                        </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                    {Object.keys(formData.monthlyCost).map((month) => (
                      <div key={month}>
                        <label className="block text-xs uppercase text-slate-500">{month}</label>
                        <input
                          type="number"
                          value={(formData.monthlyCost as any)[month]}
                          onChange={e => setFormData({
                            ...formData,
                            monthlyCost: { ...formData.monthlyCost, [month]: Number(e.target.value) }
                          })}
                          className="w-full border border-slate-300 rounded px-2 py-1 text-sm text-right outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
            </div>

            <div className="p-6 border-t flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
              <button onClick={handleSave} className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">Salvar Contrato</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};