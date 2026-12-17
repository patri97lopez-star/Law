import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Mail, 
  FileText, 
  Gavel, 
  ClipboardList, 
  Clock, 
  AlertCircle,
  Plus,
  Trash2,
  ChevronRight,
  Save,
  Wand2,
  Download,
  Search,
  Briefcase,
  Receipt,
  Users,
  Settings,
  MoreVertical,
  CheckCircle2,
  Calendar as CalendarIcon,
  Filter,
  FileCheck,
  TrendingUp,
  DollarSign,
  ArrowLeft,
  Sun,
  Moon,
  Volume2,
  Bell,
  RefreshCw,
  X,
  User,
  Play,
  Pause,
  CalendarClock,
  AlertTriangle,
  Phone,
  MapPin,
  UserPlus,
  IdCard,
  Check,
  MessageSquare,
  Send,
  Minus,
  Bot,
  ShieldCheck,
  Info,
  HelpCircle,
  Lock,
  Scale,
  Shield,
  ShieldAlert,
  Calculator,
  BookOpen,
  Timer,
  Maximize2,
  Minimize2,
  ExternalLink,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Section, LegalEmail, CourtMinute, Tender, AppState, LegalCase, LegalInvoice, LegalEvent, LegalActivity, BillingAutomation, Client, TenderDocument } from './types';
import { geminiService, ChatSource } from './services/gemini';
import { LegalDocumentsSection } from './components/LegalDocumentsSection';
import { ContractReviewerSection } from './components/ContractReviewerSection';
import { LegalCalculatorsSection } from './components/LegalCalculatorsSection';
import { LegalKnowledgeSection } from './components/LegalKnowledgeSection';
import { TimeTrackingSection } from './components/TimeTrackingSection';

// --- Shared Components ---

const Card = ({ children, className = "", style, onClick }: { children: React.ReactNode, className?: string, style?: React.CSSProperties, onClick?: () => void }) => (
  <div 
    onClick={onClick}
    className={`bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden ${className}`}
    style={style}
  >
    {children}
  </div>
);

// --- Toast Notification Helper (avoids window.alert inside iframe) ---
const emitToast = (message: string, tone: 'error' | 'success' = 'error') => {
  window.dispatchEvent(new CustomEvent('leyflow-toast', { detail: { message, tone } }));
};

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = "", 
  disabled = false,
  type = 'button'
}: { 
  children: React.ReactNode, 
  onClick?: () => void, 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'accent', 
  className?: string,
  disabled?: boolean,
  type?: 'button' | 'submit'
}) => {
  const variants = {
    primary: 'bg-legal-brand text-white hover:bg-blue-700 shadow-sm shadow-blue-200',
    accent: 'bg-legal-gold text-white hover:opacity-90',
    secondary: 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700',
    danger: 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100',
    ghost: 'bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
  };

  return (
    <button 
      type={type}
      onClick={onClick} 
      disabled={disabled}
      className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Header = ({ title, description, badge }: { title: string, description: string, badge?: string }) => (
  <div className="mb-8">
    <div className="flex items-center gap-3 mb-1">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{title}</h1>
      {badge && <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-[10px] uppercase font-black px-2 py-0.5 rounded-full">{badge}</span>}
    </div>
    <p className="text-slate-500 dark:text-slate-400 max-w-2xl">{description}</p>
  </div>
);

const Badge = ({ children, color = 'blue' }: { children: React.ReactNode, color?: 'blue' | 'amber' | 'red' | 'green' | 'slate' | 'purple' }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-700',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-700',
    green: 'bg-emerald-100 text-emerald-700',
    purple: 'bg-purple-100 text-purple-700',
    slate: 'bg-slate-100 text-slate-700'
  }
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${colors[color]}`}>{children}</span>;
}

// --- Section Components ---

const DashboardCalendar = ({ events, onDateClick }: { events: LegalEvent[], onDateClick: (date: string) => void }) => {
  const currentDate = new Date();
  const yr = currentDate.getFullYear();
  const mo = currentDate.getMonth();
  
  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();
  
  const numDays = daysInMonth(mo, yr);
  const startDay = firstDayOfMonth(mo, yr);
  const days = [];
  for (let i = 0; i < startDay; i++) days.push(null);
  for (let i = 1; i <= numDays; i++) days.push(i);

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === mo && today.getFullYear() === yr;
  };

  const hasEvents = (day: number) => {
    const dateStr = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.some(e => e.date === dateStr);
  };

  return (
    <div className="p-4 bg-white">
      <div className="grid grid-cols-7 gap-1 text-center">
        {['D', 'L', 'M', 'X', 'J', 'V', 'S'].map(d => (
          <div key={d} className="text-[10px] font-black text-slate-400 mb-2">{d}</div>
        ))}
        {days.map((day, i) => (
          <div 
            key={i} 
            onClick={() => day && onDateClick(`${yr}-${String(mo + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`)}
            className={`aspect-square flex items-center justify-center text-xs font-bold rounded-lg cursor-pointer transition-all relative ${
              day ? 'hover:bg-blue-50 text-slate-700' : 'opacity-0 pointer-events-none'
            } ${isToday(day || 0) ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : ''}`}
          >
            {day}
            {day && hasEvents(day) && !isToday(day) && (
              <div className="absolute bottom-1 w-1 h-1 bg-blue-600 rounded-full" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const WelcomeSection = ({ setActiveSection }: { setActiveSection: (s: Section) => void }) => (
  <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden bg-[#faf7f4] dark:bg-[#0c0a09] px-6 transition-colors">
    {/* Subtle Warm Earth-Tone Glow */}
    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-legal-earth-tan/20 dark:bg-legal-earth-brown/20 rounded-full blur-[120px] pointer-events-none" />
    <div className="absolute bottom-0 right-1/4 w-[380px] h-[380px] bg-legal-earth-beige/60 dark:bg-legal-earth-brown/10 rounded-full blur-[100px] pointer-events-none" />

    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex flex-col items-center text-center max-w-md"
    >
      <div className="w-20 h-20 bg-legal-earth-brown rounded-2xl flex items-center justify-center shadow-2xl shadow-amber-950/20 border border-legal-earth-tan/30 mb-8 transform -rotate-3">
        <Scale size={40} className="text-legal-earth-tan" />
      </div>

      <h1 className="text-6xl sm:text-7xl font-display font-bold text-legal-earth-brown dark:text-legal-earth-beige tracking-tight mb-12">
        LeyFlow
      </h1>

      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setActiveSection('dashboard')}
        className="group relative inline-flex items-center gap-4 bg-legal-earth-brown hover:bg-[#3a2a1e] dark:bg-legal-earth-tan dark:hover:bg-[#b58f6b] text-legal-earth-beige dark:text-legal-earth-brown px-14 py-5 rounded-2xl font-black text-base uppercase tracking-[0.25em] transition-all shadow-2xl shadow-amber-950/20 cursor-pointer"
      >
        <span>Start</span>
        <ChevronRight size={20} className="transition-transform duration-300 group-hover:translate-x-1" />
      </motion.button>
    </motion.div>
  </div>
);

const Dashboard = ({ state, setActiveSection }: { state: AppState, setActiveSection: (s: Section) => void }) => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const openCases = state.cases.filter(c => c.status === 'abierto').length;
  const pendingInvoices = state.invoices.filter(i => i.status === 'pendiente').length;
  const pendingEmails = state.emails.filter(e => !e.draftResponse).length;
  const unbilledSeconds = (state.timeEntries || [])
    .filter(t => t.billable && !t.billed)
    .reduce((acc, t) => acc + t.durationSeconds, 0);
  const unbilledHoursLabel = `${(unbilledSeconds / 3600).toFixed(1)}h`;
  const docsAndReviews = (state.documents?.length || 0) + (state.contractReviews?.length || 0);

  const totalInvoiced = state.invoices
    .filter(i => i.status === 'pagada')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const today = new Date();
  const nextWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7);
  const upcomingDeadlines = state.events
    .filter(ev => {
      const evDate = new Date(`${ev.date}T${ev.time || '00:00'}`);
      return evDate >= new Date(today.getFullYear(), today.getMonth(), today.getDate()) && evDate <= nextWeek;
    })
    .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());

  const pendingClientTasks = state.clients.flatMap(client =>
    (client.pendingTasks || [])
      .filter(t => !t.completed)
      .map(t => ({ clientName: client.name, text: t.text }))
  );

  const quickActions: { section: Section; label: string; sub: string; icon: any }[] = [
    { section: 'documents', label: 'Escrito IA', sub: 'Demanda, burofax o contrato', icon: FileText },
    { section: 'contracts', label: 'Revisar Contrato', sub: 'Detectar cláusulas abusivas', icon: ShieldAlert },
    { section: 'tenders', label: 'Licitación LCSP', sub: 'Pliegos y anexos rápidos', icon: ClipboardList },
    { section: 'calculators', label: 'Calcular Plazos', sub: 'LEC, día de gracia e IVA/IRPF', icon: Calculator },
    { section: 'timetracking', label: 'Control Horario', sub: 'Cronómetro facturable', icon: Timer },
    { section: 'knowledge', label: 'Legislación', sub: 'Códigos, jurisprudencia y BOE', icon: BookOpen },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Header 
        title="Escritorio de Gestión" 
        badge="En línea"
        description="Panel de control integral para la gestión avanzada de su despacho." 
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <Card onClick={() => setActiveSection('cases')} className="p-5 flex flex-col justify-between cursor-pointer hover:border-legal-earth-tan transition-colors">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg"><Briefcase size={20} /></div>
            <TrendingUp size={16} className="text-emerald-500" />
          </div>
          <div className="mt-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Expedientes Activos</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">{openCases}</h3>
          </div>
        </Card>
        
        <Card onClick={() => setActiveSection('billing')} className="p-5 flex flex-col justify-between cursor-pointer hover:border-legal-earth-tan transition-colors">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg"><Receipt size={20} /></div>
            <AlertCircle size={16} className="text-amber-500" />
          </div>
          <div className="mt-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Facturas Pendientes</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">{pendingInvoices}</h3>
          </div>
        </Card>

        <Card onClick={() => setActiveSection('timetracking')} className="p-5 flex flex-col justify-between cursor-pointer hover:border-legal-earth-tan transition-colors">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg"><Timer size={20} /></div>
            <Clock size={16} className="text-emerald-400" />
          </div>
          <div className="mt-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Horas Sin Facturar</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">{unbilledHoursLabel}</h3>
          </div>
        </Card>

        <Card onClick={() => setActiveSection('documents')} className="p-5 flex flex-col justify-between cursor-pointer hover:border-legal-earth-tan transition-colors">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg"><FileText size={20} /></div>
            <span className="text-[10px] font-black text-slate-400">{pendingEmails} correos</span>
          </div>
          <div className="mt-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Escritos & Contratos</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">{docsAndReviews}</h3>
          </div>
        </Card>

        <Card onClick={() => setActiveSection('billing')} className="p-5 flex flex-col justify-between bg-legal-earth-brown dark:bg-slate-800 text-white shadow-lg shadow-slate-200 dark:shadow-none cursor-pointer">
          <div className="flex justify-between items-start">
            <div className="p-2 bg-white/10 text-legal-earth-beige rounded-lg"><DollarSign size={20} /></div>
            <CheckCircle2 size={16} className="text-legal-earth-tan" />
          </div>
          <div className="mt-4">
            <p className="text-xs text-legal-earth-beige/80 font-bold uppercase tracking-wider">Recaudado</p>
            <h3 className="text-3xl font-black text-white">{totalInvoiced.toLocaleString()}€</h3>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Accesos Rápidos del Despacho</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.section}
                onClick={() => setActiveSection(qa.section)}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-legal-earth-tan hover:bg-legal-earth-beige/20 dark:hover:bg-slate-800 text-left transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-legal-earth-beige/60 dark:bg-amber-900/20 text-legal-earth-brown dark:text-legal-earth-tan flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                  <Icon size={16} />
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{qa.label}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 line-clamp-1">{qa.sub}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
            <h2 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
              <CalendarIcon size={17} className="text-legal-earth-brown dark:text-legal-earth-tan" />
              Vencimientos (7 días)
            </h2>
            <div className="flex gap-2">
              <div className="bg-slate-200/50 dark:bg-slate-800 p-1 rounded-lg flex border border-slate-200 dark:border-slate-700">
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-1 rounded-md transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow-sm text-legal-earth-brown dark:text-legal-earth-tan' : 'text-slate-400'}`}
                >
                  <BarChart3 size={14} />
                </button>
                <button 
                  onClick={() => setViewMode('calendar')}
                  className={`p-1 rounded-md transition-all ${viewMode === 'calendar' ? 'bg-white dark:bg-slate-700 shadow-sm text-legal-earth-brown dark:text-legal-earth-tan' : 'text-slate-400'}`}
                >
                  <Search size={14} />
                </button>
              </div>
              <Button variant="ghost" className="text-xs" onClick={() => setActiveSection('calendar')}>Ver</Button>
            </div>
          </div>
          <div className="min-h-[260px]">
            {viewMode === 'calendar' ? (
              <DashboardCalendar 
                events={state.events} 
                onDateClick={() => setActiveSection('calendar')} 
              />
            ) : (
              <div className="p-2">
                <div className="space-y-1">
                  {upcomingDeadlines.length > 0 ? (
                    upcomingDeadlines.slice(0, 5).map((ev, i) => (
                      <div key={i} className="flex p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors group cursor-pointer" onClick={() => setActiveSection('calendar')}>
                        <div className="w-20 text-xs font-bold text-legal-earth-brown dark:text-legal-earth-tan shrink-0">
                          {ev.date.slice(5)} · {ev.time}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">{ev.title}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{ev.type}</p>
                        </div>
                        <ChevronRight size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    ))
                  ) : (
                    <div className="p-10 text-center text-slate-400 text-xs italic">
                      No hay vencimientos en los próximos 7 días.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
            <h2 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
              <Users size={17} className="text-amber-600 dark:text-amber-400" />
              Tareas de Clientes
            </h2>
            <Button variant="ghost" className="text-xs" onClick={() => setActiveSection('clients')}>Ver</Button>
          </div>
          <div className="p-4 space-y-2 max-h-[280px] overflow-y-auto">
            {pendingClientTasks.length > 0 ? (
              pendingClientTasks.slice(0, 6).map((task, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveSection('clients')}
                  className="p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/50 hover:bg-legal-earth-beige/30 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{task.text}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 uppercase font-bold">{task.clientName}</p>
                </div>
              ))
            ) : (
              <div className="p-10 text-center text-slate-400 text-xs italic">
                Sin tareas pendientes de clientes.
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
            <h2 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
              <TrendingUp size={17} className="text-emerald-600" />
              Actividad Reciente
            </h2>
            <Button variant="ghost" className="text-xs" onClick={() => setActiveSection('activity')}>Ver</Button>
          </div>
          <div className="p-5">
            <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-3 space-y-6 pl-5 pb-2">
              {state.history.length > 0 ? (
                state.history.slice(0, 5).map((act, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[27px] top-1 w-3 h-3 bg-white dark:bg-slate-900 border-2 border-legal-earth-tan rounded-full" />
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-tight">{act.text}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                      {new Date(act.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-400 italic py-4">No hay actividad reciente.</div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </motion.div>
  );
};

const CasesSection = ({ state, items, onSave, onDelete }: { state: AppState, items: LegalCase[], onSave: (c: LegalCase) => void, onDelete: (id: string) => void }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [caseFilter, setCaseFilter] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<{strategy: string, risks: string[], recommendedArticles: string[]} | null>(null);

  const selectedItem = items.find(i => i.id === selectedId);

  const [formData, setFormData] = useState({
    title: '',
    client: '',
    category: 'Civil',
    description: '',
    status: 'abierto' as LegalCase['status']
  });

  const handleCreate = async () => {
    if (!formData.title || !formData.description) return;
    setIsLoading(true);
    try {
      const result = await geminiService.processCaseAnalysis(formData.title, formData.description);
      const newItem: LegalCase = {
        id: crypto.randomUUID(),
        ...formData,
        createdAt: Date.now()
      };
      onSave(newItem);
      setIsAdding(false);
      setSelectedId(newItem.id);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
      emitToast('Error analizando el expediente. Verifica la conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex justify-between items-center">
        <Header 
          title="Gestión de Expedientes" 
          badge="IA Estratega"
          description="Centralice toda la información de sus clientes y obtenga estrategias jurídicas sugeridas por IA." 
        />
        <Button onClick={() => { setIsAdding(true); setSelectedId(null); setAnalysis(null); }}>
          <Plus size={20} /> Nuevo Expediente
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
        <Card className="lg:col-span-1 flex flex-col">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={caseFilter}
                  onChange={e => setCaseFilter(e.target.value)}
                  placeholder="Filtrar por expediente, cliente o materia..."
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-legal-earth-tan outline-none dark:text-white"
                />
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {items
              .filter(item => {
                if (!caseFilter.trim()) return true;
                const q = caseFilter.toLowerCase();
                return item.title.toLowerCase().includes(q) || item.client.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
              })
              .map(item => (
              <button 
                key={item.id} 
                onClick={() => { setSelectedId(item.id); setIsAdding(false); setAnalysis(null); }}
                className={`w-full p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all ${selectedId === item.id ? 'bg-amber-50/70 dark:bg-amber-900/15 border-r-4 border-r-legal-earth-brown' : ''}`}
              >
                <div className="flex justify-between mb-1">
                  <Badge color={item.status === 'abierto' ? 'green' : 'slate'}>{item.status}</Badge>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                <h4 className="font-black text-slate-900 dark:text-white truncate tracking-tight">{item.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1"><Users size={12}/> {item.client}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2 overflow-y-auto bg-white/50 relative">
          <AnimatePresence mode="wait">
            {isAdding ? (
              <motion.div key="c-form" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="p-8">
                <div className="max-w-2xl mx-auto">
                   <h3 className="text-2xl font-black mb-1 text-slate-800 tracking-tighter">Apertura de Expediente</h3>
                   <p className="text-slate-400 text-sm mb-8 font-medium">Complete los datos básicos para que la IA genere un análisis estratégico inicial.</p>
                   
                   <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-400 mb-1 tracking-widest">Título del Caso</label>
                          <input 
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white transition-all outline-none"
                            placeholder="Ej: Despido Improcedente F.G."
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-400 mb-1 tracking-widest">Cliente / Parte</label>
                          <select 
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white transition-all outline-none"
                            value={formData.client}
                            onChange={e => setFormData({...formData, client: e.target.value})}
                          >
                            <option value="">Seleccionar cliente...</option>
                            {state.clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                          </select>
                          {state.clients.length === 0 && <p className="text-[9px] text-amber-600 font-bold mt-1 uppercase italic tracking-tighter">Debe crear un cliente primero en la sección "Clientes"</p>}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] uppercase font-black text-slate-400 mb-1 tracking-widest">Categoría</label>
                          <select 
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white transition-all outline-none"
                            value={formData.category}
                            onChange={e => setFormData({...formData, category: e.target.value})}
                          >
                            <option>Civil</option>
                            <option>Penal</option>
                            <option>Laboral</option>
                            <option>Administrativo</option>
                            <option>Mercantil</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-black text-slate-400 mb-1 tracking-widest">Descripción de los Hechos</label>
                        <textarea 
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white transition-all outline-none h-40"
                          placeholder="Relate brevemente el caso..."
                          value={formData.description}
                          onChange={e => setFormData({...formData, description: e.target.value})}
                        />
                      </div>

                      <div className="flex gap-3 justify-end pt-6 border-t border-slate-100">
                        <Button variant="secondary" onClick={() => setIsAdding(false)}>Descartar</Button>
                        <Button onClick={handleCreate} disabled={isLoading || !formData.title}>
                          {isLoading ? 'Analizando...' : <><Wand2 size={18}/> Crear y Analizar Estrategia</>}
                        </Button>
                      </div>
                   </div>
                </div>
              </motion.div>
            ) : selectedItem ? (
              <motion.div key="c-detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-8">
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <Badge color="blue">{selectedItem.category}</Badge>
                    <h2 className="text-3xl font-black text-slate-900 mt-2 tracking-tight">{selectedItem.title}</h2>
                    <p className="text-slate-500 font-medium">{selectedItem.client}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="px-3 py-2"><Settings size={18}/></Button>
                    <Button variant="danger" onClick={() => { onDelete(selectedItem.id); setSelectedId(null); }} className="px-3 py-2"><Trash2 size={18}/></Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-8">
                    <section>
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Relación de Hechos</h3>
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 text-slate-700 leading-relaxed shadow-sm italic">
                        "{selectedItem.description}"
                      </div>
                    </section>

                    <section>
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Documentación Relacionada</h3>
                      <div className="grid grid-cols-1 gap-2">
                        {state.emails.filter(e => e.caseId === selectedItem.id).map(e => (
                           <div key={e.id} className="p-3 bg-blue-50 rounded-lg flex items-center gap-3">
                             <Mail size={16} className="text-blue-500"/>
                             <span className="text-sm font-bold text-blue-900 truncate">{e.subject}</span>
                           </div>
                        ))}
                        {state.minutes.filter(m => m.caseId === selectedItem.id).map(m => (
                           <div key={m.id} className="p-3 bg-purple-50 rounded-lg flex items-center gap-3">
                             <Gavel size={16} className="text-purple-500"/>
                             <span className="text-sm font-bold text-purple-900 truncate">{m.procedureType}</span>
                           </div>
                        ))}
                        <button className="p-3 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 text-xs font-bold hover:border-blue-400 hover:text-blue-500 transition-all">
                          + Vincular documento existente
                        </button>
                      </div>
                    </section>
                  </div>

                  <div className="space-y-6">
                    <Card className="bg-slate-900 text-white p-6 relative overflow-hidden border-none shadow-2xl">
                      <div className="absolute top-0 right-0 p-4 text-white/5"><TrendingUp size={120} /></div>
                      <div className="relative z-10">
                        <h3 className="flex items-center gap-2 text-amber-400 text-[10px] font-black uppercase tracking-widest mb-4">
                          <Wand2 size={14}/> Análisis Estratégico (IA)
                        </h3>
                        {analysis ? (
                           <div className="prose prose-invert prose-xs">
                             <ReactMarkdown>{analysis.strategy}</ReactMarkdown>
                             <div className="mt-6 space-y-4">
                                <div>
                                   <p className="text-[10px] text-red-400 font-black uppercase mb-1">Riesgos Identificados</p>
                                   <div className="flex flex-wrap gap-2">
                                     {analysis.risks.map((r, i) => <span key={i} className="text-[10px] bg-red-500/20 text-red-200 px-2 py-0.5 rounded border border-red-500/30">{r}</span>)}
                                   </div>
                                </div>
                                <div>
                                   <p className="text-[10px] text-blue-300 font-black uppercase mb-1">Normativa Sugerida</p>
                                   <div className="flex flex-wrap gap-2">
                                     {analysis.recommendedArticles.map((a, i) => <span key={i} className="text-[10px] bg-blue-500/20 text-blue-100 px-2 py-0.5 rounded border border-blue-500/30">{a}</span>)}
                                   </div>
                                </div>
                             </div>
                           </div>
                        ) : (
                          <div className="py-20 text-center">
                            <Button variant="ghost" className="text-blue-300 hover:bg-white/5" onClick={() => handleCreate()}>
                              Generar análisis de estrategia
                            </Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                <Briefcase size={80} className="mb-4 opacity-10" />
                <p className="text-xl font-bold tracking-tight">Seleccione un expediente para gestión 360º</p>
                <p className="text-sm mt-2 opacity-60">Consulte borradores, actas y facturas vinculadas.</p>
              </div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </div>
  );
};

const BillingSection = ({ 
  state, 
  items, 
  automations,
  onSave, 
  onDelete,
  onSaveAutomation,
  onDeleteAutomation,
  onToggleAutomation
}: { 
  state: AppState, 
  items: LegalInvoice[], 
  automations: BillingAutomation[],
  onSave: (i: LegalInvoice) => void, 
  onDelete: (id: string) => void,
  onSaveAutomation: (a: BillingAutomation) => void,
  onDeleteAutomation: (id: string) => void,
  onToggleAutomation: (id: string) => void
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<'invoices' | 'automations'>('invoices');
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    caseId: '',
    workDescription: '',
    amount: 0,
    frequency: 'mensual' as BillingAutomation['frequency'],
  });

  const handleGenerate = async () => {
    if (!formData.caseId || !formData.workDescription) return;
    setIsLoading(true);
    try {
      const selectedCase = state.cases.find(c => c.id === formData.caseId);
      const result = await geminiService.generateInvoiceItems(formData.workDescription);
      
      const total = result.items.reduce((acc: number, item: any) => acc + item.amount, 0);

      const newInvoice: LegalInvoice = {
        id: `INV-${Math.floor(Math.random() * 10000)}`,
        caseId: formData.caseId,
        clientName: selectedCase?.client || 'Desconocido',
        amount: total,
        status: 'pendiente',
        items: result.items,
        date: new Date().toISOString().split('T')[0]
      };
      
      onSave(newInvoice);
      setIsAdding(false);
      setFormData({ ...formData, caseId: '', workDescription: '' });
    } catch (error) {
      console.error(error);
      emitToast('Error generando la factura con IA.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAutomation = () => {
    if (!formData.caseId || !formData.amount) return;
    const selectedCase = state.cases.find(c => c.id === formData.caseId);
    
    const nextDate = new Date();
    if (formData.frequency === 'mensual') nextDate.setMonth(nextDate.getMonth() + 1);
    else if (formData.frequency === 'trimestral') nextDate.setMonth(nextDate.getMonth() + 3);
    else nextDate.setFullYear(nextDate.getFullYear() + 1);

    const newAutomation: BillingAutomation = {
      id: `AUTO-${Math.floor(Math.random() * 10000)}`,
      caseId: formData.caseId,
      clientName: selectedCase?.client || 'Desconocido',
      amount: formData.amount,
      frequency: formData.frequency,
      description: formData.workDescription || 'Facturación recurrente',
      active: true,
      nextBillingDate: nextDate.toISOString().split('T')[0]
    };

    onSaveAutomation(newAutomation);
    setIsAdding(false);
    setFormData({ caseId: '', workDescription: '', amount: 0, frequency: 'mensual' });
  };

  const TabButton = ({ id, label, icon: Icon }: { id: typeof activeTab, label: string, icon: any }) => (
    <button 
      onClick={() => { setActiveTab(id); setIsAdding(false); }}
      className={`px-6 py-4 flex items-center gap-2 border-b-2 transition-all font-bold text-sm ${
        activeTab === id 
          ? 'border-legal-brand text-legal-brand bg-blue-50/30' 
          : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
      }`}
    >
      <Icon size={18} />
      {label}
    </button>
  );

  return (
    <div className="h-full flex flex-col">
       <div className="mb-6 flex justify-between items-center">
        <Header 
          title="Facturación y Honorarios" 
          badge="Gestión Financiera"
          description="Gestione sus minutas y automatice la facturación recurrente de sus clientes habituales." 
        />
        <Button onClick={() => setIsAdding(true)}>
          <Plus size={20} /> {activeTab === 'invoices' ? 'Nueva Factura' : 'Nueva Automatización'}
        </Button>
      </div>

      <Card className="mb-8">
        <div className="flex border-b border-slate-100">
          <TabButton id="invoices" label="Facturas y Minutas" icon={Receipt} />
          <TabButton id="automations" label="Sistemas Automatizados" icon={RefreshCw} />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {isAdding && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="lg:col-span-1">
              <Card className="p-6 border-2 border-blue-100 shadow-xl">
                 <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2">
                   {activeTab === 'invoices' ? <Wand2 size={20} className="text-blue-600"/> : <CalendarClock size={20} className="text-blue-600"/>}
                   {activeTab === 'invoices' ? 'Generar con IA' : 'Configurar Automatización'}
                 </h3>
                 <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Expediente Asociado</label>
                      <select 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        value={formData.caseId}
                        onChange={e => setFormData({...formData, caseId: e.target.value})}
                      >
                        <option value="">Seleccionar expediente...</option>
                        {state.cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                      </select>
                    </div>

                    {activeTab === 'automations' && (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Honorario Base (€)</label>
                            <input 
                              type="number"
                              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                              placeholder="0.00"
                              value={formData.amount || ''}
                              onChange={e => setFormData({...formData, amount: parseFloat(e.target.value)})}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Frecuencia</label>
                            <select 
                              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                              value={formData.frequency}
                              onChange={e => setFormData({...formData, frequency: e.target.value as any})}
                            >
                              <option value="mensual">Mensual</option>
                              <option value="trimestral">Trimestral</option>
                              <option value="anual">Anual</option>
                            </select>
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                        {activeTab === 'invoices' ? 'Conceptos realizados' : 'Descripción de los servicios'}
                      </label>
                      <textarea 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none h-32 text-sm"
                        placeholder={activeTab === 'invoices' ? "Ej: 3 llamadas de consulta, redacción de demanda..." : "Cuota mensual mantenimiento jurídico sala..."}
                        value={formData.workDescription}
                        onChange={e => setFormData({...formData, workDescription: e.target.value})}
                      />
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button variant="secondary" className="flex-1" onClick={() => setIsAdding(false)}>Cancelar</Button>
                      {activeTab === 'invoices' ? (
                        <Button className="flex-1" onClick={handleGenerate} disabled={isLoading}>
                          {isLoading ? 'Calculando...' : 'Generar AI'}
                        </Button>
                      ) : (
                        <Button className="flex-1" onClick={handleSaveAutomation}>
                          Activar Sistema
                        </Button>
                      )}
                    </div>
                 </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'invoices' ? (
          items.map(invoice => (
            <Card key={invoice.id} className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {invoice.id} {invoice.automationId && '• Auto' } • {invoice.date}
                  </p>
                  <h4 className="font-black text-slate-900 dark:text-white text-lg leading-tight mt-1">{invoice.clientName}</h4>
                </div>
                <Badge color={invoice.status === 'pagada' ? 'green' : 'amber'}>{invoice.status}</Badge>
              </div>
              
              <div className="space-y-2 mb-6 min-h-[60px]">
                {invoice.items.slice(0, 2).map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span className="truncate pr-4">{item.description}</span>
                    <span className="font-bold">{item.amount}€</span>
                  </div>
                ))}
                {invoice.items.length > 2 && <p className="text-[10px] text-slate-400 font-bold italic">+{invoice.items.length - 2} conceptos más</p>}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xl font-black text-legal-brand">{invoice.amount}€</div>
                <div className="flex gap-1">
                  <Button variant="ghost" className="p-2"><Download size={16}/></Button>
                  <Button variant="ghost" className="p-2 text-red-500" onClick={() => onDelete(invoice.id)}><Trash2 size={16}/></Button>
                </div>
              </div>
            </Card>
          ))
        ) : (
          automations.map(auto => (
            <Card key={auto.id} className={`p-6 border-l-4 transition-all ${auto.active ? 'border-l-emerald-500' : 'border-l-slate-300'}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color={auto.active ? 'green' : 'slate'}>{auto.active ? 'Activo' : 'Pausado'}</Badge>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{auto.frequency}</span>
                  </div>
                  <h4 className="font-black text-slate-900 dark:text-white text-lg leading-tight">{auto.clientName}</h4>
                </div>
                <button 
                  onClick={() => onToggleAutomation(auto.id)}
                  className={`p-2 rounded-lg transition-colors ${auto.active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}
                >
                  {auto.active ? <Pause size={18} /> : <Play size={18} />}
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 line-clamp-2 italic">
                "{auto.description}"
              </p>

              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Importe Recurrente</span>
                  <span className="text-lg font-black text-legal-brand">{auto.amount}€</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Próxima Factura</span>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                    <CalendarClock size={12} /> {auto.nextBillingDate}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <Button variant="ghost" className="flex-1 text-xs text-red-500 hover:bg-red-50" onClick={() => onDeleteAutomation(auto.id)}>
                   Eliminar Sistema
                </Button>
              </div>
            </Card>
          ))
        )}

        {((activeTab === 'invoices' && items.length === 0) || (activeTab === 'automations' && automations.length === 0)) && !isAdding && (
          <Card className="col-span-full p-20 flex flex-col items-center justify-center text-slate-400 border-dashed border-2 bg-transparent text-center">
             <div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center mb-4">
                <Receipt size={32} className="opacity-20" />
             </div>
             <p className="font-bold">No hay {activeTab === 'invoices' ? 'facturas' : 'sistemas automáticos'} registrados</p>
             <p className="text-xs max-w-xs mt-1">
               {activeTab === 'invoices' 
                 ? 'Utilice la IA para generar minutas detalladas basadas en su trabajo diario.' 
                 : 'Configure cobros recurrentes para clientes con retención mensual o cuotas fijas.'}
             </p>
          </Card>
        )}
      </div>
    </div>
  )
}

const EmailSection = ({ cases, items, onSave, onDelete }: { cases: LegalCase[], items: LegalEmail[], onSave: (e: LegalEmail) => void, onDelete: (id: string) => void }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const selectedItem = items.find(i => i.id === selectedId);

  const priorityOrder = { alta: 0, media: 1, baja: 2 };
  const sortedItems = [...items].sort((a, b) => {
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return b.createdAt - a.createdAt;
  });

  const [formData, setFormData] = useState({
    subject: '',
    type: 'consulta' as LegalEmail['type'],
    content: '',
    priority: 'media' as LegalEmail['priority'],
    caseId: ''
  });

  const handleProcess = async () => {
    if (!formData.subject || !formData.content) return;
    setIsLoading(true);
    try {
      const result = await geminiService.processEmail(formData.subject, formData.type, formData.content);
      const newItem: LegalEmail = {
        id: crypto.randomUUID(),
        ...formData,
        ...result,
        createdAt: Date.now()
      };
      onSave(newItem);
      setIsAdding(false);
      setSelectedId(newItem.id);
      setFormData({ subject: '', type: 'consulta', content: '', priority: 'media', caseId: '' });
    } catch (error) {
      console.error(error);
      emitToast('Error procesando el correo electrónico.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex justify-between items-center">
        <Header 
          title="Correos Prioritarios" 
          badge="IA Inteligente"
          description="Comunicaciones procesadas y ordenadas por importancia estratégica." 
        />
        <Button onClick={() => { setIsAdding(true); setSelectedId(null); }}>
          <Plus size={20} /> Nuevo Correo
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
        <Card className="lg:col-span-1 flex flex-col overflow-hidden">
           <div className="p-3 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle size={12} className="text-amber-500" /> Orden de Importancia
              </h3>
           </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {sortedItems.length === 0 && (
              <div className="p-8 text-center text-slate-400 italic text-xs">No hay correos registrados</div>
            )}
            {sortedItems.map(item => (
              <button 
                key={item.id} 
                onClick={() => { setSelectedId(item.id); setIsAdding(false); }}
                className={`w-full p-4 text-left hover:bg-slate-50 transition-all border-l-4 ${selectedId === item.id ? 'bg-blue-50 border-l-blue-600' : 'border-l-transparent'} ${
                  item.priority === 'alta' ? 'bg-red-50/10' : ''
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <Badge color={
                    item.priority === 'alta' ? 'red' : 
                    item.priority === 'media' ? 'amber' : 'slate'
                  }>
                    {item.priority.toUpperCase()}
                  </Badge>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                <h4 className="font-bold text-slate-900 truncate tracking-tight">{item.subject}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-slate-500 font-medium">{item.classification || item.type}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2 overflow-y-auto bg-slate-50/10">
          <AnimatePresence mode="wait">
            {isAdding ? (
              <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-8">
                <h3 className="text-xl font-black mb-6 text-slate-800 tracking-tight">Análisis de Comunicación</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Vincular Expediente</label>
                      <select 
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none"
                        value={formData.caseId}
                        onChange={e => setFormData({...formData, caseId: e.target.value})}
                      >
                        <option value="">Ninguno</option>
                        {cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Categoría</label>
                      <select 
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none"
                        value={formData.type}
                        onChange={e => setFormData({...formData, type: e.target.value as LegalEmail['type']})}
                      >
                        <option value="notificacion">Notificación Judicial</option>
                        <option value="licitacion">Aviso de Licitación</option>
                        <option value="consulta">Consulta de Cliente</option>
                        <option value="recordatorio">Recordatorio de Plazo</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Prioridad Sugerida</label>
                      <select 
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none"
                        value={formData.priority}
                        onChange={e => setFormData({...formData, priority: e.target.value as LegalEmail['priority']})}
                      >
                        <option value="baja">Baja</option>
                        <option value="media">Media</option>
                        <option value="alta">Alta</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Asunto</label>
                    <input 
                      type="text" 
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none" 
                      value={formData.subject}
                      onChange={e => setFormData({...formData, subject: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Contenido del Mensaje</label>
                    <textarea 
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none h-48"
                      value={formData.content}
                      onChange={e => setFormData({...formData, content: e.target.value})}
                    />
                  </div>
                  <div className="flex gap-3 justify-end pt-4">
                    <Button variant="secondary" onClick={() => setIsAdding(false)}>Cancelar</Button>
                    <Button onClick={handleProcess} disabled={isLoading}>
                      {isLoading ? 'Analizando...' : <><Wand2 size={18}/> Procesar con IA</>}
                    </Button>
                  </div>
                </div>
              </motion.div>
            ) : selectedItem ? (
              <motion.div key="detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-8">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Badge color={selectedItem.priority === 'alta' ? 'red' : selectedItem.priority === 'media' ? 'amber' : 'slate'}>
                        {selectedItem.priority.toUpperCase()}
                      </Badge>
                      <Badge color="blue">{selectedItem.classification || selectedItem.type}</Badge>
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 mt-2 tracking-tight">{selectedItem.subject}</h2>
                  </div>
                  <Button variant="danger" onClick={() => { onDelete(selectedItem.id); setSelectedId(null); }}><Trash2 size={18}/></Button>
                </div>

                <div className="space-y-6">
                  <section>
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Resumen Operativo</h3>
                    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm text-slate-700 leading-relaxed font-medium">
                      {selectedItem.summary}
                    </div>
                  </section>
                  <section>
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Borrador de Respuesta Sugerido</h3>
                    <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl shadow-xl font-serif italic text-lg leading-relaxed border border-white/10">
                      {selectedItem.draftResponse}
                    </div>
                  </section>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <Mail size={64} className="mb-4 opacity-10" />
                <p className="font-bold">Seleccione una comunicación para análisis</p>
              </div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </div>
  );
};

const MinutesSection = ({ cases, items, onSave, onDelete }: { cases: LegalCase[], items: CourtMinute[], onSave: (m: CourtMinute) => void, onDelete: (id: string) => void }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const selectedItem = items.find(i => i.id === selectedId);

  const [formData, setFormData] = useState({
    procedureType: '',
    date: new Date().toISOString().split('T')[0],
    parties: '',
    keyPoints: '',
    caseId: ''
  });

  const handleProcess = async () => {
    if (!formData.procedureType || !formData.keyPoints) return;
    setIsLoading(true);
    try {
      const result = await geminiService.processMinute(formData.procedureType, formData.date, formData.parties, formData.keyPoints);
      const newItem: CourtMinute = {
        id: crypto.randomUUID(),
        ...formData,
        ...result,
        createdAt: Date.now()
      };
      onSave(newItem);
      setIsAdding(false);
      setSelectedId(newItem.id);
      setFormData({ procedureType: '', date: new Date().toISOString().split('T')[0], parties: '', keyPoints: '', caseId: '' });
    } catch (error) {
       console.error(error);
       emitToast('Error generando el acta judicial.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex justify-between items-center">
        <Header title="Actas Judiciales" description="Generador de documentos formales a partir de audiencias." />
        <Button onClick={() => { setIsAdding(true); setSelectedId(null); }}>
          <Plus size={20} /> Nueva Acta
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
        <Card className="lg:col-span-1 flex flex-col">
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {items.map(item => (
              <button 
                key={item.id} 
                onClick={() => { setSelectedId(item.id); setIsAdding(false); }}
                className={`w-full p-4 text-left hover:bg-slate-50 transition-colors ${selectedId === item.id ? 'bg-blue-50 border-r-4 border-r-blue-600' : ''}`}
              >
                <h4 className="font-bold text-slate-900 truncate">{item.procedureType}</h4>
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-slate-500 font-bold">{item.date}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2 overflow-y-auto bg-white">
          <AnimatePresence mode="wait">
            {isAdding ? (
              <motion.div key="m-form" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="p-8">
                <h3 className="text-xl font-black mb-6 text-slate-800 tracking-tight">Detalles de la Vista</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Expediente</label>
                      <select 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                        value={formData.caseId}
                        onChange={e => setFormData({...formData, caseId: e.target.value})}
                      >
                        <option value="">Seleccionar...</option>
                        {cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Fecha</label>
                      <input type="date" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Tipo de Procedimiento</label>
                    <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none" value={formData.procedureType} onChange={e => setFormData({...formData, procedureType: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Puntos clave discutidos</label>
                    <textarea className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none h-40" value={formData.keyPoints} onChange={e => setFormData({...formData, keyPoints: e.target.value})} />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="secondary" onClick={() => setIsAdding(false)}>Cancelar</Button>
                    <Button onClick={handleProcess} disabled={isLoading}>Generar Acta Formal</Button>
                  </div>
                </div>
              </motion.div>
            ) : selectedItem ? (
              <motion.div key="m-detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-10">
                <div className="flex justify-between items-center border-b pb-6 mb-8">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedItem.procedureType}</h2>
                  <Button variant="secondary"><Download size={18}/> Descargar</Button>
                </div>
                <div className="markdown-body font-serif prose max-w-none text-slate-800">
                  <ReactMarkdown>{selectedItem.structuredMinute || ''}</ReactMarkdown>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <Gavel size={64} className="mb-4 opacity-10" />
                <p className="font-bold">Seleccione un acta para visualizarla</p>
              </div>
            )}
          </AnimatePresence>
        </Card>
      </div>
    </div>
  );
};

const TendersSection = ({ items, onSave, onDelete }: { items: Tender[], onSave: (t: Tender) => void, onDelete: (id: string) => void }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingDocs, setIsGeneratingDocs] = useState(false);
  const [activeDoc, setActiveDoc] = useState<TenderDocument | null>(null);

  const selectedItem = items.find(i => i.id === selectedId);

  const [formData, setFormData] = useState({
    type: 'pública',
    issuer: '',
    deadlines: '',
    requirements: ''
  });

  const handleProcess = async () => {
    if (!formData.issuer || !formData.requirements) return;
    setIsLoading(true);
    try {
      const result = await geminiService.processTender(formData.type, formData.issuer, formData.deadlines, formData.requirements);
      const newItem: Tender = {
        id: crypto.randomUUID(),
        ...formData,
        ...result,
        createdAt: Date.now()
      };
      onSave(newItem);
      setIsAdding(false);
      setSelectedId(newItem.id);
      setFormData({ type: 'pública', issuer: '', deadlines: '', requirements: '' });
    } catch (error) {
      console.error(error);
      emitToast('Error procesando la licitación.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateDocuments = async () => {
    if (!selectedItem) return;
    setIsGeneratingDocs(true);
    try {
      const result = await geminiService.generateTenderDocuments(selectedItem);
      onSave({
        ...selectedItem,
        generatedDocuments: result.documents
      });
    } catch (error) {
      console.error(error);
      emitToast('Error generando el paquete de documentos.');
    } finally {
      setIsGeneratingDocs(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex justify-between items-center">
        <Header title="Licitaciones" description="Inteligencia competitiva para concursos públicos." />
        <Button onClick={() => { setIsAdding(true); setSelectedId(null); }}>
          <Plus size={20} className="mr-2" /> Nueva Licitación
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
        <Card className="lg:col-span-1 flex flex-col">
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {items.map(item => (
              <button 
                key={item.id} 
                onClick={() => { setSelectedId(item.id); setIsAdding(false); }}
                className={`w-full p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors ${selectedId === item.id ? 'bg-blue-50 dark:bg-blue-900/10 border-r-4 border-r-blue-600' : ''}`}
              >
                <h4 className="font-bold text-slate-900 dark:text-white truncate">{item.issuer}</h4>
                <div className="flex justify-between mt-1">
                  <Badge color="amber">{item.type}</Badge>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2 overflow-y-auto bg-slate-50/10 dark:bg-slate-900/5 p-8">
          <AnimatePresence mode="wait">
            {isAdding ? (
              <div className="max-w-xl mx-auto space-y-4">
                 <h3 className="text-xl font-black mb-6">Análisis de Licitación</h3>
                 <div>
                    <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Organismo</label>
                    <input className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none" value={formData.issuer} onChange={e => setFormData({...formData, issuer: e.target.value})} />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Requisitos</label>
                    <textarea className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-32" value={formData.requirements} onChange={e => setFormData({...formData, requirements: e.target.value})} />
                 </div>
                 <div className="flex gap-2 justify-end">
                    <Button variant="secondary" onClick={() => setIsAdding(false)}>Cancelar</Button>
                    <Button onClick={handleProcess} disabled={isLoading}>Analizar</Button>
                 </div>
              </div>
            ) : selectedItem ? (
              <div className="space-y-8">
                 <div className="flex justify-between items-start gap-4">
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white">{selectedItem.issuer}</h2>
                    <Button 
                      onClick={handleGenerateDocuments}
                      disabled={isGeneratingDocs}
                      className="bg-legal-brand hover:bg-blue-700 shadow-xl shadow-blue-500/20"
                    >
                      {isGeneratingDocs ? <RefreshCw className="animate-spin mr-2" size={18} /> : <Wand2 className="mr-2" size={18} />}
                      {selectedItem.generatedDocuments ? "Actualizar Documentación" : "Generar Documentación Completa"}
                    </Button>
                 </div>

                 {selectedItem.generatedDocuments && (
                   <section className="space-y-6">
                      <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <FileCheck size={14} /> Documentos Generados por IA
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {selectedItem.generatedDocuments.map((doc, idx) => (
                          <div 
                            key={idx} 
                            onClick={() => setActiveDoc(doc)}
                            className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                          >
                             <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                               <FileText size={20} />
                             </div>
                             <h4 className="text-sm font-black text-slate-900 dark:text-white mb-2">{doc.title}</h4>
                             <p className="text-[10px] text-slate-500 line-clamp-2">Documento listo para revisión y firma electrónica.</p>
                          </div>
                        ))}
                      </div>
                   </section>
                 )}

                 <section>
                    <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Tabla de Análisis Estratégico</h3>
                    <div className="markdown-body bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                      <ReactMarkdown>{selectedItem.summaryTable || ''}</ReactMarkdown>
                    </div>
                 </section>

                 <section>
                    <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Tareas Sugeridas</h3>
                    <div className="space-y-2">
                       {selectedItem.tasks?.map((task, idx) => (
                         <div key={idx} className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
                            <div className="w-5 h-5 rounded-full border-2 border-slate-200 dark:border-slate-600" />
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{task}</span>
                         </div>
                       ))}
                    </div>
                 </section>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-300 dark:text-slate-700">
                <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                  <ClipboardList size={48} className="opacity-20" />
                </div>
                <p className="font-bold uppercase tracking-widest text-[10px]">Seleccione una licitación para comenzar el análisis</p>
              </div>
            )}
          </AnimatePresence>
        </Card>
      </div>

      <AnimatePresence>
        {activeDoc && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[85vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl"
             >
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                        <FileText size={20} />
                      </div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-widest">{activeDoc.title}</h3>
                   </div>
                   <div className="flex items-center gap-2">
                      <Button variant="secondary" onClick={() => {
                        navigator.clipboard.writeText(activeDoc.content);
                      }}>
                        <ClipboardList size={18} className="mr-2" /> Copiar Texto
                      </Button>
                      <button onClick={() => setActiveDoc(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                        <X size={24} className="text-slate-400" />
                      </button>
                   </div>
                </div>
                <div className="flex-1 overflow-y-auto p-10 markdown-body bg-white dark:bg-slate-950">
                   <ReactMarkdown>{activeDoc.content}</ReactMarkdown>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CalendarGrid = ({ events, onDateClick }: { events: LegalEvent[], onDateClick: (date: string) => void }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();
  
  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  
  const yr = currentDate.getFullYear();
  const mo = currentDate.getMonth();
  
  const numDays = daysInMonth(mo, yr);
  const startDay = firstDayOfMonth(mo, yr);
  
  const days = [];
  // Adjust for Monday start if preferred, but let's stick to standard 0=Sunday
  for (let i = 0; i < startDay; i++) days.push(null);
  for (let i = 1; i <= numDays; i++) days.push(i);

  const prevMonth = () => setCurrentDate(new Date(yr, mo - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(yr, mo + 1, 1));

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === mo && today.getFullYear() === yr;
  };

  const getEventsForDay = (day: number) => {
    const dateStr = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-black text-slate-900 tracking-tight">{monthNames[mo]} {yr}</h3>
        <div className="flex gap-2">
          <Button variant="secondary" className="p-2" onClick={prevMonth}><ChevronRight className="rotate-180" size={18}/></Button>
          <Button variant="secondary" className="p-2" onClick={nextMonth}><ChevronRight size={18}/></Button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 text-center mb-2">
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(d => (
          <div key={d} className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{d}</div>
        ))}
      </div>
      
      <div className="flex-1 grid grid-cols-7 grid-rows-6 gap-px bg-slate-200 border border-slate-200 rounded-xl overflow-hidden">
        {days.map((day, idx) => {
          const dayEvents = day ? getEventsForDay(day) : [];
          return (
            <div 
              key={idx} 
              onClick={() => day && onDateClick(`${yr}-${String(mo+1).padStart(2, '0')}-${String(day).padStart(2, '0')}`)}
              className={`bg-white p-2 transition-colors cursor-pointer group ${!day ? 'bg-slate-50' : 'hover:bg-blue-50/50'}`}
            >
              {day && (
                <>
                  <span className={`text-xs font-bold ${isToday(day) ? 'bg-blue-600 text-white w-6 h-6 flex items-center justify-center rounded-full ml-auto' : 'text-slate-400 ml-auto block w-fit'}`}>
                    {day}
                  </span>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 3).map((e, ei) => (
                      <div key={ei} className={`text-[8px] px-1 py-0.5 rounded flex items-center gap-1 font-bold tracking-tight truncate ${
                        e.type === 'Judicial' ? 'bg-red-100 text-red-700' : 
                        e.type === 'Recordatorio' ? 'bg-amber-100 text-amber-900' : 'bg-blue-100 text-blue-700'
                      }`}>
                         <div className={`w-1 h-1 rounded-full ${e.type === 'Judicial' ? 'bg-red-500' : 'bg-blue-500'}`} />
                         {e.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && <div className="text-[8px] text-slate-400 font-bold ml-1">+{dayEvents.length - 3} más</div>}
                  </div>
                  <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity" />
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CalendarSection = ({ cases, items, onSave, onDelete }: { cases: LegalCase[], items: LegalEvent[], onSave: (e: LegalEvent) => void, onDelete: (id: string) => void }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    type: 'Judicial' as LegalEvent['type'],
    caseId: '',
    location: '',
    description: ''
  });

  const handleDateClick = (date: string) => {
    setFormData({ ...formData, date });
    setIsAdding(true);
  };

  const handleSave = () => {
    if (!formData.title || !formData.date) return;
    const newEvent: LegalEvent = {
      id: crypto.randomUUID(),
      ...formData,
      createdAt: Date.now()
    };
    onSave(newEvent);
    setIsAdding(false);
    setFormData({ title: '', date: new Date().toISOString().split('T')[0], time: '09:00', type: 'Judicial', caseId: '', location: '', description: '' });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex justify-between items-center">
        <Header 
          title="Agenda Jurídica" 
          badge="Calendario"
          description="Gestione sus citas, vistas judiciales y plazos importantes." 
        />
        <Button onClick={() => setIsAdding(true)}>
          <Plus size={20} /> Nuevo Evento
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
        <Card className="lg:col-span-1 flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-800">Próximos 7 días</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
             {items.length === 0 && <p className="text-center text-slate-400 text-xs py-10">Agenda vacía</p>}
             {items
               .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
               .map(event => (
                 <div key={event.id} className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md transition-all group relative">
                    <button 
                      onClick={() => onDelete(event.id)}
                      className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge color={event.type === 'Judicial' ? 'red' : event.type === 'Consulta' ? 'blue' : 'green'}>
                        {event.type}
                      </Badge>
                      <span className="text-[10px] font-black text-slate-400">{event.time}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm leading-tight mb-1">{event.title}</h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                      <CalendarIcon size={10}/> {event.date}
                    </p>
                    {event.location && (
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 italic">{event.location}</p>
                    )}
                 </div>
               ))
             }
          </div>
        </Card>

        <Card className="lg:col-span-3 bg-slate-50 dark:bg-slate-900/50 relative p-8">
           <AnimatePresence>
             {isAdding ? (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto">
                   <h3 className="text-2xl font-black mb-8 text-slate-900 dark:text-white">Programar Evento</h3>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="col-span-2">
                        <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 mb-1">Título del Evento</label>
                        <input 
                          className="w-full p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white focus:border-legal-brand transition-colors"
                          placeholder="Ej: Vista Oral - Recurso 34/23"
                          value={formData.title}
                          onChange={e => setFormData({...formData, title: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 mb-1">Fecha</label>
                        <input 
                          type="date"
                          className="w-full p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white"
                          value={formData.date}
                          onChange={e => setFormData({...formData, date: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 mb-1">Hora</label>
                        <input 
                          type="time"
                          className="w-full p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white"
                          value={formData.time}
                          onChange={e => setFormData({...formData, time: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 mb-1">Tipo</label>
                        <select 
                          className="w-full p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white"
                          value={formData.type}
                          onChange={e => setFormData({...formData, type: e.target.value as LegalEvent['type']})}
                        >
                          <option>Judicial</option>
                          <option>Consulta</option>
                          <option>Administrativo</option>
                          <option>Interno</option>
                          <option>Recordatorio</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 mb-1">Expediente (Opcional)</label>
                        <select 
                          className="w-full p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white"
                          value={formData.caseId}
                          onChange={e => setFormData({...formData, caseId: e.target.value})}
                        >
                          <option value="">Ninguno</option>
                          {cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 mb-1">Ubicación</label>
                        <input 
                          className="w-full p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white"
                          placeholder="Juzgado nº 1, Oficina principal..."
                          value={formData.location}
                          onChange={e => setFormData({...formData, location: e.target.value})}
                        />
                      </div>
                      <div className="flex gap-4 col-span-2 pt-6">
                        <Button variant="secondary" className="flex-1" onClick={() => setIsAdding(false)}>Cancelar</Button>
                        <Button className="flex-1" onClick={handleSave}>Guardar Evento</Button>
                      </div>
                   </div>
                </motion.div>
             ) : (
                <CalendarGrid events={items} onDateClick={handleDateClick} />
             )}
           </AnimatePresence>
        </Card>
      </div>
    </div>
  );
};

const ClientsSection = ({ state, onSave, onDelete }: { state: AppState, onSave: (c: Client) => void, onDelete: (id: string) => void }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const taskInputRef = React.useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<Partial<Client>>({
    name: '',
    email: '',
    phone: '',
    address: '',
    documentId: '',
    category: 'Particular',
    notes: '',
    pendingTasks: []
  });

  const selectedClient = state.clients.find(c => c.id === selectedId);

  const handleSave = () => {
    if (!formData.name) return;
    const client: Client = {
      id: selectedId || crypto.randomUUID(),
      name: formData.name!,
      email: formData.email || '',
      phone: formData.phone || '',
      address: formData.address || '',
      documentId: formData.documentId || '',
      category: formData.category || 'Particular',
      notes: formData.notes || '',
      pendingTasks: formData.pendingTasks || [],
      createdAt: selectedClient?.createdAt || Date.now()
    };
    onSave(client);
    setIsAdding(false);
    setSelectedId(client.id);
    setFormData({ name: '', email: '', phone: '', address: '', documentId: '', category: 'Particular', notes: '', pendingTasks: [] });
  };

  const addTask = (text: string) => {
    if (!selectedClient || !text) return;
    const newTask = { id: crypto.randomUUID(), text, completed: false };
    onSave({
      ...selectedClient,
      pendingTasks: [...selectedClient.pendingTasks, newTask]
    });
  };

  const toggleTask = (taskId: string) => {
    if (!selectedClient) return;
    onSave({
      ...selectedClient,
      pendingTasks: selectedClient.pendingTasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
    });
  };

  const deleteTask = (taskId: string) => {
    if (!selectedClient) return;
    onSave({
      ...selectedClient,
      pendingTasks: selectedClient.pendingTasks.filter(t => t.id !== taskId)
    });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex justify-between items-center">
        <Header 
          title="Gestión de Clientes" 
          badge="CRM Jurídico"
          description="Administre la información detallada de sus clientes, documentos y tareas pendientes." 
        />
        <Button onClick={() => { setIsAdding(true); setSelectedId(null); setFormData({ name: '', email: '', phone: '', address: '', documentId: '', category: 'Particular', notes: '', pendingTasks: [] }); }}>
          <UserPlus size={20} /> Nuevo Cliente
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
        <Card className="lg:col-span-1 flex flex-col bg-slate-50/30 overflow-hidden">
           <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-blue-500" />
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">Directorio ({state.clients.length})</h3>
              </div>
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="pl-8 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-xs w-32 focus:w-48 transition-all" placeholder="Buscar..." />
              </div>
           </div>
           
           <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {state.clients.length === 0 && (
                <div className="p-8 text-center text-slate-400 italic">
                   <Users size={32} className="mx-auto text-slate-200 mb-2" />
                   <p className="text-xs font-bold">No hay clientes</p>
                </div>
              )}
              {state.clients.map(client => (
                <button 
                  key={client.id}
                  onClick={() => { setSelectedId(client.id); setIsAdding(false); }}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 group ${selectedId === client.id ? 'bg-white dark:bg-slate-800 shadow-md border-transparent ring-1 ring-blue-100' : 'hover:bg-white dark:hover:bg-slate-800/50'}`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-sm transition-colors ${selectedId === client.id ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                    {client.name.charAt(0)}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className={`text-sm font-bold truncate ${selectedId === client.id ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>{client.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium truncate italic">{client.email || 'Sin email'}</p>
                  </div>
                  <ChevronRight size={14} className={`transition-transform ${selectedId === client.id ? 'translate-x-0 opacity-100 text-blue-500' : '-translate-x-2 opacity-0'}`} />
                </button>
              ))}
           </div>
        </Card>

        <div className="lg:col-span-2 overflow-y-auto space-y-6 pb-20">
          <AnimatePresence mode="wait">
            {isAdding ? (
              <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Card className="p-8 border-2 border-blue-100 shadow-xl">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
                    <UserPlus className="text-blue-600" /> {selectedId ? 'Editar Cliente' : 'Registrar Cliente'}
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Nombre Completo / Razón Social</label>
                      <input 
                        className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                      />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Categoría</label>
                      <div className="flex gap-2">
                        {['Particular', 'Empresa'].map(cat => (
                          <button 
                            key={cat}
                            onClick={() => setFormData({...formData, category: cat as any})}
                            className={`flex-1 p-3 rounded-xl border font-bold text-xs transition-all ${formData.category === cat ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'}`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">DNI / CIF</label>
                      <input 
                        className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm"
                        value={formData.documentId}
                        onChange={e => setFormData({...formData, documentId: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Email</label>
                      <input 
                        className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Teléfono</label>
                      <input 
                        className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm"
                        value={formData.phone}
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Dirección</label>
                      <input 
                        className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-sm"
                        value={formData.address}
                        onChange={e => setFormData({...formData, address: e.target.value})}
                      />
                    </div>
                    <div className="col-span-2">
                       <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">Observaciones Internas</label>
                       <textarea 
                         className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-24 text-sm"
                         value={formData.notes}
                         onChange={e => setFormData({...formData, notes: e.target.value})}
                       />
                    </div>
                    <div className="col-span-2 flex gap-4 pt-4">
                      <Button variant="secondary" className="flex-1" onClick={() => setIsAdding(false)}>Cancelar</Button>
                      <Button className="flex-1" onClick={handleSave}>Guardar Cliente</Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ) : selectedClient ? (
              <motion.div key="details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                 {/* Client Hero */}
                 <Card className="p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 -rotate-12 translate-x-10 -translate-y-10 rounded-full" />
                    <div className="flex items-start justify-between relative z-10">
                       <div className="flex items-center gap-6">
                          <div className="w-20 h-20 rounded-2xl bg-legal-blue text-white flex items-center justify-center font-black text-3xl shadow-xl shadow-blue-100 dark:shadow-none">
                            {selectedClient.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{selectedClient.name}</h3>
                              <Badge color={selectedClient.category === 'Empresa' ? 'purple' : 'blue'}>{selectedClient.category}</Badge>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{selectedClient.documentId} • Miembro desde {new Date(selectedClient.createdAt).toLocaleDateString()}</p>
                          </div>
                       </div>
                       <div className="flex gap-2">
                          <Button variant="ghost" className="p-2" onClick={() => { setIsAdding(true); setFormData(selectedClient); }}><Settings size={20} className="text-slate-400" /></Button>
                          <Button variant="ghost" className="p-2 text-red-500" onClick={() => { onDelete(selectedClient.id); setSelectedId(null); emitToast('Ficha de cliente eliminada.', 'success'); }}><Trash2 size={20} /></Button>
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
                       <div className="flex gap-3">
                          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg h-fit"><Mail size={16} /></div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Email</p>
                            <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1 truncate max-w-[150px]">{selectedClient.email || 'No registrado'}</p>
                          </div>
                       </div>
                       <div className="flex gap-3">
                          <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-lg h-fit"><Phone size={16} /></div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Teléfono</p>
                            <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">{selectedClient.phone || 'No registrado'}</p>
                          </div>
                       </div>
                       <div className="flex gap-3">
                          <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg h-fit"><MapPin size={16} /></div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Dirección</p>
                            <p className="text-sm font-bold text-slate-700 dark:text-slate-300 mt-1">{selectedClient.address || 'No registrado'}</p>
                          </div>
                       </div>
                    </div>
                 </Card>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Pending Tasks */}
                    <Card className="flex flex-col">
                       <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 flex items-center justify-between">
                          <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                             <ClipboardList size={14} className="text-blue-500" /> Tareas Pendientes
                          </h4>
                          <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black">
                            {selectedClient.pendingTasks.filter(t => !t.completed).length}
                          </span>
                       </div>
                       <div className="p-4 flex-1">
                          <div className="mb-4 flex gap-2">
                             <input 
                               ref={taskInputRef}
                               onKeyDown={e => { if(e.key === 'Enter') { addTask(e.currentTarget.value); e.currentTarget.value = ''; } }}
                               className="flex-1 p-2.5 bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-xs placeholder:italic outline-none focus:ring-1 focus:ring-blue-500" 
                               placeholder="Añadir nueva tarea..." 
                             />
                             <Button className="px-3" onClick={() => { if(taskInputRef.current) { addTask(taskInputRef.current.value); taskInputRef.current.value = ''; } }}><Plus size={16}/></Button>
                          </div>
                          <div className="space-y-2">
                             {selectedClient.pendingTasks.length === 0 && <p className="text-center text-[10px] text-slate-400 py-8 italic font-bold">No hay tareas pendientes</p>}
                             {selectedClient.pendingTasks.map(task => (
                               <div key={task.id} className="group p-2.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center gap-3 transition-colors hover:border-blue-100">
                                  <button 
                                    onClick={() => toggleTask(task.id)}
                                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${task.completed ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-200' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-transparent'}`}
                                  >
                                    <Check size={12} />
                                  </button>
                                  <span className={`text-[11px] font-bold flex-1 ${task.completed ? 'line-through text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}>{task.text}</span>
                                  <button onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={12}/></button>
                               </div>
                             ))}
                          </div>
                       </div>
                    </Card>

                    {/* Associated Cases */}
                    <Card className="flex flex-col">
                       <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 flex items-center justify-between">
                          <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                             <Briefcase size={14} className="text-purple-500" /> Expedientes Asociados
                          </h4>
                          <span className="bg-purple-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black">
                            {state.cases.filter(c => c.client === selectedClient.name).length}
                          </span>
                       </div>
                       <div className="p-4 space-y-3 overflow-y-auto flex-1 h-[250px]">
                          {state.cases.filter(c => c.client === selectedClient.name).length === 0 && (
                            <p className="text-center text-[10px] text-slate-400 py-8 italic font-bold">Sin expedientes activos</p>
                          )}
                          {state.cases.filter(c => c.client === selectedClient.name).map(c => (
                            <div key={c.id} className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl hover:shadow-md transition-all">
                               <div className="flex justify-between mb-1">
                                  <Badge color={c.status === 'abierto' ? 'green' : 'slate'}>{c.status}</Badge>
                               </div>
                               <h5 className="text-xs font-black text-slate-900 dark:text-white">{c.title}</h5>
                               <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-widest font-black">{c.category}</p>
                            </div>
                          ))}
                       </div>
                    </Card>
                 </div>

                 {/* Internal Notes */}
                 <Card>
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50">
                       <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                          <FileText size={14} className="text-amber-500" /> Observaciones y Notas
                       </h4>
                    </div>
                    <div className="p-6">
                       <p className="text-xs text-slate-600 dark:text-slate-400 italic whitespace-pre-wrap leading-relaxed">
                         {selectedClient.notes || 'No hay notas internas registradas para este cliente.'}
                       </p>
                    </div>
                 </Card>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center opacity-50 p-10">
                 <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mb-6">
                    <Search size={40} />
                 </div>
                 <h3 className="text-xl font-black mb-2 uppercase tracking-tighter">Seleccione un cliente</h3>
                 <p className="text-xs max-w-xs">Elija un cliente del directorio para ver su información detallada, expedientes y gestionar sus asuntos pendientes.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

// --- LeyFlow Chatbot Icon (Minimalist Lawyer + Scale + Speech Bubble in Earth Tones) ---
const LeyFlowBotIcon = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg
    viewBox="0 0 256 256"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="LeyFlow Chatbot"
  >
    {/* Subtle Integrated Speech Bubble */}
    <path
      d="M44 40H204C219.464 40 232 52.536 232 68V168C232 183.464 219.464 196 204 196H104L60 228V196H44C28.536 196 16 183.464 16 168V68C16 52.536 28.536 40 44 40Z"
      fill="#F5EBE0"
      stroke="#C5A07D"
      strokeWidth="8"
      strokeLinejoin="round"
    />

    {/* Subtle Chat Dots inside Upper-Right Bubble Corner */}
    <circle cx="176" cy="74" r="5" fill="#78716C" opacity="0.65" />
    <circle cx="194" cy="74" r="5" fill="#78716C" opacity="0.65" />
    <circle cx="212" cy="74" r="5" fill="#78716C" opacity="0.65" />

    {/* Minimalist Lawyer Character (Left-Center) */}
    {/* Robe / Shoulders */}
    <path
      d="M46 184C46 155 67 136 94 136C121 136 142 155 142 184V192H46V184Z"
      fill="#4A3728"
    />
    {/* Crisp Lawyer Collar / Jabot */}
    <path
      d="M82 138L94 164L106 138Z"
      fill="#F5EBE0"
    />
    <path
      d="M86 138L94 156L102 138"
      stroke="#C5A07D"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Character Head */}
    <circle cx="94" cy="100" r="28" fill="#E8D5C4" stroke="#8B5E3C" strokeWidth="6" />
    {/* Minimalist Hair / Cap Accent */}
    <path
      d="M66 96C68 76 81 66 95 66C110 66 121 77 122 94C113 84 103 82 94 82C83 82 74 86 66 96Z"
      fill="#6D4C3D"
    />
    {/* Friendly Eyes & Gentle Smile */}
    <circle cx="84" cy="102" r="3.8" fill="#4A3728" />
    <circle cx="104" cy="102" r="3.8" fill="#4A3728" />
    <path
      d="M85 113C89 118 99 118 103 113"
      stroke="#4A3728"
      strokeWidth="4.2"
      strokeLinecap="round"
    />

    {/* Minimalist Scale of Justice Beside Lawyer */}
    <g stroke="#8B5E3C" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
      {/* Pillar & Base */}
      <line x1="184" y1="98" x2="184" y2="174" />
      <line x1="164" y1="174" x2="204" y2="174" />
      {/* Crossbar */}
      <line x1="154" y1="112" x2="214" y2="112" />
      {/* Top Finial */}
      <circle cx="184" cy="96" r="4" fill="#D4A373" />
    </g>
    {/* Left & Right Scale Pans */}
    <path
      d="M154 112L144 140H164L154 112Z"
      stroke="#A6844D"
      strokeWidth="4"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M142 140C142 146.5 147.4 151 154 151C160.6 151 166 146.5 166 140H142Z"
      fill="#D4A373"
    />
    <path
      d="M214 112L204 140H224L214 112Z"
      stroke="#A6844D"
      strokeWidth="4"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M202 140C202 146.5 207.4 151 214 151C220.6 151 226 146.5 226 140H202Z"
      fill="#D4A373"
    />
  </svg>
);

// --- LeyFlow Chatbot ---

const QUICK_LEGAL_TOPICS = [
  'Plazos de prescripción en el Código Civil',
  'Responsabilidad de administradores (LSC y Concurso)',
  'Silencio administrativo y licencias en Urbanismo',
  'Delito de estafa y compliance penal (art. 31 bis CP)',
  'Recurso de amparo y tutela judicial (CE 1978)',
  'Cómputo de plazos procesales LEC y día de gracia',
];

const LeyAdvisor = ({ state }: { state: AppState }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string, sources?: ChatSource[] }[]>([
    {
      role: 'bot',
      text: '¡Hola! Soy el asistente jurídico **LeyFlow**, conectado a nuestra base normativa contrastada del BOE y verificación web en tiempo real.\n\nPuedo asistirle con artículos y plazos de la **Constitución**, **Código Civil**, **Código de Comercio / LSC / Concursal**, **Código Penal**, **Urbanismo y Suelo (TRLSRU, LAU, LPH)**, **LEC / LECrim**, **Ley 39/2015**, **LCSP**, **Estatuto de los Trabajadores**, **LGT** y **RGPD**. ¿Qué consulta legal desea realizar?'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const historySnapshot = messages.map(m => ({ role: m.role, text: m.text }));
    setMessages(prev => [...prev, { role: 'user', text: trimmed }]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await geminiService.chat(
        trimmed,
        {
          activeSection: state.history[0]?.text || 'Dashboard',
          recentActivity: state.history.slice(0, 3).map(h => h.text)
        },
        historySnapshot
      );
      setMessages(prev => [...prev, { role: 'bot', text: response.text, sources: response.sources }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Lo siento, he tenido un problema procesando su solicitud. Por favor, inténtelo de nuevo.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = () => sendMessage(inputValue);

  return (
    <div className="fixed top-8 right-8 z-[100] flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${
              isMinimized
                ? 'h-16 w-64'
                : isExpanded
                  ? 'h-[82vh] w-[92vw] max-w-[680px] flex flex-col'
                  : 'h-[540px] w-80 lg:w-[420px] flex flex-col'
            }`}
          >
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 px-5 py-4 flex items-center justify-between shrink-0 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-legal-earth-beige/70 dark:bg-amber-900/20 flex items-center justify-center shadow-sm border border-legal-earth-tan/30 p-1">
                  <LeyFlowBotIcon className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-[11px] font-black text-legal-earth-brown dark:text-legal-earth-beige uppercase tracking-[0.25em] leading-none mb-1">LeyFlow</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[9px] font-bold text-legal-earth-gray uppercase tracking-widest">Base Jurídica Contrastada</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                {!isMinimized && (
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    title={isExpanded ? 'Tamaño normal' : 'Ampliar ventana'}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    {isExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                  </button>
                )}
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <Minus size={16} />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Chat Area */}
            {!isMinimized && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[90%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                        msg.role === 'user' 
                          ? 'bg-legal-earth-brown text-legal-earth-beige shadow-lg shadow-amber-900/10' 
                          : 'bg-legal-earth-beige/50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-legal-earth-tan/20'
                      }`}>
                        <div className="markdown-body">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-legal-earth-tan/25 space-y-1.5">
                            <p className="text-[9px] font-black uppercase tracking-widest text-legal-earth-brown dark:text-legal-earth-tan">
                              Fuentes Contrastadas
                            </p>
                            <div className="flex flex-col gap-1">
                              {msg.sources.slice(0, 5).map((src, idx) => (
                                <a
                                  key={idx}
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-[10px] font-medium text-legal-earth-brown dark:text-legal-earth-tan hover:underline truncate"
                                >
                                  <ExternalLink size={10} className="shrink-0" />
                                  <span className="truncate">{src.title}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {messages.length === 1 && !isLoading && (
                    <div className="pt-1 space-y-1.5">
                      <p className="text-[9px] font-black uppercase tracking-widest text-legal-earth-gray ml-1">
                        Consultas Frecuentes
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {QUICK_LEGAL_TOPICS.map((topic) => (
                          <button
                            key={topic}
                            onClick={() => sendMessage(topic)}
                            className="text-left px-3 py-2 rounded-xl bg-white dark:bg-slate-800/70 border border-legal-earth-tan/25 hover:border-legal-earth-brown/40 hover:bg-legal-earth-beige/30 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300 transition-colors"
                          >
                            {topic}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl flex items-center gap-2">
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 bg-legal-earth-tan rounded-full animate-bounce" />
                          <span className="w-1.5 h-1.5 bg-legal-earth-tan rounded-full animate-bounce [animation-delay:0.2s]" />
                          <span className="w-1.5 h-1.5 bg-legal-earth-tan rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          Contrastando normativa y fuentes oficiales...
                        </span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 shrink-0">
                  <div className="relative">
                    <input 
                      type="text"
                      placeholder="Consulte Constitución, Códigos, Urbanismo, LCSP..."
                      className="w-full pl-4 pr-12 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-xs focus:border-legal-earth-tan transition-colors dark:text-white"
                      value={inputValue}
                      onChange={e => setInputValue(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSend()}
                    />
                    <button 
                      onClick={handleSend}
                      disabled={isLoading || !inputValue.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-legal-earth-brown hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-all disabled:opacity-30"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.06, rotate: 3 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen(true)}
        title="Chatbot Jurídico LeyFlow"
        className={`mt-4 w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-legal-earth-beige via-legal-earth-tan/40 to-legal-earth-tan text-legal-earth-brown shadow-2xl shadow-amber-950/20 flex items-center justify-center transition-all border-2 border-legal-earth-tan/50 backdrop-blur-md group ${isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        <LeyFlowBotIcon className="w-12 h-12 drop-shadow-sm" />
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center shadow-md border border-legal-earth-tan/30">
           <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
        </div>
      </motion.button>
    </div>
  );
};

const ActivitySection = ({ items }: { items: LegalActivity[] }) => {
  return (
    <div className="h-full flex flex-col">
      <Header 
        title="Historial de Actividad" 
        badge="Auditoría"
        description="Registro completo de todas las acciones realizadas en la plataforma." 
      />
      <Card className="flex-1 mt-6 overflow-y-auto">
        <div className="p-8">
          <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-4 space-y-10 pl-8 pb-4">
            {items.length === 0 && <div className="text-slate-400 italic">No hay registros de actividad.</div>}
            {items
              .sort((a, b) => b.timestamp - a.timestamp)
              .map((act) => (
                <div key={act.id} className="relative">
                  <div className={`absolute -left-[41px] top-0 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm ${
                    act.type === 'case' ? 'bg-blue-500' :
                    act.type === 'email' ? 'bg-purple-500' :
                    act.type === 'invoice' ? 'bg-legal-brand' :
                    act.type === 'event' ? 'bg-red-500' : 'bg-slate-500'
                  }`}>
                    {act.type === 'case' && <Briefcase size={10} className="text-white" />}
                    {act.type === 'email' && <Mail size={10} className="text-white" />}
                    {act.type === 'invoice' && <Receipt size={10} className="text-white" />}
                    {act.type === 'event' && <CalendarIcon size={10} className="text-white" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{act.text}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-2">
                       <Clock size={12} /> {new Date(act.timestamp).toLocaleString()}
                       <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                         {act.type}
                       </span>
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

// --- Global Search & Conflict of Interest Modal ---
const GlobalSearchModal = ({
  isOpen,
  onClose,
  state,
  onNavigate,
}: {
  isOpen: boolean;
  onClose: () => void;
  state: AppState;
  onNavigate: (s: Section) => void;
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matches = (txt?: string) => (q ? (txt || '').toLowerCase().includes(q) : false);

  const results: { section: Section; category: string; title: string; subtitle: string }[] = [];
  if (q) {
    state.clients.forEach(c => {
      if (matches(c.name) || matches(c.documentId) || matches(c.email)) {
        results.push({ section: 'clients', category: 'Cliente', title: c.name, subtitle: `${c.documentId || 'Sin NIF'} · ${c.category}` });
      }
    });
    state.cases.forEach(c => {
      if (matches(c.title) || matches(c.client) || matches(c.description)) {
        results.push({ section: 'cases', category: 'Expediente', title: c.title, subtitle: `${c.client} · ${c.category} (${c.status})` });
      }
    });
    (state.documents || []).forEach(d => {
      if (matches(d.title) || matches(d.parties) || matches(d.docType)) {
        results.push({ section: 'documents', category: 'Escrito IA', title: d.title, subtitle: `${d.docType} · ${d.parties}` });
      }
    });
    (state.contractReviews || []).forEach(r => {
      if (matches(r.title) || matches(r.originalText) || matches(r.summary)) {
        results.push({ section: 'contracts', category: 'Contrato', title: r.title, subtitle: `Riesgo ${r.riskLevel.toUpperCase()} · ${r.clientRole}` });
      }
    });
    state.tenders.forEach(t => {
      if (matches(t.issuer) || matches(t.requirements)) {
        results.push({ section: 'tenders', category: 'Licitación', title: t.issuer, subtitle: `${t.type} · ${t.deadlines}` });
      }
    });
    state.invoices.forEach(inv => {
      if (matches(inv.clientName) || matches(inv.id)) {
        results.push({ section: 'billing', category: 'Factura', title: `${inv.id} · ${inv.clientName}`, subtitle: `${inv.amount}€ · ${inv.status}` });
      }
    });
    state.events.forEach(ev => {
      if (matches(ev.title) || matches(ev.description)) {
        results.push({ section: 'calendar', category: 'Agenda', title: ev.title, subtitle: `${ev.date} ${ev.time} · ${ev.type}` });
      }
    });
  }

  const conflictClients = q ? state.clients.filter(c => matches(c.name) || matches(c.documentId)).length : 0;
  const conflictCases = q ? state.cases.filter(c => matches(c.client) || matches(c.title) || matches(c.description)).length : 0;
  const conflictContracts = q ? (state.contractReviews || []).filter(r => matches(r.originalText) || matches(r.title)).length : 0;
  const hasConflictRisk = conflictClients > 0 && conflictCases > 0;

  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: -12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <Search size={18} className="text-legal-earth-brown dark:text-legal-earth-tan shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar expedientes, clientes, NIF/CIF, contratos o comprobar conflicto de intereses..."
            className="flex-1 bg-transparent outline-none text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
          />
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X size={16} />
          </button>
        </div>

        {q && (
          <div className={`px-4 py-2.5 text-xs flex items-center justify-between border-b border-slate-100 dark:border-slate-800 ${
            hasConflictRisk
              ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300'
              : 'bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400'
          }`}>
            <span className="font-bold flex items-center gap-2">
              <ShieldAlert size={14} />
              Comprobación de Conflicto de Intereses:
            </span>
            <span>
              {conflictClients} cliente(s) · {conflictCases} expediente(s) · {conflictContracts} contrato(s)
            </span>
          </div>
        )}

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {!q ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Escribe un nombre, empresa, DNI/CIF o materia para localizar registros al instante o verificar conflictos de intereses previos.
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No se encontraron coincidencias para "{query}". Sin conflicto de intereses registrado.
            </div>
          ) : (
            results.slice(0, 20).map((r, i) => (
              <button
                key={i}
                onClick={() => {
                  onNavigate(r.section);
                  onClose();
                }}
                className="w-full px-4 py-3 text-left hover:bg-legal-earth-beige/30 dark:hover:bg-slate-800 flex items-center justify-between transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{r.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{r.subtitle}</p>
                </div>
                <span className="ml-3 shrink-0 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-legal-earth-brown dark:text-legal-earth-tan uppercase">
                  {r.category}
                </span>
              </button>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
};

// --- Legal, Privacy & Help Center Modal ---
const LegalInfoModal = ({
  tab,
  onClose,
}: {
  tab: 'aviso' | 'privacidad' | 'ayuda' | null;
  onClose: () => void;
}) => {
  if (!tab) return null;

  const content = {
    aviso: {
      title: 'Aviso Legal (LSSI-CE)',
      body: `**LeyFlow** es una plataforma de productividad jurídica diseñada para asistir a despachos de abogados y profesionales del Derecho en España.\n\n- **Carácter orientativo de la IA:** Los borradores de escritos, análisis de contratos, cálculos de plazos y respuestas del asistente jurídico constituyen herramientas de apoyo profesional y no sustituyen el criterio jurídico, la revisión ni la firma del letrado responsable conforme al **Estatuto General de la Abogacía Española (RD 135/2021)**.\n- **Verificación obligatoria:** Antes de presentar cualquier escrito procesal o licitación pública en sede electrónica o LexNET, el profesional deberá comprobar plazos festivos locales/autonómicos y cuantías vigentes en el **BOE**.`,
    },
    privacidad: {
      title: 'Política de Privacidad y Secreto Profesional (RGPD / LOPDGDD)',
      body: `El tratamiento de la información dentro de **LeyFlow** respeta los principios del **Reglamento (UE) 2016/679 (RGPD)**, la **LO 3/2018 (LOPDGDD)** y el deber de secreto profesional del **art. 542.3 LOPJ**.\n\n- **Almacenamiento local:** Los expedientes, fichas de clientes, facturas, agenda y borradores se almacenan localmente en el navegador del dispositivo mediante \`localStorage\`, sin requerir cuentas externas ni credenciales.\n- **Consultas de IA sin retención:** Las peticiones procesadas en el servidor utilizan \`store: false\` en la API de Gemini para evitar el almacenamiento persistente de interacciones.\n- **Copia de seguridad:** Desde el menú *Configuración* puedes exportar o restaurar todos los datos del despacho en formato JSON.`,
    },
    ayuda: {
      title: 'Centro de Ayuda Rápida — LeyFlow',
      body: `Guía de módulos principales:\n\n- **Buscador Global y Conflicto de Intereses (Ctrl+K):** Localiza al instante clientes, expedientes, contratos o posibles conflictos antes de aceptar un asunto.\n- **Escritos IA y Revisión de Contratos:** Genera demandas, burofaxes, hojas de encargo y pactos de socios o audita cláusulas abusivas con propuestas de redacción alternativa.\n- **Licitaciones LCSP:** Analiza pliegos y genera en un clic el paquete completo de documentos (carta, memoria técnica y declaración responsable).\n- **Calculadoras y Control Horario:** Calcula plazos procesales con día de gracia (art. 135.5 LEC), honorarios con IVA/IRPF, intereses y registra horas facturables directamente en facturas.\n- **Chatbot Jurídico LeyFlow:** Conectado a la base normativa española (CE, CC, CCom, CP, Urbanismo, LEC, Ley 39/2015, LCSP, ET, LGT, RGPD) y búsqueda web en tiempo real.`,
    },
  }[tab];

  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-black text-legal-earth-brown dark:text-legal-earth-beige uppercase tracking-wider">
            {content.title}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X size={16} />
          </button>
        </div>
        <div className="p-6 text-xs text-slate-700 dark:text-slate-300 leading-relaxed markdown-body max-h-[70vh] overflow-y-auto">
          <ReactMarkdown>{content.body}</ReactMarkdown>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeSection, setActiveSection] = useState<Section>('home');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [legalInfoTab, setLegalInfoTab] = useState<'aviso' | 'privacidad' | 'ayuda' | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'error' | 'success' } | null>(null);
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('legal_app_pro_state');
    const defaultData: AppState = { 
      cases: [], 
      clients: [],
      documents: [],
      contractReviews: [],
      timeEntries: [],
      emails: [], 
      minutes: [], 
      tenders: [], 
      invoices: [], 
      automations: [],
      events: [], 
      history: [],
      settings: {
        theme: 'light',
        voiceEnabled: false,
        notifications: true
      }
    };
    if (!saved) return defaultData;
    try {
      const parsed = JSON.parse(saved);
      return {
        ...defaultData,
        ...parsed,
        cases: Array.isArray(parsed.cases) ? parsed.cases : [],
        clients: Array.isArray(parsed.clients) ? parsed.clients : [],
        documents: Array.isArray(parsed.documents) ? parsed.documents : [],
        contractReviews: Array.isArray(parsed.contractReviews) ? parsed.contractReviews : [],
        timeEntries: Array.isArray(parsed.timeEntries) ? parsed.timeEntries : [],
        emails: Array.isArray(parsed.emails) ? parsed.emails : [],
        minutes: Array.isArray(parsed.minutes) ? parsed.minutes : [],
        tenders: Array.isArray(parsed.tenders) ? parsed.tenders : [],
        invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
        automations: Array.isArray(parsed.automations) ? parsed.automations : [],
        events: Array.isArray(parsed.events) ? parsed.events : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
      };
    } catch {
      return defaultData;
    }
  });

  useEffect(() => {
    const handleToast = (e: Event) => {
      const detail = (e as CustomEvent<{ message: string; tone: 'error' | 'success' }>).detail;
      setToast(detail);
      window.setTimeout(() => setToast(null), 4000);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('leyflow-toast', handleToast);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('leyflow-toast', handleToast);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('legal_app_pro_state', JSON.stringify(state));
    
    // Apply theme
    if (state.settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state]);

  const logActivity = (text: string, type: LegalActivity['type']) => {
    const newActivity: LegalActivity = {
      id: crypto.randomUUID(),
      text,
      type,
      timestamp: Date.now()
    };
    setState(prev => ({
      ...prev,
      history: [newActivity, ...prev.history]
    }));
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'home': return <WelcomeSection setActiveSection={setActiveSection} />;
      case 'dashboard': return <Dashboard state={state} setActiveSection={setActiveSection} />;
      case 'cases': return (
        <CasesSection 
          state={state}
          items={state.cases} 
          onSave={c => {
            setState({...state, cases: [c, ...state.cases]});
            logActivity(`Creado expediente: ${c.title}`, 'case');
          }} 
          onDelete={id => setState({...state, cases: state.cases.filter(i => i.id !== id)})} 
        />
      );
      case 'emails': return (
        <EmailSection 
          cases={state.cases}
          items={state.emails} 
          onSave={e => {
            setState({...state, emails: [e, ...state.emails]});
            logActivity(`Correo procesado: ${e.subject}`, 'email');
          }} 
          onDelete={id => setState({...state, emails: state.emails.filter(i => i.id !== id)})} 
        />
      );
      case 'minutes': return (
        <MinutesSection 
          cases={state.cases}
          items={state.minutes} 
          onSave={m => {
            setState({...state, minutes: [m, ...state.minutes]});
            logActivity(`Generada acta para: ${m.procedureType}`, 'minute');
          }} 
          onDelete={id => setState({...state, minutes: state.minutes.filter(i => i.id !== id)})} 
        />
      );
      case 'tenders': return (
        <TendersSection 
          items={state.tenders} 
          onSave={t => {
            const exists = state.tenders.find(x => x.id === t.id);
            if (exists) {
              setState({...state, tenders: state.tenders.map(x => x.id === t.id ? t : x)});
            } else {
              setState({...state, tenders: [t, ...state.tenders]});
              logActivity(`Analizada licitación de: ${t.issuer}`, 'tender');
            }
          }} 
          onDelete={id => setState({...state, tenders: state.tenders.filter(i => i.id !== id)})} 
        />
      );
      case 'billing': return (
        <BillingSection 
          state={state}
          items={state.invoices} 
          automations={state.automations}
          onSave={i => {
            setState({...state, invoices: [i, ...state.invoices]});
            logActivity(`Nueva factura para: ${i.clientName}`, 'invoice');
          }} 
          onDelete={id => setState({...state, invoices: state.invoices.filter(inv => inv.id !== id)})} 
          onSaveAutomation={a => {
            setState({...state, automations: [a, ...state.automations]});
            logActivity(`Nueva automatización para: ${a.clientName}`, 'invoice');
          }}
          onDeleteAutomation={id => setState({...state, automations: state.automations.filter(a => a.id !== id)})}
          onToggleAutomation={id => {
            setState({
              ...state,
              automations: state.automations.map(a => a.id === id ? { ...a, active: !a.active } : a)
            });
          }}
        />
      );
      case 'calendar': return (
        <CalendarSection 
          cases={state.cases}
          items={state.events} 
          onSave={e => {
            setState({...state, events: [e, ...state.events]});
            logActivity(`Evento programado: ${e.title}`, 'event');
          }} 
          onDelete={id => setState({...state, events: state.events.filter(ev => ev.id !== id)})} 
        />
      );
      case 'activity': return <ActivitySection items={state.history} />;
      case 'clients': return (
        <ClientsSection 
          state={state} 
          onSave={c => {
            const exists = state.clients.find(x => x.id === c.id);
            if (exists) {
              setState({...state, clients: state.clients.map(x => x.id === c.id ? c : x)});
              logActivity(`Actualizada ficha de cliente: ${c.name}`, 'system');
            } else {
              setState({...state, clients: [c, ...state.clients]});
              logActivity(`Registrado nuevo cliente: ${c.name}`, 'system');
            }
          }}
          onDelete={id => setState({...state, clients: state.clients.filter(c => c.id !== id)})}
        />
      );
      case 'documents': return (
        <LegalDocumentsSection
          cases={state.cases}
          items={state.documents}
          onSave={d => {
            setState({ ...state, documents: [d, ...state.documents] });
            logActivity(`Redactado documento: ${d.title}`, 'document');
          }}
          onDelete={id => setState({ ...state, documents: state.documents.filter(d => d.id !== id) })}
        />
      );
      case 'contracts': return (
        <ContractReviewerSection
          items={state.contractReviews}
          onSave={r => {
            setState({ ...state, contractReviews: [r, ...state.contractReviews] });
            logActivity(`Analizado contrato: ${r.title}`, 'contract');
          }}
          onDelete={id => setState({ ...state, contractReviews: state.contractReviews.filter(r => r.id !== id) })}
        />
      );
      case 'calculators': return (
        <LegalCalculatorsSection
          onCreateEvent={e => {
            setState({ ...state, events: [e, ...state.events] });
            logActivity(`Vencimiento añadido a agenda: ${e.title}`, 'event');
          }}
          onCreateInvoice={inv => {
            setState({ ...state, invoices: [inv, ...state.invoices] });
            logActivity(`Factura generada desde calculadora para: ${inv.clientName}`, 'invoice');
          }}
        />
      );
      case 'timetracking': return (
        <TimeTrackingSection
          cases={state.cases}
          entries={state.timeEntries}
          onSaveEntry={entry => {
            setState({ ...state, timeEntries: [entry, ...state.timeEntries] });
            logActivity(`Tiempo registrado (${entry.clientName})`, 'time');
          }}
          onDeleteEntry={id => setState({ ...state, timeEntries: state.timeEntries.filter(t => t.id !== id) })}
          onMarkBilled={ids => {
            setState(prev => ({
              ...prev,
              timeEntries: prev.timeEntries.map(t => ids.includes(t.id) ? { ...t, billed: true } : t)
            }));
          }}
          onCreateInvoice={inv => {
            setState(prev => ({ ...prev, invoices: [inv, ...prev.invoices] }));
            logActivity(`Facturadas horas para: ${inv.clientName}`, 'invoice');
          }}
        />
      );
      case 'knowledge': return <LegalKnowledgeSection />;
      default: return <div className="p-10">Sección en desarrollo...</div>;
    }
  };

  const NavItem = ({ section, icon: Icon, label, alertCount }: { section: Section, icon: any, label: string, alertCount?: number }) => (
    <button 
      onClick={() => setActiveSection(section)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all group relative ${
        activeSection === section 
          ? 'bg-legal-earth-brown text-legal-earth-beige shadow-lg shadow-amber-900/10' 
          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
      }`}
    >
      <Icon size={20} className={activeSection === section ? 'text-legal-earth-tan' : 'text-slate-400 group-hover:text-legal-earth-brown transition-colors'} />
      <span className="font-bold tracking-tight text-sm">{label}</span>
      {alertCount && alertCount > 0 && (
         <span className="absolute right-3 w-5 h-5 bg-amber-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm">
           {alertCount}
         </span>
      )}
      {activeSection === section && <motion.div layoutId="nav-line" className="ml-auto w-1 h-5 bg-legal-earth-tan/40 rounded-full" />}
    </button>
  );

  if (activeSection === 'home') {
    return (
      <div className={`min-h-screen font-sans selection:bg-amber-100 dark:selection:bg-amber-900/30 ${state.settings.theme}`}>
        <WelcomeSection setActiveSection={setActiveSection} />
      </div>
    );
  }

  return (
    <div className={`flex h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-amber-100 dark:selection:bg-amber-900/30 ${state.settings.theme}`}>
      {/* Sidebar */}
      <aside className="w-80 bg-white dark:bg-[#020617] border-r border-slate-100 dark:border-slate-800 p-6 flex flex-col z-20 transition-colors">
        <button 
          onClick={() => setActiveSection('home')}
          className="flex items-center gap-3 mb-10 text-left group"
        >
          <div className="w-10 h-10 bg-legal-earth-brown rounded-xl flex items-center justify-center text-legal-earth-beige shadow-lg shadow-amber-900/10 transform -rotate-3 border border-white/10 group-hover:rotate-0 transition-all duration-500">
            <Scale size={22} className="text-legal-earth-tan" />
          </div>
          <div>
            <span className="text-xl font-bold text-legal-earth-brown dark:text-legal-earth-tan tracking-tighter block leading-none">LeyFlow</span>
            <div className="h-px w-0 group-hover:w-full bg-legal-earth-tan transition-all duration-700 mt-1 opacity-40" />
          </div>
        </button>

        <nav className="flex-1 space-y-2 overflow-y-auto">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 ml-2">Menú Principal</p>
          <NavItem section="dashboard" icon={BarChart3} label="Escritorio" />
          <NavItem section="cases" icon={Briefcase} label="Expedientes" alertCount={state.cases.filter(c => c.status === 'abierto').length} />
          <NavItem section="calendar" icon={CalendarIcon} label="Agenda" alertCount={state.events.filter(e => e.date === new Date().toISOString().split('T')[0]).length} />
          <NavItem section="documents" icon={FileText} label="Escritos IA" />
          <NavItem section="contracts" icon={ShieldAlert} label="Revisión Contratos" />
          <NavItem section="emails" icon={Mail} label="Correos IA" />
          <NavItem section="minutes" icon={Gavel} label="Actas Judiciales" />
          <NavItem section="tenders" icon={ClipboardList} label="Licitaciones" />
          
          <div className="pt-6">
            <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 ml-2">Gestión & Consulta</p>
            <NavItem section="calculators" icon={Calculator} label="Calculadoras" />
            <NavItem section="timetracking" icon={Timer} label="Control Horario" />
            <NavItem section="knowledge" icon={BookOpen} label="Legislación" />
            <NavItem section="billing" icon={Receipt} label="Facturación" />
            <NavItem section="clients" icon={Users} label="Clientes" />
            <NavItem section="activity" icon={TrendingUp} label="Historial" />
          </div>
        </nav>

        {/* Settings */}
        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
           <div>
              <button 
                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl w-full transition-all group ${isSettingsOpen ? 'bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50'}`}
              >
                <Settings size={16} className={`transition-transform duration-500 ${isSettingsOpen ? 'rotate-90 text-legal-earth-brown dark:text-legal-earth-tan' : 'text-slate-400'}`} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Configuración</span>
                <ChevronRight size={12} className={`ml-auto transition-transform duration-300 ${isSettingsOpen ? 'rotate-90' : ''}`} />
              </button>

              <AnimatePresence>
                {isSettingsOpen && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden bg-slate-50/50 dark:bg-slate-900/30 rounded-xl mt-2 p-1 space-y-1"
                  >
                    <div className="px-2 py-1.5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Preferencias</p>
                      
                      <button 
                        onClick={() => setState({
                          ...state, 
                          settings: { ...state.settings, theme: state.settings.theme === 'light' ? 'dark' : 'light' }
                        })}
                        className="flex items-center gap-3 px-2 py-1.5 rounded-lg w-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-all group"
                      >
                        {state.settings.theme === 'light' ? <Moon size={12} /> : <Sun size={12} />}
                        <span className="text-[10px] font-bold">Modo {state.settings.theme === 'light' ? 'Noche' : 'Día'}</span>
                      </button>

                      <button 
                        onClick={() => setState({
                          ...state, 
                          settings: { ...state.settings, notifications: !state.settings.notifications }
                        })}
                        className="flex items-center gap-3 px-2 py-1.5 rounded-lg w-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-all group"
                      >
                        <Bell size={12} className={state.settings.notifications ? 'text-amber-500' : 'text-slate-400'} />
                        <span className="text-[10px] font-bold">Alertas</span>
                        <div className={`ml-auto w-6 h-3 rounded-full relative ${state.settings.notifications ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                          <div className={`absolute top-0.5 w-2 h-2 bg-white rounded-full transition-all ${state.settings.notifications ? 'left-3.5' : 'left-0.5'}`} />
                        </div>
                      </button>
                    </div>

                    <div className="h-px bg-slate-200/50 dark:bg-slate-800/50 mx-2" />

                    <div className="px-2 py-1.5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Legal & Soporte</p>
                      
                      <button
                        onClick={() => setLegalInfoTab('aviso')}
                        className="flex items-center gap-3 px-2 py-1.5 rounded-lg w-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-all group"
                      >
                        <ShieldCheck size={12} />
                        <span className="text-[10px] font-bold">Aviso Legal</span>
                      </button>

                      <button
                        onClick={() => setLegalInfoTab('privacidad')}
                        className="flex items-center gap-3 px-2 py-1.5 rounded-lg w-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-all group"
                      >
                        <Lock size={12} />
                        <span className="text-[10px] font-bold">Privacidad</span>
                      </button>

                      <button
                        onClick={() => setLegalInfoTab('ayuda')}
                        className="flex items-center gap-3 px-2 py-1.5 rounded-lg w-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-all group"
                      >
                        <HelpCircle size={12} />
                        <span className="text-[10px] font-bold">Centro de Ayuda</span>
                      </button>
                    </div>

                    <div className="h-px bg-slate-200/50 dark:bg-slate-800/50 mx-2" />

                    <div className="px-2 py-1.5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Datos del Despacho</p>
                      <button
                        onClick={() => {
                          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `leyflow-backup-${new Date().toISOString().split('T')[0]}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                          emitToast('Copia de seguridad exportada correctamente.', 'success');
                        }}
                        className="flex items-center gap-3 px-2 py-1.5 rounded-lg w-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-all"
                      >
                        <Download size={12} />
                        <span className="text-[10px] font-bold">Exportar Copia (.json)</span>
                      </button>

                      <label className="flex items-center gap-3 px-2 py-1.5 rounded-lg w-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-all cursor-pointer">
                        <Upload size={12} />
                        <span className="text-[10px] font-bold">Restaurar Copia (.json)</span>
                        <input
                          type="file"
                          accept=".json,application/json"
                          className="hidden"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = ev => {
                              try {
                                const imported = JSON.parse(String(ev.target?.result || '{}'));
                                setState(prev => ({ ...prev, ...imported }));
                                emitToast('Copia de seguridad restaurada.', 'success');
                              } catch {
                                emitToast('El archivo seleccionado no es una copia válida de LeyFlow.');
                              }
                            };
                            reader.readAsText(file);
                          }}
                        />
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
           </div>
          
          <div className="flex items-center justify-between px-2 opacity-50">
            <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">LeyFlow PRO v2.4</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative bg-slate-50 dark:bg-slate-950 transition-colors">
        {/* Harmonious Warm Glow Effects */}
        <div className="absolute top-0 right-0 w-[60%] h-[60%] bg-amber-100/10 dark:bg-amber-900/5 rounded-full blur-[140px] pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-slate-200/20 dark:bg-slate-800/5 rounded-full blur-[120px] pointer-events-none -z-10" />
        
        <div id="main-content" className="p-12 max-w-7xl mx-auto h-full text-zinc-900 dark:text-zinc-100">
           <div className="mb-8 flex flex-wrap items-center justify-between gap-4 pr-20">
             <motion.button 
               initial={{ opacity: 0, x: -10 }}
               animate={{ opacity: 1, x: 0 }}
               onClick={() => setActiveSection('home')}
               className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-legal-earth-brown transition-colors group"
             >
               <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-sm group-hover:bg-amber-50 dark:group-hover:bg-amber-900/10 group-hover:border-amber-200 dark:group-hover:border-amber-800 transition-all">
                 <ArrowLeft size={16} />
               </div>
               <span className="text-xs font-black uppercase tracking-widest text-zinc-400">Volver al Inicio</span>
             </motion.button>

             <button
               onClick={() => setIsSearchOpen(true)}
               className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 hover:border-legal-earth-tan transition-colors shadow-sm"
             >
               <Search size={14} className="text-legal-earth-brown dark:text-legal-earth-tan" />
               <span>Buscar o comprobar conflicto de intereses...</span>
               <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">Ctrl+K</kbd>
             </button>
           </div>
           {renderContent()}
        </div>
      </main>
      <LeyAdvisor state={state} />
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        state={state}
        onNavigate={setActiveSection}
      />
      <LegalInfoModal tab={legalInfoTab} onClose={() => setLegalInfoTab(null)} />
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-6 right-6 z-[150] px-4 py-3 rounded-xl shadow-xl border text-xs font-bold flex items-center gap-2 ${
              toast.tone === 'success'
                ? 'bg-emerald-950 text-emerald-100 border-emerald-700'
                : 'bg-red-950 text-red-100 border-red-700'
            }`}
          >
            {toast.tone === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
