import React, { useState } from 'react';
import {
  ShieldAlert,
  FileSearch,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { ContractReview } from '../types';
import { geminiService } from '../services/gemini';

const SAMPLE_CONTRACT = `CONTRATO DE PRESTACIÓN DE SERVICIOS
Cláusula 4. Duración y prórroga automática: El presente contrato tendrá una duración de 24 meses, prorrogándose tácitamente por periodos iguales salvo preaviso fehaciente con 90 días de antelación. En caso de desistimiento anticipado por el Cliente, éste abonará el 100% de las cuotas restantes hasta finalizar la anualidad vigente.
Cláusula 7. Limitación de responsabilidad: El Prestador queda exonerado de cualquier responsabilidad por daños directos o indirectos, retrasos o pérdida de datos, incluso en caso de negligencia grave.
Cláusula 9. Jurisdicción: Para cualquier litigio, las partes se someten exclusivamente a los tribunales del domicilio social del Prestador, renunciando al fuero propio.`;

export const ContractReviewerSection = ({
  items,
  onSave,
  onDelete,
}: {
  items: ContractReview[];
  onSave: (r: ContractReview) => void;
  onDelete: (id: string) => void;
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id || null);
  const [isNew, setIsNew] = useState(items.length === 0);
  const [title, setTitle] = useState('');
  const [clientRole, setClientRole] = useState('Cliente / Comprador');
  const [contractText, setContractText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const selectedReview = items.find((r) => r.id === selectedId) || null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setContractText(ev.target.result);
      }
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!contractText.trim()) {
      setError('Pega el texto del contrato o carga un archivo para analizarlo.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await geminiService.reviewContract(contractText, clientRole);
      const review: ContractReview = {
        id: crypto.randomUUID(),
        title: title.trim() || `Revisión Contractual (${new Date().toLocaleDateString()})`,
        clientRole,
        originalText: contractText,
        summary: res.summary,
        riskLevel: res.riskLevel,
        riskyClauses: res.riskyClauses,
        missingProtections: res.missingProtections,
        keyObligations: res.keyObligations,
        createdAt: Date.now(),
      };
      onSave(review);
      setSelectedId(review.id);
      setIsNew(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error analizando el contrato.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyRewrite = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const riskBadge = (level: ContractReview['riskLevel']) => {
    if (level === 'alto') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-400">
          <ShieldAlert size={15} /> Riesgo Alto
        </span>
      );
    }
    if (level === 'medio') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
          <AlertTriangle size={15} /> Riesgo Medio
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 size={15} /> Riesgo Bajo
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-legal-earth-gray dark:text-slate-400">
            Auditoría Contractual · Control de Riesgos
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Revisor Inteligente de Contratos
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Detecta cláusulas abusivas, riesgos ocultos, plazos críticos y genera redacciones alternativas al instante.
          </p>
        </div>
        <button
          onClick={() => {
            setIsNew(true);
            setSelectedId(null);
            setError(null);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-legal-earth-brown hover:bg-[#3a2a1e] text-legal-earth-beige text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileSearch size={18} />
          <span>Analizar Nuevo Contrato</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[680px]">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Revisiones Realizadas ({items.length})
            </span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {items.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Sin revisiones guardadas todavía.
              </div>
            ) : (
              items.map((rev) => (
                <div
                  key={rev.id}
                  onClick={() => {
                    setSelectedId(rev.id);
                    setIsNew(false);
                  }}
                  className={`p-4 cursor-pointer transition-colors group ${
                    selectedId === rev.id && !isNew
                      ? 'bg-amber-50/70 dark:bg-slate-800/80'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {rev.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        {riskBadge(rev.riskLevel)}
                        <span className="text-xs text-slate-400">· {rev.clientRole}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(rev.id);
                        if (selectedId === rev.id) {
                          setSelectedId(null);
                          setIsNew(true);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          {isNew ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Pegar o Cargar Contrato para Auditoría
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTitle('Ejemplo Prestación de Servicios');
                      setContractText(SAMPLE_CONTRACT);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cargar Ejemplo
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                    <Upload size={14} />
                    <span>Subir .txt</span>
                    <input
                      type="file"
                      accept=".txt,.md"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Nombre del Contrato
                  </label>
                  <input
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                    placeholder="Ej: Contrato Local Comercial Calle Mayor"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Posición de Nuestro Cliente
                  </label>
                  <select
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                    value={clientRole}
                    onChange={(e) => setClientRole(e.target.value)}
                  >
                    <option value="Cliente / Comprador">Cliente / Comprador</option>
                    <option value="Proveedor / Prestador">Proveedor / Prestador</option>
                    <option value="Arrendatario (Inquilino)">Arrendatario (Inquilino)</option>
                    <option value="Arrendador (Propietario)">Arrendador (Propietario)</option>
                    <option value="Trabajador">Trabajador</option>
                    <option value="Empresa Empleadora">Empresa Empleadora</option>
                    <option value="Socio Minoritario">Socio Minoritario</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Texto del Contrato o Cláusulas a Revisar
                </label>
                <textarea
                  rows={10}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                  placeholder="Pega aquí las cláusulas o el texto completo del contrato..."
                  value={contractText}
                  onChange={(e) => setContractText(e.target.value)}
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleAnalyze}
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-legal-earth-brown hover:bg-[#3a2a1e] text-legal-earth-beige text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <ShieldAlert size={18} />
                  <span>{isLoading ? 'Analizando riesgos...' : 'Detectar Riesgos y Redactar Alternativas'}</span>
                </button>
              </div>
            </div>
          ) : selectedReview ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {selectedReview.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Perspectiva: {selectedReview.clientRole} · {new Date(selectedReview.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {riskBadge(selectedReview.riskLevel)}
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Resumen Ejecutivo para el Cliente
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selectedReview.summary}
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Cláusulas Problemáticas y Redacción Propuesta ({selectedReview.riskyClauses.length})
                </h3>
                {selectedReview.riskyClauses.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
                  >
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {c.clauseTitle}
                    </div>
                    <p className="text-xs text-red-700 dark:text-red-400 leading-relaxed">
                      <strong>Riesgo detectado:</strong> {c.issue}
                    </p>
                    <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                          Redacción Alternativa Recomendada
                        </span>
                        <button
                          onClick={() => copyRewrite(c.suggestedRewrite, idx)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          {copiedIdx === idx ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                          <span>{copiedIdx === idx ? 'Copiado' : 'Copiar'}</span>
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {c.suggestedRewrite}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Protecciones Faltantes
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {selectedReview.missingProtections.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Plazos y Obligaciones Clave
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {selectedReview.keyObligations.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
