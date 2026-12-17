import React, { useState } from 'react';
import { BookOpen, Search, CheckSquare, Square, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { geminiService, LegalResearchResponse } from '../services/gemini';

const CHECKLISTS: Record<string, string[]> = {
  'Primera Visita Cliente': [
    'Identificación completa del cliente (DNI/NIE/CIF) y domicilio a efectos de notificaciones.',
    'Relato cronológico de hechos y recopilación de prueba documental, correos y WhatsApps.',
    'Comprobación de plazos de prescripción o caducidad de la acción.',
    'Firma de Hoja de Encargo Profesional, presupuesto y provisión de fondos.',
    'Firma de cláusula de Protección de Datos (RGPD / LOPDGDD) y prevención de blanqueo si aplica.',
  ],
  'Demanda Juicio Monitorio (LEC)': [
    'Verificar deuda dineraria, vencida, exigible y documentada (facturas, albaranes, burofax).',
    'Acreditar domicilio del deudor para competencia territorial (art. 813 LEC).',
    'Adjuntar copia de requerimiento previo o certificación de impago.',
    'Calcular cuantía exacta principal sin necesidad de abogado/procurador en petición inicial.',
  ],
  'Licitación Pública (LCSP)': [
    'Revisar Pliego de Cláusulas Administrativas Particulares (PCAP) y Prescripciones Técnicas (PPT).',
    'Preparar DEUC (Documento Europeo Único de Contratación) y declaraciones responsables.',
    'Acreditar solvencia económica, financiera y técnica exigida.',
    'Verificar fecha y hora límite en la Plataforma de Contratación y firma electrónica vigente.',
  ],
};

export const LegalKnowledgeSection = () => {
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('Civil y Mercantil');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LegalResearchResponse | null>(null);
  const [activeChecklist, setActiveChecklist] = useState('Primera Visita Cliente');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const handleSearch = async () => {
    if (!query.trim()) return;
    setError(null);
    setIsLoading(true);
    try {
      const res = await geminiService.legalResearch(query, area);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error consultando normativa.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-legal-earth-gray dark:text-slate-400">
          Base Jurídica Española · Consulta Ultrarrápida
        </p>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
          Legislación y Checklists Procesales
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Consulta artículos aplicables, criterios jurisprudenciales, plazos de prescripción y protocolos del despacho.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white outline-none"
            >
              <option value="Civil y Mercantil">Civil y Mercantil</option>
              <option value="Penal">Penal</option>
              <option value="Laboral">Laboral</option>
              <option value="Administrativo y LCSP">Administrativo y LCSP</option>
              <option value="Urbanismo y Arrendamientos">Urbanismo y Arrendamientos</option>
              <option value="Constitucional">Constitucional</option>
            </select>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Ej: Plazo para reclamar vicios ocultos en compraventa o desahucio por precario..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
            />
            <button
              onClick={handleSearch}
              disabled={isLoading || !query.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-legal-earth-brown text-legal-earth-beige text-sm font-bold hover:bg-[#3a2a1e] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              <Search size={16} />
              <span>{isLoading ? 'Buscando...' : 'Consultar'}</span>
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {result ? (
            <div className="space-y-5 pt-2">
              <div className="markdown-body text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                <ReactMarkdown>{result.answer}</ReactMarkdown>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Normativa y Artículos Aplicables
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {result.applicableLaws.map((law, i) => (
                      <li key={i}>{law}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Pasos Prácticos Recomendados
                  </h3>
                  <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-decimal pl-4">
                    {result.actionSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-900/10 border border-legal-earth-tan/30 text-xs text-slate-800 dark:text-slate-200">
                <strong>Plazos clave:</strong> {result.keyDeadlines}
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-sm">
              <BookOpen size={30} className="mx-auto mb-3 opacity-40" />
              Formula cualquier duda normativa o procesal para obtener artículos aplicables, plazos y pasos inmediatos.
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Checklists Rápidos del Despacho
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(CHECKLISTS).map((name) => (
              <button
                key={name}
                onClick={() => setActiveChecklist(name)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  activeChecklist === name
                    ? 'bg-legal-earth-brown text-legal-earth-beige'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            {CHECKLISTS[activeChecklist].map((item, idx) => {
              const key = `${activeChecklist}-${idx}`;
              const isChecked = !!checkedItems[key];
              return (
                <button
                  key={key}
                  onClick={() =>
                    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  className="flex items-start gap-2.5 text-left w-full text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {isChecked ? (
                    <CheckSquare size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Square size={16} className="text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span className={isChecked ? 'line-through text-slate-400' : ''}>{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
