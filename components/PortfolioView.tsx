import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Save, ArrowRight, Activity } from 'lucide-react';
import { PortfolioItem, Currency, INITIAL_MONTHLY, INITIAL_ORG_DATA, MOCK_EXCHANGE_RATES, PortfolioStage, StageDefinition, Product, OrgEntity, CurrencyRate, MonthlyValues, PortfolioStatus } from '../types';

interface PortfolioViewProps {
  data: PortfolioItem[];
  onSave: (item: PortfolioItem) => void;
  onDelete: (id: string) => void;
  stages: StageDefinition[];
  products: Product[];
  orgEntities: OrgEntity[];
  currencies: CurrencyRate[];
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ data, onSave, onDelete, stages, products, orgEntities, currencies }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);

  // Sort stages by order
  const sortedStages = [...stages].sort((a,b) => a.order - b.order);
  const stageNames = sortedStages.map(s => s.name);

  // Filter state
  const [activeStageFilter, setActiveStageFilter] = useState<string>('All');

  const [formData, setFormData] = useState<PortfolioItem>({
    id: '',
    stage: stageNames[0] || 'Backlog',
    shortDescription: '',
    longDescription: '',
    currency: 'BRL',
    year: new Date().getFullYear(),
    contractReference: '',
    monthly: { ...INITIAL_MONTHLY },
    orgData: { ...INITIAL_ORG_DATA },
    status: 'On Track'
  });

  const handleOpenModal = (item?: PortfolioItem) => {
    if (item) {
      setEditingItem(item);
      setFormData(JSON.parse(JSON.stringify(item)));
    } else {
      setEditingItem(null);
      setFormData({
        id: Math.random().toString(36).substr(2, 9),
        stage: stageNames[0] || 'Backlog',
        shortDescription: '',
        longDescription: '',
        currency: 'BRL',
        year: new Date().getFullYear(),
        contractReference: '',
        monthly: { ...INITIAL_MONTHLY },
        orgData: { ...INITIAL_ORG_DATA },
        status: 'On Track'
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.shortDescription) return alert("Descrição curta é obrigatória");
    onSave(formData);
    setIsModalOpen(false);
  };

  const advanceStage = (item: PortfolioItem) => {
    const currentIndex = stageNames.indexOf(item.stage);
    if (currentIndex !== -1 && currentIndex < stageNames.length - 1) {
      const newItem = { ...item, stage: stageNames[currentIndex + 1] };
      onSave(newItem);
    }
  };

  const calculateTotal = (monthly: MonthlyValues) => {
    return Object.values(monthly).reduce((a, b) => Number(a) + Number(b), 0);
  };

  const calculateTotalBRL = (monthly: MonthlyValues, currency: Currency, year: number) => {
    if (currency === 'BRL') return calculateTotal(monthly);
    const rateData = currencies.find(c => c.currency === currency && c.year === year);
    if (!rateData) return calculateTotal(monthly); 
    
    let totalBRL = 0;
    for (const key of Object.keys(monthly) as Array<keyof MonthlyValues>) {
       totalBRL += monthly[key] * rateData.rates[key];
    }
    return totalBRL;
  };

  const getStatusColor = (status: PortfolioStatus) => {
    switch(status) {
      case 'On Track': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'At Risk': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Off Track': return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const filteredData = activeStageFilter === 'All' 
    ? data 
    : data.filter(d => d.stage === activeStageFilter);

  // Filters for Selects
  const vps = orgEntities.filter(e => e.type === 'VP');
  const directors = orgEntities.filter(e => e.type === 'Diretor');
  const managers = orgEntities.filter(e => e.type === 'Gerente');
  const coordinators = orgEntities.filter(e => e.type === 'Coordenador');

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Gestão de Portfolio & Demanda</h2>
          <p className="text-slate-500">Pipeline de projetos e iniciativas</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={18} /> Nova Demanda
        </button>
      </div>

      {/* Stage Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button 
          onClick={() => setActiveStageFilter('All')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${activeStageFilter === 'All' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border hover:bg-slate-50'}`}
        >
          Todos
        </button>
        {sortedStages.map(stage => (
          <button
            key={stage.id}
            onClick={() => setActiveStageFilter(stage.name)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${activeStageFilter === stage.name ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border hover:bg-slate-50'}`}
          >
            {stage.name}
            <span className="bg-white/20 px-1.5 rounded-full text-xs">
              {data.filter(d => d.stage === stage.name).length}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 overflow-auto pb-10">
        {filteredData.map(item => {
           const total = calculateTotal(item.monthly);
           const totalBRL = calculateTotalBRL(item.monthly, item.currency, item.year);
           
           const currentStageIndex = stageNames.indexOf(item.stage);
           const isLastStage = currentStageIndex === stageNames.length - 1;

           return (
            <div key={item.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-6 items-start md:items-center hover:shadow-md transition-shadow">
              
              {/* Status Indicator */}
              <div className="w-full md:w-32 flex-shrink-0 space-y-2">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-500">
                    {item.stage}
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${((currentStageIndex + 1) / stageNames.length) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className={`px-2 py-1.5 rounded-md text-xs font-bold border text-center flex items-center justify-center gap-1 ${getStatusColor(item.status)}`}>
                   <Activity size={12} />
                   {item.status}
                </div>
              </div>

              {/* Main Info */}
              <div className="flex-1">
                <h3 className="font-bold text-lg text-slate-800">{item.shortDescription}</h3>
                <p className="text-sm text-slate-500 line-clamp-2">{item.longDescription || 'Sem descrição detalhada.'}</p>
                <div className="flex gap-4 mt-2 text-xs text-slate-400">
                  <span>VP: {item.orgData.vp || 'N/A'}</span>
                  <span>Produto: {item.orgData.product || 'N/A'}</span>
                  <span>Contrato: {item.contractReference || 'N/A'}</span>
                </div>
              </div>

              {/* Financials */}
              <div className="text-right min-w-[140px]">
                <div className="text-sm text-slate-400">Investimento Total</div>
                <div className="font-bold text-slate-800 text-lg">
                  {totalBRL.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                </div>
                {item.currency !== 'BRL' && (
                  <div className="text-xs text-slate-400">
                    Origem: {total.toLocaleString()} {item.currency}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 border-l pl-4 md:border-l-slate-200">
                 {!isLastStage && (
                   <button 
                    onClick={() => advanceStage(item)}
                    title="Aprovar / Avançar Etapa"
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
                   >
                     <ArrowRight size={18} />
                   </button>
                 )}
                 <button onClick={() => handleOpenModal(item)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-lg">
                   <Edit2 size={18} />
                 </button>
                 <button onClick={() => onDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-slate-50 rounded-lg">
                   <Trash2 size={18} />
                 </button>
              </div>
            </div>
           );
        })}
        {filteredData.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            Nenhum item encontrado nesta etapa.
          </div>
        )}
      </div>

      {/* Modal - Reusing structure similar to Budget but with specific fields */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
             <div className="p-6 border-b sticky top-0 bg-white z-10 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">
                {editingItem ? 'Editar Item de Portfolio' : 'Nova Demanda'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Descrição Curta</label>
                    <input
                      type="text"
                      value={formData.shortDescription}
                      onChange={e => setFormData({ ...formData, shortDescription: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Etapa Atual</label>
                      <select
                        value={formData.stage}
                        onChange={e => setFormData({ ...formData, stage: e.target.value as PortfolioStage })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none"
                      >
                        {sortedStages.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                      </select>
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                      <select
                        value={formData.status}
                        onChange={e => setFormData({ ...formData, status: e.target.value as PortfolioStatus })}
                        className={`w-full border border-slate-300 rounded-lg px-3 py-2 outline-none font-medium ${
                          formData.status === 'On Track' ? 'text-emerald-700 bg-emerald-50' :
                          formData.status === 'At Risk' ? 'text-amber-700 bg-amber-50' :
                          'text-rose-700 bg-rose-50'
                        }`}
                      >
                        <option value="On Track">On Track</option>
                        <option value="At Risk">At Risk</option>
                        <option value="Off Track">Off Track</option>
                      </select>
                   </div>
                 </div>
                 <div className="col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Descrição Longa (Escopo)</label>
                    <textarea
                      value={formData.longDescription}
                      onChange={e => setFormData({ ...formData, longDescription: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none h-24 resize-none"
                    />
                 </div>
               </div>

               {/* Org Data Reuse */}
               <div>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Detalhes Organizacionais</h4>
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
                  </div>
               </div>

                {/* Financials Reuse */}
               <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                  <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">Planejamento Financeiro</h4>
                  <div className="flex gap-4 mb-4">
                     <select
                        value={formData.currency}
                        onChange={e => setFormData({ ...formData, currency: e.target.value as Currency })}
                        className="bg-white border border-slate-300 rounded px-2 py-1"
                      >
                        <option value="BRL">BRL</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="MXN">MXN</option>
                      </select>
                  </div>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                    {Object.keys(formData.monthly).map((month) => (
                      <div key={month}>
                        <label className="block text-xs uppercase text-slate-500">{month}</label>
                        <input
                          type="number"
                          value={(formData.monthly as any)[month]}
                          onChange={e => setFormData({
                            ...formData,
                            monthly: { ...formData.monthly, [month]: Number(e.target.value) }
                          })}
                          className="w-full border border-slate-300 rounded px-2 py-1 text-sm text-right outline-none focus:border-indigo-500"
                        />
                      </div>
                    ))}
                  </div>
               </div>
            </div>

             <div className="p-6 border-t bg-slate-50 flex justify-end gap-3 rounded-b-2xl">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg">
                Cancelar
              </button>
              <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md flex items-center gap-2">
                <Save size={18} /> Salvar Demanda
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};