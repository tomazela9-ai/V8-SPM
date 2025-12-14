import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Save, Box, Coins, Users, Layers, Shield, UserCircle, Briefcase, GitPullRequest, CheckSquare, Copy, Monitor, Upload } from 'lucide-react';
import { Product, Supplier, CurrencyRate, OrgEntity, StageDefinition, INITIAL_MONTHLY, Currency } from '../types';

interface SettingsViewProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  currencies: CurrencyRate[];
  setCurrencies: React.Dispatch<React.SetStateAction<CurrencyRate[]>>;
  stages: StageDefinition[];
  setStages: React.Dispatch<React.SetStateAction<StageDefinition[]>>;
  orgEntities: OrgEntity[];
  setOrgEntities: React.Dispatch<React.SetStateAction<OrgEntity[]>>;
  logoUrl: string;
  setLogoUrl: React.Dispatch<React.SetStateAction<string>>;
}

type TabType = 'products' | 'suppliers' | 'currencies' | 'stages' | 'vp' | 'director' | 'manager' | 'coordinator' | 'workflow' | 'system';

const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export const SettingsView: React.FC<SettingsViewProps> = ({
  products, setProducts, suppliers, setSuppliers, currencies, setCurrencies, stages, setStages, orgEntities, setOrgEntities, logoUrl, setLogoUrl
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('products');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Generic Form State Maps
  const [formData, setFormData] = useState<any>({});

  const tabs = [
    { id: 'products', label: 'Produtos', icon: <Box size={18} /> },
    { id: 'currencies', label: 'Moedas', icon: <Coins size={18} /> },
    { id: 'suppliers', label: 'Fornecedores', icon: <Users size={18} /> },
    { id: 'stages', label: 'Etapas', icon: <Layers size={18} /> },
    { id: 'workflow', label: 'Fluxo Aprovação', icon: <GitPullRequest size={18} /> },
    { id: 'vp', label: 'VP', icon: <Shield size={18} /> },
    { id: 'director', label: 'Diretor', icon: <UserCircle size={18} /> },
    { id: 'manager', label: 'Gerente', icon: <Briefcase size={18} /> },
    { id: 'coordinator', label: 'Coordenador', icon: <Users size={18} /> },
    { id: 'system', label: 'Sistema', icon: <Monitor size={18} /> },
  ];

  // Helper for Year Dropdown
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i);

  // -- Handlers --

  const handleOpenModal = (item?: any) => {
    setEditId(item ? item.id : null);
    setIsModalOpen(true);

    if (item) {
      // If workflow, ensure approverIds exists
      if (activeTab === 'workflow') {
        setFormData({ ...item, approverIds: item.approverIds || [] });
      } else {
        setFormData({ ...item });
      }
    } else {
      // Init empty form based on active tab
      switch (activeTab) {
        case 'products': setFormData({ id: '', name: '', supplierId: '' }); break;
        case 'suppliers': setFormData({ id: '', name: '', responsible: '' }); break;
        case 'currencies': setFormData({ id: '', currency: 'USD', year: new Date().getFullYear(), rates: { ...INITIAL_MONTHLY } }); break;
        case 'stages': setFormData({ id: '', name: '', order: 0 }); break;
        case 'vp': case 'director': case 'manager': case 'coordinator':
          setFormData({ id: '', name: '', responsible: '', email: '', type: activeTab === 'vp' ? 'VP' : activeTab === 'director' ? 'Diretor' : activeTab === 'manager' ? 'Gerente' : 'Coordenador' }); break;
        case 'workflow': return; // Cannot create new stages from workflow tab, only edit
      }
    }
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Confirmar exclusão?")) return;
    switch (activeTab) {
      case 'products': setProducts(p => p.filter(x => x.id !== id)); break;
      case 'suppliers': setSuppliers(s => s.filter(x => x.id !== id)); break;
      case 'currencies': setCurrencies(c => c.filter(x => x.id !== id)); break;
      case 'stages': setStages(s => s.filter(x => x.id !== id)); break;
      default: setOrgEntities(o => o.filter(x => x.id !== id)); break;
    }
  };

  const handleSave = () => {
    // Determine the ID. For workflow, we are updating an existing Stage, so ID must exist.
    const newItem = { ...formData, id: editId || Math.random().toString(36).substr(2, 9) };
    
    switch (activeTab) {
      case 'products':
        setProducts(prev => editId ? prev.map(x => x.id === editId ? newItem : x) : [...prev, newItem]);
        break;
      case 'suppliers':
        setSuppliers(prev => editId ? prev.map(x => x.id === editId ? newItem : x) : [...prev, newItem]);
        break;
      case 'currencies':
        // Validate unique Year + Currency
        if (!editId) {
             const exists = currencies.find(c => c.currency === newItem.currency && c.year === newItem.year);
             if (exists) {
                 alert(`Já existe uma tabela de taxas para ${newItem.currency} em ${newItem.year}. Edite o registro existente.`);
                 return;
             }
        } else {
             // Check if we changed year/currency to something that conflicts
             const exists = currencies.find(c => c.currency === newItem.currency && c.year === newItem.year && c.id !== editId);
             if (exists) {
                 alert(`Conflito: Já existe uma tabela de taxas para ${newItem.currency} em ${newItem.year}.`);
                 return;
             }
        }
        setCurrencies(prev => editId ? prev.map(x => x.id === editId ? newItem : x) : [...prev, newItem]);
        break;
      case 'stages':
      case 'workflow': // Workflow updates the StageDefinition
        setStages(prev => editId ? prev.map(x => x.id === editId ? newItem : x) : [...prev, newItem]);
        break;
      default:
        // Org entities
        setOrgEntities(prev => editId ? prev.map(x => x.id === editId ? newItem : x) : [...prev, newItem]);
        break;
    }
    setIsModalOpen(false);
  };

  const toggleApprover = (orgId: string) => {
    const currentApprovers = formData.approverIds || [];
    if (currentApprovers.includes(orgId)) {
      setFormData({ ...formData, approverIds: currentApprovers.filter((id: string) => id !== orgId) });
    } else {
      setFormData({ ...formData, approverIds: [...currentApprovers, orgId] });
    }
  };

  const replicateFirstMonth = () => {
    const val = formData.rates.jan;
    const newRates = { ...formData.rates };
    MONTH_KEYS.forEach(k => newRates[k] = val);
    setFormData({ ...formData, rates: newRates });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (end) => {
        setLogoUrl(end.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // -- Render Helper --
  
  const getFilteredOrg = () => {
    const typeMap: Record<string, string> = { vp: 'VP', director: 'Diretor', manager: 'Gerente', coordinator: 'Coordenador' };
    return orgEntities.filter(e => e.type === typeMap[activeTab]);
  };

  const renderTableContent = () => {
    switch (activeTab) {
      case 'products':
        return (
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-b hover:bg-slate-50">
                <td className="px-6 py-4">{p.id.slice(0,6)}</td>
                <td className="px-6 py-4 font-medium">{p.name}</td>
                <td className="px-6 py-4">
                  {/* Display Supplier Name instead of ID */}
                  {suppliers.find(s => s.id === p.supplierId)?.name || <span className="text-slate-400 italic">Não vinculado</span>}
                </td>
                <td className="px-6 py-4 text-center">
                  <ActionButtons item={p} />
                </td>
              </tr>
            ))}
          </tbody>
        );
      case 'suppliers':
        return (
          <tbody>
            {suppliers.map(s => (
              <tr key={s.id} className="border-b hover:bg-slate-50">
                <td className="px-6 py-4">{s.id.slice(0,6)}</td>
                <td className="px-6 py-4 font-medium">{s.name}</td>
                <td className="px-6 py-4">{s.responsible}</td>
                <td className="px-6 py-4 text-center"><ActionButtons item={s} /></td>
              </tr>
            ))}
          </tbody>
        );
      case 'currencies':
         // Sort by Currency then Year (descending)
         const sortedCurrencies = [...currencies].sort((a, b) => {
             if (a.currency !== b.currency) return a.currency.localeCompare(b.currency);
             return b.year - a.year;
         });
         return (
          <tbody>
            {sortedCurrencies.map(c => (
              <tr key={c.id} className="border-b hover:bg-slate-50">
                <td className="px-6 py-4 font-bold">{c.currency}</td>
                <td className="px-6 py-4">{c.year}</td>
                <td className="px-6 py-4 text-xs font-mono">
                  <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                    {MONTH_KEYS.slice(0, 4).map(m => <span key={m}>{m.toUpperCase()}: {c.rates[m as keyof typeof c.rates]}</span>)}
                  </div>
                  <div className="text-slate-400 mt-1 text-[10px]">... e mais 8 meses</div>
                </td>
                <td className="px-6 py-4 text-center"><ActionButtons item={c} /></td>
              </tr>
            ))}
          </tbody>
         );
       case 'stages':
        return (
          <tbody>
            {stages.sort((a,b) => a.order - b.order).map(s => (
              <tr key={s.id} className="border-b hover:bg-slate-50">
                <td className="px-6 py-4">{s.order}</td>
                <td className="px-6 py-4 font-medium">{s.name}</td>
                <td className="px-6 py-4 text-slate-400">Sistema</td>
                <td className="px-6 py-4 text-center"><ActionButtons item={s} /></td>
              </tr>
            ))}
          </tbody>
        );
       case 'workflow':
        return (
          <tbody>
            {stages.sort((a,b) => a.order - b.order).map(s => (
              <tr key={s.id} className="border-b hover:bg-slate-50">
                <td className="px-6 py-4 font-bold text-slate-500">{s.order}</td>
                <td className="px-6 py-4 font-medium text-lg">{s.name}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    {s.approverIds && s.approverIds.length > 0 ? (
                      s.approverIds.map(appId => {
                        const entity = orgEntities.find(e => e.id === appId);
                        if (!entity) return null;
                        return (
                          <span key={appId} className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full border border-indigo-200 flex items-center gap-1">
                            <UserCircle size={12} />
                            {entity.name} ({entity.responsible})
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-slate-400 italic text-xs">Nenhum aprovador definido</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                   <button onClick={() => handleOpenModal(s)} className="p-2 hover:bg-blue-50 rounded text-blue-600 border border-blue-200 bg-white shadow-sm flex items-center gap-2 mx-auto text-xs font-bold">
                     <Edit2 size={14} /> Configurar
                   </button>
                </td>
              </tr>
            ))}
          </tbody>
        );
       case 'system':
         return null; // Special render
       default: // Org entities
         return (
          <tbody>
            {getFilteredOrg().map(o => (
              <tr key={o.id} className="border-b hover:bg-slate-50">
                <td className="px-6 py-4">{o.id.slice(0,6)}</td>
                <td className="px-6 py-4 font-medium">{o.name}</td>
                <td className="px-6 py-4">{o.responsible}</td>
                <td className="px-6 py-4 text-slate-500">{o.email}</td>
                <td className="px-6 py-4 text-center"><ActionButtons item={o} /></td>
              </tr>
            ))}
          </tbody>
         );
    }
  };

  const renderTableHeader = () => {
    switch (activeTab) {
      case 'products': return <tr><th className="px-6 py-3">ID</th><th className="px-6 py-3">Produto</th><th className="px-6 py-3">Fornecedor</th><th className="px-6 py-3 text-center">Ações</th></tr>;
      case 'suppliers': return <tr><th className="px-6 py-3">ID</th><th className="px-6 py-3">Fornecedor</th><th className="px-6 py-3">Responsável</th><th className="px-6 py-3 text-center">Ações</th></tr>;
      case 'currencies': return <tr><th className="px-6 py-3">Moeda</th><th className="px-6 py-3">Ano</th><th className="px-6 py-3">Taxas (BRL)</th><th className="px-6 py-3 text-center">Ações</th></tr>;
      case 'stages': return <tr><th className="px-6 py-3">Ordem</th><th className="px-6 py-3">Nome</th><th className="px-6 py-3">Tipo</th><th className="px-6 py-3 text-center">Ações</th></tr>;
      case 'workflow': return <tr><th className="px-6 py-3">Ordem</th><th className="px-6 py-3">Etapa</th><th className="px-6 py-3">Aprovadores Necessários</th><th className="px-6 py-3 text-center">Configurar</th></tr>;
      default: return <tr><th className="px-6 py-3">ID</th><th className="px-6 py-3">Nome / Área</th><th className="px-6 py-3">Responsável</th><th className="px-6 py-3">Email</th><th className="px-6 py-3 text-center">Ações</th></tr>;
    }
  }

  const ActionButtons = ({ item }: { item: any }) => (
    <div className="flex items-center justify-center gap-2">
      <button onClick={() => handleOpenModal(item)} className="p-1 hover:bg-slate-200 rounded text-blue-600"><Edit2 size={16} /></button>
      <button onClick={() => handleDelete(item.id)} className="p-1 hover:bg-slate-200 rounded text-red-600"><Trash2 size={16} /></button>
    </div>
  );

  return (
    <div className="flex h-full flex-col p-6">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Cadastros Gerais</h2>
      
      {/* Navigation Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto border-b border-slate-200 pb-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`px-4 py-2 text-sm font-medium flex items-center gap-2 rounded-t-lg transition-colors whitespace-nowrap ${activeTab === tab.id ? 'bg-white border-x border-t border-slate-200 text-blue-600 -mb-1 relative z-10' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-b-xl rounded-tr-xl border border-slate-200 shadow-sm flex-1 flex flex-col overflow-hidden">
        {activeTab !== 'workflow' && activeTab !== 'system' && (
          <div className="p-4 border-b border-slate-100 flex justify-end">
            <button onClick={() => handleOpenModal()} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm">
              <Plus size={16} /> Adicionar Novo
            </button>
          </div>
        )}
        
        {activeTab === 'system' ? (
          <div className="p-8">
            <h3 className="font-bold text-slate-800 mb-6 text-lg border-b pb-2">Identidade Visual</h3>
            <div className="flex flex-col md:flex-row items-start gap-8">
              <div className="w-40 h-40 bg-slate-100 border-2 border-dashed border-slate-300 rounded-2xl flex items-center justify-center overflow-hidden relative group">
                {logoUrl ? (
                   <img src={logoUrl} alt="Logo Preview" className="w-full h-full object-contain p-2" />
                ) : (
                   <div className="text-center">
                     <Monitor className="mx-auto text-slate-300 mb-2" size={32} />
                     <span className="text-xs text-slate-400">Sem Logo</span>
                   </div>
                )}
              </div>
              
              <div className="flex-1 max-w-md space-y-4">
                <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">Carregar Logo da Empresa</label>
                   <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                     Esta imagem será exibida na barra lateral e em relatórios.
                     Formatos aceitos: PNG, JPG. Tamanho recomendado: 200x200px.
                   </p>
                   <div className="flex items-center gap-4">
                      <label className="cursor-pointer bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2 px-4 rounded-lg flex items-center gap-2 shadow-sm transition-all">
                        <Upload size={16} />
                        Escolher Arquivo
                        <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                      </label>
                      {logoUrl && (
                        <button onClick={() => setLogoUrl('')} className="text-sm text-red-500 hover:text-red-700 hover:underline">
                           Remover
                        </button>
                      )}
                   </div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-xs text-blue-700">
                  <span className="font-bold">Nota:</span> A imagem é salva temporariamente no navegador. Em uma versão de produção, seria enviada ao servidor.
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="overflow-auto flex-1">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b">
                {renderTableHeader()}
              </thead>
              {renderTableContent()}
            </table>
          </div>
        )}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">
                {activeTab === 'workflow' ? `Configurar Aprovadores: ${formData.name}` : (editId ? 'Editar Registro' : 'Novo Registro')}
              </h3>
              <button onClick={() => setIsModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Dynamic Form Content */}
              {activeTab === 'products' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">Nome do Produto</label>
                    <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded p-2 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Fornecedor</label>
                    <select value={formData.supplierId} onChange={e => setFormData({...formData, supplierId: e.target.value})} className="w-full border rounded p-2 outline-none">
                      <option value="">Selecione...</option>
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </>
              )}

              {activeTab === 'suppliers' && (
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Fornecedor</label>
                    <input 
                      type="text" 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})} 
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                      placeholder="Ex: Tech Solutions SA"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Responsável / Contato</label>
                    <input 
                      type="text" 
                      value={formData.responsible} 
                      onChange={e => setFormData({...formData, responsible: e.target.value})} 
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none" 
                      placeholder="Ex: João da Silva"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'stages' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">Nome da Etapa</label>
                    <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border rounded p-2 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Ordem</label>
                    <input type="number" value={formData.order} onChange={e => setFormData({...formData, order: Number(e.target.value)})} className="w-full border rounded p-2 outline-none" />
                  </div>
                </>
              )}

              {activeTab === 'workflow' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-500">Selecione quem deve aprovar as demandas nesta etapa.</p>
                  
                  {['VP', 'Diretor', 'Gerente', 'Coordenador'].map(role => {
                     const roleEntities = orgEntities.filter(e => e.type === role);
                     if (roleEntities.length === 0) return null;
                     
                     return (
                      <div key={role} className="border rounded-lg p-3">
                        <h4 className="font-bold text-xs uppercase text-slate-400 mb-2">{role}s</h4>
                        <div className="space-y-2">
                           {roleEntities.map(entity => (
                             <label key={entity.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded cursor-pointer">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.approverIds?.includes(entity.id) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                                  {formData.approverIds?.includes(entity.id) && <CheckSquare size={14} className="text-white" />}
                                  <input type="checkbox" className="hidden" checked={formData.approverIds?.includes(entity.id) || false} onChange={() => toggleApprover(entity.id)} />
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-slate-800">{entity.name}</div>
                                  <div className="text-xs text-slate-400">{entity.responsible}</div>
                                </div>
                             </label>
                           ))}
                        </div>
                      </div>
                     );
                  })}
                </div>
              )}

              {(['vp', 'director', 'manager', 'coordinator'].includes(activeTab)) && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                   <h4 className="text-sm font-bold text-slate-700 mb-4 border-b border-slate-200 pb-2">
                     {activeTab === 'vp' ? 'Detalhes do VP' : 
                      activeTab === 'director' ? 'Detalhes do Diretor' :
                      activeTab === 'manager' ? 'Detalhes do Gerente' : 'Detalhes do Coordenador'}
                   </h4>
                   <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nome / Área</label>
                        <input 
                          type="text" 
                          value={formData.name} 
                          onChange={e => setFormData({...formData, name: e.target.value})} 
                          className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                          placeholder={activeTab === 'vp' ? 'Ex: Tecnologia' : 'Ex: Infraestrutura'}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Responsável</label>
                        <input 
                          type="text" 
                          value={formData.responsible} 
                          onChange={e => setFormData({...formData, responsible: e.target.value})} 
                          className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Nome completo do responsável"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">{activeTab === 'vp' ? 'Email VP' : 'Email'}</label>
                        <input 
                          type="email" 
                          value={formData.email} 
                          onChange={e => setFormData({...formData, email: e.target.value})} 
                          className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" 
                          placeholder="nome@empresa.com" 
                        />
                      </div>
                   </div>
                </div>
              )}

              {activeTab === 'currencies' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium mb-1">Moeda Origem</label>
                        <select value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value as Currency})} className="w-full border rounded p-2 outline-none">
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                          <option value="MXN">MXN</option>
                        </select>
                     </div>
                     <div>
                        <label className="block text-sm font-medium mb-1">Ano</label>
                        <select 
                          value={formData.year} 
                          onChange={e => setFormData({...formData, year: Number(e.target.value)})} 
                          className="w-full border rounded p-2 outline-none"
                        >
                          {yearOptions.map(year => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </select>
                     </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded border">
                    <div className="flex justify-between items-center mb-3">
                      <p className="text-xs font-bold text-slate-500 uppercase">Taxas de Conversão (1 Unid = X BRL)</p>
                      <button 
                        type="button" 
                        onClick={replicateFirstMonth}
                        className="text-xs text-blue-600 flex items-center gap-1 hover:underline"
                        title="Copiar valor de Janeiro para todos os meses"
                      >
                        <Copy size={12} /> Replicar Jan
                      </button>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                       {MONTH_KEYS.map(month => (
                         <div key={month}>
                           <label className="text-[10px] uppercase block font-semibold text-slate-400 mb-1">{month}</label>
                           <div className="relative">
                             <span className="absolute left-2 top-1.5 text-slate-400 text-xs font-mono">R$</span>
                             <input 
                                type="number" 
                                step="0.0001"
                                value={formData.rates[month]} 
                                onChange={e => setFormData({
                                  ...formData, 
                                  rates: { ...formData.rates, [month]: Number(e.target.value) }
                                })}
                                className="w-full border border-slate-300 rounded pl-7 pr-2 py-1 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                             />
                           </div>
                         </div>
                       ))}
                    </div>
                  </div>
                </>
              )}

            </div>
            
            <div className="p-4 border-t bg-slate-50 flex justify-end gap-2">
               <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg">Cancelar</button>
               <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                 <Save size={16} /> Salvar
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};