import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Plus, Trash2, Receipt, Clock } from 'lucide-react';
import { LegalCase, LegalInvoice, TimeEntry } from '../types';

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TimeTrackingSection = ({
  cases,
  entries,
  onSaveEntry,
  onDeleteEntry,
  onMarkBilled,
  onCreateInvoice,
}: {
  cases: LegalCase[];
  entries: TimeEntry[];
  onSaveEntry: (entry: TimeEntry) => void;
  onDeleteEntry: (id: string) => void;
  onMarkBilled: (ids: string[]) => void;
  onCreateInvoice: (invoice: LegalInvoice) => void;
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [caseId, setCaseId] = useState('');
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [hourlyRate, setHourlyRate] = useState(120);
  const [billable, setBillable] = useState(true);
  const [manualMinutes, setManualMinutes] = useState(30);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const handleSelectCase = (id: string) => {
    setCaseId(id);
    const found = cases.find((c) => c.id === id);
    if (found) setClientName(found.client);
  };

  const saveDuration = (seconds: number) => {
    if (seconds <= 0) return;
    const entry: TimeEntry = {
      id: crypto.randomUUID(),
      caseId: caseId || undefined,
      clientName: clientName.trim() || 'Despacho / General',
      description: description.trim() || 'Actuación jurídica y estudio de expediente',
      durationSeconds: seconds,
      hourlyRate,
      billable,
      billed: false,
      date: new Date().toISOString().split('T')[0],
      createdAt: Date.now(),
    };
    onSaveEntry(entry);
    setElapsedSeconds(0);
    setIsRunning(false);
    setDescription('');
  };

  const unbilledEntries = entries.filter((e) => e.billable && !e.billed);
  const unbilledTotal = unbilledEntries.reduce(
    (acc, e) => acc + (e.durationSeconds / 3600) * e.hourlyRate,
    0
  );

  const handleBillSelected = () => {
    const targets =
      selectedIds.length > 0
        ? entries.filter((e) => selectedIds.includes(e.id) && e.billable && !e.billed)
        : unbilledEntries;
    if (targets.length === 0) return;

    const invoiceItems = targets.map((t) => {
      const hours = Number((t.durationSeconds / 3600).toFixed(2));
      const amount = Number((hours * t.hourlyRate).toFixed(2));
      return {
        description: `${t.description} (${hours}h @ ${t.hourlyRate}€/h)`,
        amount,
      };
    });

    const total = invoiceItems.reduce((sum, i) => sum + i.amount, 0);
    onCreateInvoice({
      id: crypto.randomUUID(),
      caseId: targets[0].caseId || '',
      clientName: targets[0].clientName,
      amount: Number(total.toFixed(2)),
      status: 'pendiente',
      date: new Date().toISOString().split('T')[0],
      items: invoiceItems,
    });
    onMarkBilled(targets.map((t) => t.id));
    setSelectedIds([]);
    setFeedback(`Factura creada por ${total.toFixed(2)} € con ${targets.length} partes de horas.`);
    setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-legal-earth-gray dark:text-slate-400">
            Partes de Trabajo · Conversión Directa a Factura
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Control de Horas y Minutación
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Registra el tiempo dedicado a cada expediente en vivo o manualmente y factura en 1 clic.
          </p>
        </div>

        <button
          onClick={handleBillSelected}
          disabled={unbilledEntries.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-legal-earth-brown hover:bg-[#3a2a1e] text-legal-earth-beige text-sm font-bold transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Receipt size={18} />
          <span>
            Facturar {selectedIds.length > 0 ? `(${selectedIds.length})` : `Pendientes (${unbilledTotal.toFixed(2)} €)`}
          </span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
          {feedback}
        </div>
      )}

      {/* Stopwatch + Quick Entry */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex items-center gap-4 bg-legal-earth-brown text-legal-earth-beige px-5 py-3.5 rounded-xl shrink-0">
            <Clock size={22} className="text-legal-earth-tan" />
            <span className="text-2xl font-mono font-bold tabular-nums tracking-wider">
              {formatDuration(elapsedSeconds)}
            </span>
            <div className="flex items-center gap-1.5 ml-2">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className="p-2 rounded-lg bg-legal-earth-tan text-legal-earth-brown hover:opacity-90 cursor-pointer"
                title={isRunning ? 'Pausar' : 'Iniciar'}
              >
                {isRunning ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                onClick={() => saveDuration(elapsedSeconds)}
                disabled={elapsedSeconds === 0}
                className="p-2 rounded-lg bg-white/15 text-white hover:bg-white/25 disabled:opacity-40 cursor-pointer"
                title="Guardar tiempo"
              >
                <Square size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 flex-1">
            <select
              value={caseId}
              onChange={(e) => handleSelectCase(e.target.value)}
              className="px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
            >
              <option value="">Expediente (opcional)</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <input
              placeholder="Cliente"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
            />
            <input
              placeholder="Actuación (ej: Redacción demanda)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="sm:col-span-2 px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300">
              <span>Tarifa (€/h):</span>
              <input
                type="number"
                min={0}
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
                className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-slate-900 dark:text-white"
              />
            </label>
            <label className="flex items-center gap-2 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={billable}
                onChange={(e) => setBillable(e.target.checked)}
                className="rounded"
              />
              <span>Facturable</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min={5}
              step={5}
              value={manualMinutes}
              onChange={(e) => setManualMinutes(Number(e.target.value) || 15)}
              className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
            />
            <span className="text-xs text-slate-500">min</span>
            <button
              onClick={() => saveDuration(manualMinutes * 60)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
            >
              <Plus size={14} />
              <span>Añadir Parte Manual</span>
            </button>
          </div>
        </div>
      </div>

      {/* Entries Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5 w-8"></th>
                <th className="p-3.5 font-bold">Fecha</th>
                <th className="p-3.5 font-bold">Cliente</th>
                <th className="p-3.5 font-bold">Actuación</th>
                <th className="p-3.5 font-bold text-right">Duración</th>
                <th className="p-3.5 font-bold text-right">Importe</th>
                <th className="p-3.5 font-bold">Estado</th>
                <th className="p-3.5 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-400">
                    No hay partes de horas registrados todavía.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => {
                  const total = (entry.durationSeconds / 3600) * entry.hourlyRate;
                  const canSelect = entry.billable && !entry.billed;
                  return (
                    <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3.5">
                        {canSelect && (
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(entry.id)}
                            onChange={(e) =>
                              setSelectedIds((prev) =>
                                e.target.checked
                                  ? [...prev, entry.id]
                                  : prev.filter((id) => id !== entry.id)
                              )
                            }
                          />
                        )}
                      </td>
                      <td className="p-3.5 font-mono tabular-nums text-slate-500">{entry.date}</td>
                      <td className="p-3.5 font-semibold text-slate-900 dark:text-white">
                        {entry.clientName}
                      </td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-300">{entry.description}</td>
                      <td className="p-3.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {formatDuration(entry.durationSeconds)}
                      </td>
                      <td className="p-3.5 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {entry.billable ? `${total.toFixed(2)} €` : 'No facturable'}
                      </td>
                      <td className="p-3.5 font-semibold">
                        {entry.billed ? (
                          <span className="text-emerald-600 dark:text-emerald-400">Facturado</span>
                        ) : entry.billable ? (
                          <span className="text-amber-600 dark:text-amber-400">Pendiente</span>
                        ) : (
                          <span className="text-slate-400">Interno</span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => onDeleteEntry(entry.id)}
                          className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
