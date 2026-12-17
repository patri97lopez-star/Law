import React, { useState } from 'react';
import {
  FileText,
  Wand2,
  Copy,
  Check,
  Download,
  Printer,
  Trash2,
  Plus,
  CheckSquare,
  Square,
  AlertCircle,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { LegalCase, LegalDocumentDraft } from '../types';
import { geminiService } from '../services/gemini';

const TEMPLATES = [
  { label: 'Demanda Civil', docType: 'Demanda de Juicio Ordinario / Verbal', jurisdiction: 'Civil', hint: 'Reclamación de cantidad, incumplimiento contractual o responsabilidad civil.' },
  { label: 'Contestación Demanda', docType: 'Escrito de Contestación a la Demanda', jurisdiction: 'Civil', hint: 'Oposición fundamentada frente a hechos y pretensiones de la parte actora.' },
  { label: 'Burofax / Requerimiento', docType: 'Requerimiento Extrajudicial Formal (Burofax)', jurisdiction: 'Civil', hint: 'Intimación previa fehaciente con plazo de cumplimiento y reserva de acciones.' },
  { label: 'Hoja de Encargo', docType: 'Hoja de Encargo Profesional y Presupuesto', jurisdiction: 'Civil', hint: 'Objeto del encargo, honorarios, provisión de fondos y protección de datos.' },
  { label: 'Contrato Servicios', docType: 'Contrato Mercantil de Prestación de Servicios', jurisdiction: 'Mercantil', hint: 'Alcance, entregables, honorarios, confidencialidad, propiedad intelectual y fuero.' },
  { label: 'Arrendamiento LAU', docType: 'Contrato de Arrendamiento Urbano (LAU)', jurisdiction: 'Civil', hint: 'Duración, renta, fianza, actualización, gastos y desistimiento conforme a LAU.' },
  { label: 'Recurso Reposición', docType: 'Recurso de Reposición Procesal', jurisdiction: 'Civil', hint: 'Impugnación de providencia o decreto ante el mismo órgano en 5 días hábiles.' },
  { label: 'Pacto de Socios', docType: 'Pacto Parasocial de Socios SL', jurisdiction: 'Mercantil', hint: 'Órgano de administración, mayorías reforzadas, permanencia, arrastre y salida.' },
];

export const LegalDocumentsSection = ({
  cases,
  items,
  onSave,
  onDelete,
}: {
  cases: LegalCase[];
  items: LegalDocumentDraft[];
  onSave: (d: LegalDocumentDraft) => void;
  onDelete: (id: string) => void;
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id || null);
  const [isCreating, setIsCreating] = useState(items.length === 0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [editableContent, setEditableContent] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    docType: 'Requerimiento Extrajudicial Formal (Burofax)',
    jurisdiction: 'Civil',
    caseId: '',
    courtOrPlace: 'Madrid',
    parties: '',
    facts: '',
    claimsOrTerms: '',
  });

  const selectedDoc = items.find((d) => d.id === selectedId) || null;

  const handleSelectTemplate = (tpl: (typeof TEMPLATES)[number]) => {
    setFormData((prev) => ({
      ...prev,
      docType: tpl.docType,
      jurisdiction: tpl.jurisdiction,
      claimsOrTerms: prev.claimsOrTerms || tpl.hint,
    }));
    setIsCreating(true);
    setSelectedId(null);
    setEditableContent(null);
  };

  const handleSelectCase = (caseId: string) => {
    const found = cases.find((c) => c.id === caseId);
    setFormData((prev) => ({
      ...prev,
      caseId,
      parties: found ? `${found.client} (Cliente) y contraparte` : prev.parties,
      facts: found ? `${found.title}: ${found.description}` : prev.facts,
    }));
  };

  const handleGenerate = async () => {
    if (!formData.parties.trim() || !formData.facts.trim()) {
      setError('Indica al menos las partes y los hechos o el objeto del documento.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await geminiService.generateLegalDocument(formData);
      const newDoc: LegalDocumentDraft = {
        id: crypto.randomUUID(),
        caseId: formData.caseId || undefined,
        docType: formData.docType,
        jurisdiction: formData.jurisdiction,
        title: res.title,
        parties: formData.parties,
        content: res.content,
        checklist: res.checklist || [],
        createdAt: Date.now(),
      };
      onSave(newDoc);
      setSelectedId(newDoc.id);
      setIsCreating(false);
      setEditableContent(null);
      setCheckedSteps({});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error generando el escrito.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeText = editableContent !== null ? editableContent : selectedDoc?.content || '';

  const handleCopy = () => {
    if (!activeText) return;
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadWord = () => {
    if (!selectedDoc) return;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${selectedDoc.title}</title><style>body{font-family:Georgia,serif;line-height:1.6;margin:40px;color:#1e293b}h1,h2,h3{color:#0f172a}</style></head><body><h1>${selectedDoc.title}</h1><pre style="white-space:pre-wrap;font-family:Georgia,serif">${activeText.replace(/</g, '&lt;')}</pre></body></html>`;
    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedDoc.title.toLowerCase().replace(/[^a-z0-9]+/gi, '_')}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-legal-earth-gray dark:text-slate-400">
            Productividad Legal · Redacción Instantánea
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Generador de Escritos y Contratos
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Redacta demandas, recursos, burofaxes, hojas de encargo y contratos mercantiles o civiles en segundos.
          </p>
        </div>
        <button
          onClick={() => {
            setIsCreating(true);
            setSelectedId(null);
            setEditableContent(null);
            setError(null);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-legal-earth-brown hover:bg-[#3a2a1e] text-legal-earth-beige text-sm font-bold transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
        >
          <Plus size={18} />
          <span>Nuevo Escrito</span>
        </button>
      </div>

      {/* Quick Template Selector */}
      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((tpl) => (
          <button
            key={tpl.label}
            onClick={() => handleSelectTemplate(tpl)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              isCreating && formData.docType === tpl.docType
                ? 'bg-legal-earth-brown text-legal-earth-beige border-legal-earth-brown'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-legal-earth-tan'
            }`}
          >
            {tpl.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Documents Sidebar */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[680px]">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Borradores Guardados ({items.length})
            </span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {items.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Aún no hay escritos guardados. Elige una plantilla arriba y genera el primero.
              </div>
            ) : (
              items.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => {
                    setSelectedId(doc.id);
                    setIsCreating(false);
                    setEditableContent(null);
                    setCheckedSteps({});
                  }}
                  className={`p-4 cursor-pointer transition-colors group ${
                    selectedId === doc.id && !isCreating
                      ? 'bg-amber-50/70 dark:bg-slate-800/80'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {doc.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                        {doc.jurisdiction} · {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(doc.id);
                        if (selectedId === doc.id) {
                          setSelectedId(null);
                          setIsCreating(true);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Eliminar borrador"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Main Form or Viewer */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          {isCreating ? (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Configurar Nuevo Escrito o Contrato
              </h2>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Tipo de Documento
                  </label>
                  <input
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                    value={formData.docType}
                    onChange={(e) => setFormData({ ...formData, docType: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Jurisdicción / Área
                  </label>
                  <select
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                    value={formData.jurisdiction}
                    onChange={(e) => setFormData({ ...formData, jurisdiction: e.target.value })}
                  >
                    <option value="Civil">Civil</option>
                    <option value="Mercantil">Mercantil / Societario</option>
                    <option value="Laboral">Laboral / Social</option>
                    <option value="Penal">Penal</option>
                    <option value="Contencioso-Administrativo">Contencioso-Administrativo</option>
                    <option value="Urbanismo e Inmobiliario">Urbanismo e Inmobiliario</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Vincular a Expediente (opcional)
                  </label>
                  <select
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                    value={formData.caseId}
                    onChange={(e) => handleSelectCase(e.target.value)}
                  >
                    <option value="">-- Sin vincular --</option>
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.client})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Juzgado / Ciudad / Fuero
                  </label>
                  <input
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                    placeholder="Ej: Juzgado de 1ª Instancia nº 4 de Madrid"
                    value={formData.courtOrPlace}
                    onChange={(e) => setFormData({ ...formData, courtOrPlace: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Partes Intervinientes
                </label>
                <input
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                  placeholder="Ej: D. Carlos Ruiz (arrendador) y Dña. Laura Gómez (arrendataria)"
                  value={formData.parties}
                  onChange={(e) => setFormData({ ...formData, parties: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Hechos, Antecedentes y Objeto
                </label>
                <textarea
                  rows={4}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                  placeholder="Describe brevemente los hechos, fechas relevantes, importes o el objeto del contrato..."
                  value={formData.facts}
                  onChange={(e) => setFormData({ ...formData, facts: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Peticiones, Cuantía o Cláusulas Clave
                </label>
                <textarea
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                  placeholder="Ej: Reclamación de 4.800 € más intereses legales y costas en plazo de 7 días..."
                  value={formData.claimsOrTerms}
                  onChange={(e) => setFormData({ ...formData, claimsOrTerms: e.target.value })}
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-legal-earth-brown hover:bg-[#3a2a1e] text-legal-earth-beige text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Wand2 size={18} />
                  <span>{isLoading ? 'Redactando escrito...' : 'Generar Documento Listo'}</span>
                </button>
              </div>
            </div>
          ) : selectedDoc ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {selectedDoc.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {selectedDoc.docType} · {selectedDoc.jurisdiction}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setEditableContent(editableContent === null ? selectedDoc.content : null)
                    }
                    className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {editableContent === null ? 'Editar Texto' : 'Vista Lectura'}
                  </button>
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                  <button
                    onClick={handleDownloadWord}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-legal-earth-brown text-legal-earth-beige hover:bg-[#3a2a1e] cursor-pointer"
                  >
                    <Download size={14} />
                    <span>Word (.doc)</span>
                  </button>
                  <button
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Printer size={14} />
                    <span>Imprimir</span>
                  </button>
                </div>
              </div>

              {editableContent !== null ? (
                <textarea
                  rows={16}
                  className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-serif text-slate-800 dark:text-slate-100 outline-none focus:border-legal-earth-tan leading-relaxed"
                  value={editableContent}
                  onChange={(e) => setEditableContent(e.target.value)}
                />
              ) : (
                <div className="p-6 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 max-h-[420px] overflow-y-auto markdown-body text-sm text-slate-800 dark:text-slate-200">
                  <ReactMarkdown>{activeText}</ReactMarkdown>
                </div>
              )}

              {selectedDoc.checklist.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-3">
                    Lista de Verificación antes de Presentar / Firmar
                  </h3>
                  <div className="space-y-2">
                    {selectedDoc.checklist.map((step, idx) => (
                      <button
                        key={idx}
                        onClick={() =>
                          setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="flex items-start gap-2.5 text-left w-full text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        {checkedSteps[idx] ? (
                          <CheckSquare size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square size={16} className="text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span className={checkedSteps[idx] ? 'line-through text-slate-400' : ''}>
                          {step}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-slate-400">
              <FileText size={32} className="mx-auto mb-3 opacity-40" />
              Selecciona un borrador o pulsa "Nuevo Escrito" para empezar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
