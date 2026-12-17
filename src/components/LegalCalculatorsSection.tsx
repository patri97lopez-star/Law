import React, { useState } from 'react';
import { CalendarPlus, Calculator, Receipt, Scale } from 'lucide-react';
import { LegalEvent, LegalInvoice } from '../types';

function addDays(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6;
}

function formatDateYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeDeadline(
  notificationDateStr: string,
  daysCount: number,
  mode: 'judicial_habiles' | 'admin_habiles' | 'naturales'
): { deadline: Date; graceDay: Date | null } {
  const [y, m, d] = notificationDateStr.split('-').map(Number);
  let cursor = new Date(y, (m || 1) - 1, d || 1);

  if (mode === 'naturales') {
    cursor = addDays(cursor, daysCount);
    return { deadline: cursor, graceDay: null };
  }

  let counted = 0;
  while (counted < daysCount) {
    cursor = addDays(cursor, 1);
    const isAugust = cursor.getMonth() === 7;
    if (isWeekend(cursor)) continue;
    if (mode === 'judicial_habiles' && isAugust) continue;
    counted++;
  }

  // Día de gracia art. 135.5 LEC (día hábil siguiente hasta las 15:00h)
  let grace: Date | null = null;
  if (mode === 'judicial_habiles') {
    grace = addDays(cursor, 1);
    while (isWeekend(grace) || grace.getMonth() === 7) {
      grace = addDays(grace, 1);
    }
  }

  return { deadline: cursor, graceDay: grace };
}

export const LegalCalculatorsSection = ({
  onCreateEvent,
  onCreateInvoice,
}: {
  onCreateEvent: (e: LegalEvent) => void;
  onCreateInvoice: (i: LegalInvoice) => void;
}) => {
  const [tab, setTab] = useState<'deadlines' | 'fees' | 'interest'>('deadlines');
  const [feedback, setFeedback] = useState<string | null>(null);

  // 1. Plazos Procesales
  const [notifDate, setNotifDate] = useState(new Date().toISOString().split('T')[0]);
  const [daysCount, setDaysCount] = useState(20);
  const [deadlineMode, setDeadlineMode] = useState<'judicial_habiles' | 'admin_habiles' | 'naturales'>('judicial_habiles');
  const [deadlineTitle, setDeadlineTitle] = useState('Vencimiento plazo contestación / recurso');

  const { deadline, graceDay } = computeDeadline(notifDate, Math.max(1, daysCount), deadlineMode);

  // 2. Honorarios / IVA / IRPF
  const [baseFees, setBaseFees] = useState(1200);
  const [retainer, setRetainer] = useState(300);
  const [ivaRate, setIvaRate] = useState(21);
  const [irpfRate, setIrpfRate] = useState(15);
  const [feeClient, setFeeClient] = useState('Cliente Particular / Empresa');
  const [feeConcept, setFeeConcept] = useState('Honorarios profesionales asistencia jurídica');

  const ivaAmount = (baseFees * ivaRate) / 100;
  const irpfAmount = (baseFees * irpfRate) / 100;
  const totalInvoice = baseFees + ivaAmount - irpfAmount;
  const pendingAfterRetainer = Math.max(0, totalInvoice - retainer);

  // 3. Intereses y Despido
  const [principal, setPrincipal] = useState(10000);
  const [interestRate, setInterestRate] = useState(3.25);
  const [interestStart, setInterestStart] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return formatDateYMD(d);
  });
  const [interestEnd, setInterestEnd] = useState(formatDateYMD(new Date()));

  const startMs = new Date(interestStart).getTime();
  const endMs = new Date(interestEnd).getTime();
  const diffDays = Math.max(0, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)));
  const accruedInterest = (principal * (interestRate / 100) * diffDays) / 365;

  // Despido laboral
  const [annualSalary, setAnnualSalary] = useState(30000);
  const [hireDate, setHireDate] = useState('2021-03-01');
  const [dismissalDate, setDismissalDate] = useState(formatDateYMD(new Date()));
  const [dismissalType, setDismissalType] = useState<'improcedente' | 'objetivo'>('improcedente');

  const workedDays = Math.max(
    0,
    Math.round((new Date(dismissalDate).getTime() - new Date(hireDate).getTime()) / (1000 * 60 * 60 * 24))
  );
  const workedMonths = workedDays / 30.4375;
  const dailySalary = annualSalary / 365;
  const daysPerYear = dismissalType === 'improcedente' ? 33 : 20;
  const maxMonths = dismissalType === 'improcedente' ? 24 : 12;
  const rawSeverance = (workedMonths / 12) * daysPerYear * dailySalary;
  const cappedSeverance = Math.min(rawSeverance, (maxMonths / 12) * annualSalary);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-legal-earth-gray dark:text-slate-400">
            Cálculo Instantáneo · Precisión Procesal y Fiscal
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Calculadoras Legales del Despacho
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Calcula vencimientos procesales (LEC), honorarios con IVA/IRPF, intereses de demora e indemnizaciones laborales.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          {[
            { id: 'deadlines', label: 'Plazos Procesales' },
            { id: 'fees', label: 'Honorarios IVA/IRPF' },
            { id: 'interest', label: 'Intereses y Despido' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id
                  ? 'bg-legal-earth-brown text-legal-earth-beige shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
          {feedback}
        </div>
      )}

      {tab === 'deadlines' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator size={18} className="text-legal-earth-tan" />
              Cómputo de Plazos (LEC / Ley 39/2015)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Fecha de Notificación / Inicio
                </label>
                <input
                  type="date"
                  value={notifDate}
                  onChange={(e) => setNotifDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Duración del Plazo (días)
                </label>
                <input
                  type="number"
                  min={1}
                  value={daysCount}
                  onChange={(e) => setDaysCount(Number(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: '3 días (Reposición Penal)', days: 3 },
                { label: '5 días (Reposición LEC)', days: 5 },
                { label: '10 días (Juicio Verbal)', days: 10 },
                { label: '20 días (Ordinario / Apelación)', days: 20 },
                { label: '30 días (Recurso Admin.)', days: 30 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => setDaysCount(preset.days)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-legal-earth-tan text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Régimen de Cómputo
              </label>
              <select
                value={deadlineMode}
                onChange={(e) => setDeadlineMode(e.target.value as typeof deadlineMode)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
              >
                <option value="judicial_habiles">Días hábiles judiciales (LEC art. 130: excluye sábados, domingos y agosto)</option>
                <option value="admin_habiles">Días hábiles administrativos (Ley 39/2015: excluye sábados y domingos)</option>
                <option value="naturales">Días naturales (incluye fines de semana y agosto)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Concepto para la Agenda
              </label>
              <input
                value={deadlineTitle}
                onChange={(e) => setDeadlineTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-legal-earth-tan"
              />
            </div>
          </div>

          <div className="lg:col-span-5 bg-legal-earth-brown text-legal-earth-beige rounded-xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-legal-earth-tan">
                  Último Día de Plazo
                </p>
                <p className="text-3xl font-bold font-mono tabular-nums mt-2">
                  {deadline.toLocaleDateString('es-ES', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>

              {graceDay && (
                <div className="p-4 rounded-xl bg-white/10 space-y-1">
                  <p className="text-xs font-bold text-legal-earth-tan">
                    Día de Gracia (Art. 135.5 LEC · hasta las 15:00h)
                  </p>
                  <p className="text-lg font-bold font-mono tabular-nums">
                    {graceDay.toLocaleDateString('es-ES', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              )}

              <p className="text-xs text-legal-earth-beige/75 leading-relaxed">
                Nota práctica: verifica festivos locales o autonómicos aplicables a la sede del órgano judicial.
              </p>
            </div>

            <button
              onClick={() => {
                onCreateEvent({
                  id: crypto.randomUUID(),
                  title: deadlineTitle || `Vencimiento (${daysCount} días)`,
                  date: formatDateYMD(deadline),
                  time: '09:00',
                  type: 'Judicial',
                  description: `Calculado desde ${notifDate} (${daysCount} días).${
                    graceDay ? ` Día de gracia art. 135 LEC: ${formatDateYMD(graceDay)} hasta las 15:00h.` : ''
                  }`,
                  createdAt: Date.now(),
                });
                showToast('Vencimiento añadido a Agenda y Plazos.');
              }}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-legal-earth-tan text-legal-earth-brown font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <CalendarPlus size={18} />
              <span>Añadir Vencimiento a Agenda</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'fees' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Receipt size={18} className="text-legal-earth-tan" />
              Desglose Fiscal de Honorarios (IVA e IRPF)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Honorarios Base (€)
                </label>
                <input
                  type="number"
                  min={0}
                  value={baseFees}
                  onChange={(e) => setBaseFees(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Provisión de Fondos Recibida (€)
                </label>
                <input
                  type="number"
                  min={0}
                  value={retainer}
                  onChange={(e) => setRetainer(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  IVA Aplicable
                </label>
                <select
                  value={ivaRate}
                  onChange={(e) => setIvaRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none"
                >
                  <option value={21}>21% (General España)</option>
                  <option value={0}>0% (Exento / Intracomunitario)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Retención IRPF
                </label>
                <select
                  value={irpfRate}
                  onChange={(e) => setIrpfRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none"
                >
                  <option value={15}>15% (Cliente Empresa / Profesional)</option>
                  <option value={7}>7% (Nuevo Colegiado primeros 3 años)</option>
                  <option value={0}>0% (Cliente Particular o Sociedad)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Cliente para Factura
                </label>
                <input
                  value={feeClient}
                  onChange={(e) => setFeeClient(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Concepto
                </label>
                <input
                  value={feeConcept}
                  onChange={(e) => setFeeConcept(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-legal-earth-brown text-legal-earth-beige rounded-xl p-6 flex flex-col justify-between">
            <div className="space-y-3 text-sm font-mono tabular-nums">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span>Base Imponible</span>
                <span>{baseFees.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span>+ IVA ({ivaRate}%)</span>
                <span>{ivaAmount.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span>- IRPF ({irpfRate}%)</span>
                <span>-{irpfAmount.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between py-2 text-lg font-bold text-legal-earth-tan">
                <span>Total Factura</span>
                <span>{totalInvoice.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between py-2 text-xs text-legal-earth-beige/80">
                <span>A cobrar tras provisión ({retainer.toFixed(2)} €)</span>
                <span className="font-bold">{pendingAfterRetainer.toFixed(2)} €</span>
              </div>
            </div>

            <button
              onClick={() => {
                onCreateInvoice({
                  id: crypto.randomUUID(),
                  caseId: '',
                  clientName: feeClient || 'Cliente',
                  amount: Number(totalInvoice.toFixed(2)),
                  status: 'pendiente',
                  date: formatDateYMD(new Date()),
                  items: [
                    { description: feeConcept || 'Honorarios profesionales', amount: baseFees },
                    ...(ivaAmount > 0 ? [{ description: `IVA (${ivaRate}%)`, amount: Number(ivaAmount.toFixed(2)) }] : []),
                    ...(irpfAmount > 0 ? [{ description: `Retención IRPF (-${irpfRate}%)`, amount: Number((-irpfAmount).toFixed(2)) }] : []),
                  ],
                });
                showToast('Factura generada en la sección de Facturación.');
              }}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-legal-earth-tan text-legal-earth-brown font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Receipt size={18} />
              <span>Crear Factura Directa</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'interest' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Scale size={18} className="text-legal-earth-tan" />
              Calculadora de Intereses Legales / Mora
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Principal Reclamado (€)
                </label>
                <input
                  type="number"
                  value={principal}
                  onChange={(e) => setPrincipal(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Tipo Anual (%)
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={() => setInterestRate(3.25)} className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer">
                3,25% Legal
              </button>
              <button onClick={() => setInterestRate(5.25)} className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer">
                5,25% Mora Procesal (Art. 576 LEC)
              </button>
              <button onClick={() => setInterestRate(12)} className="px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer">
                12% Mora Comercial
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Fecha Inicio
                </label>
                <input
                  type="date"
                  value={interestStart}
                  onChange={(e) => setInterestStart(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Fecha Fin
                </label>
                <input
                  type="date"
                  value={interestEnd}
                  onChange={(e) => setInterestEnd(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between font-mono tabular-nums">
              <div>
                <p className="text-xs text-slate-500">Intereses ({diffDays} días)</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{accruedInterest.toFixed(2)} €</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Total Principal + Intereses</p>
                <p className="text-xl font-bold text-legal-earth-brown dark:text-legal-earth-tan">
                  {(principal + accruedInterest).toFixed(2)} €
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Calculadora de Indemnización por Despido
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Salario Bruto Anual (€)
                </label>
                <input
                  type="number"
                  value={annualSalary}
                  onChange={(e) => setAnnualSalary(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Modalidad
                </label>
                <select
                  value={dismissalType}
                  onChange={(e) => setDismissalType(e.target.value as typeof dismissalType)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                >
                  <option value="improcedente">Improcedente (33 días/año · tope 24m)</option>
                  <option value="objetivo">Objetivo / ETOP (20 días/año · tope 12m)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Fecha de Alta
                </label>
                <input
                  type="date"
                  value={hireDate}
                  onChange={(e) => setHireDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Fecha de Efectos Despido
                </label>
                <input
                  type="date"
                  value={dismissalDate}
                  onChange={(e) => setDismissalDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between font-mono tabular-nums">
              <div>
                <p className="text-xs text-slate-500">Salario Día / Antigüedad</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {dailySalary.toFixed(2)} €/día · {(workedMonths / 12).toFixed(2)} años
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Indemnización Estimada</p>
                <p className="text-xl font-bold text-legal-earth-brown dark:text-legal-earth-tan">
                  {cappedSeverance.toFixed(2)} €
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
