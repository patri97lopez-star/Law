export type Section =
  | 'home'
  | 'dashboard'
  | 'cases'
  | 'documents'
  | 'contracts'
  | 'calculators'
  | 'timetracking'
  | 'knowledge'
  | 'emails'
  | 'minutes'
  | 'tenders'
  | 'billing'
  | 'calendar'
  | 'activity'
  | 'clients';

export interface LegalActivity {
  id: string;
  text: string;
  type: 'case' | 'email' | 'minute' | 'tender' | 'invoice' | 'event' | 'document' | 'contract' | 'time' | 'system';
  timestamp: number;
}

export interface LegalEvent {
  id: string;
  caseId?: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  type: 'Judicial' | 'Consulta' | 'Administrativo' | 'Interno' | 'Recordatorio';
  description?: string;
  location?: string;
  createdAt: number;
}

export interface LegalEmail {
  id: string;
  caseId?: string;
  subject: string;
  type: 'notificacion' | 'licitacion' | 'consulta' | 'recordatorio';
  content: string;
  summary?: string;
  classification?: string;
  draftResponse?: string;
  notes?: string;
  priority: 'alta' | 'media' | 'baja';
  createdAt: number;
}

export interface CourtMinute {
  id: string;
  caseId?: string;
  procedureType: string;
  date: string;
  parties: string;
  keyPoints: string;
  structuredMinute?: string;
  notes?: string;
  createdAt: number;
}

export interface TenderDocument {
  title: string;
  content: string;
}

export interface Tender {
  id: string;
  type: string;
  issuer: string;
  deadlines: string;
  requirements: string;
  summaryTable?: string;
  tasks?: string[];
  proposalDraft?: string;
  generatedDocuments?: TenderDocument[];
  notes?: string;
  createdAt: number;
}

export interface LegalCase {
  id: string;
  title: string;
  client: string;
  status: 'abierto' | 'cerrado' | 'en_pausa';
  category: string;
  description: string;
  createdAt: number;
}

export interface LegalDocumentDraft {
  id: string;
  caseId?: string;
  docType: string;
  jurisdiction: string;
  title: string;
  parties: string;
  content: string;
  checklist: string[];
  createdAt: number;
}

export interface ContractReview {
  id: string;
  title: string;
  clientRole: string;
  originalText: string;
  summary: string;
  riskLevel: 'alto' | 'medio' | 'bajo';
  riskyClauses: { clauseTitle: string; issue: string; suggestedRewrite: string }[];
  missingProtections: string[];
  keyObligations: string[];
  createdAt: number;
}

export interface TimeEntry {
  id: string;
  caseId?: string;
  clientName: string;
  description: string;
  durationSeconds: number;
  hourlyRate: number;
  billable: boolean;
  billed: boolean;
  date: string;
  createdAt: number;
}

export interface LegalInvoice {
  id: string;
  caseId: string;
  clientName: string;
  amount: number;
  status: 'pendiente' | 'pagada' | 'vencida';
  items: { description: string; amount: number }[];
  date: string;
  automationId?: string;
}

export interface BillingAutomation {
  id: string;
  caseId: string;
  clientName: string;
  amount: number;
  frequency: 'mensual' | 'trimestral' | 'anual';
  description: string;
  active: boolean;
  lastBillingDate?: string;
  nextBillingDate: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  documentId: string; // DNI/CIF
  category: 'Particular' | 'Empresa';
  notes?: string;
  pendingTasks: { id: string; text: string; completed: boolean }[];
  createdAt: number;
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  avatar?: string;
}

export interface AppState {
  user?: UserProfile;
  cases: LegalCase[];
  clients: Client[];
  documents: LegalDocumentDraft[];
  contractReviews: ContractReview[];
  timeEntries: TimeEntry[];
  emails: LegalEmail[];
  minutes: CourtMinute[];
  tenders: Tender[];
  invoices: LegalInvoice[];
  automations: BillingAutomation[];
  events: LegalEvent[];
  history: LegalActivity[];
  settings: {
    theme: 'light' | 'dark';
    voiceEnabled: boolean;
    notifications: boolean;
  };
}
