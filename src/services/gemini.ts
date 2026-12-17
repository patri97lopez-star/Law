import { Tender } from "../types";

async function postAI<T>(endpoint: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Error del servidor (${response.status})`);
  }
  return data as T;
}

export interface GeneratedDocumentResponse {
  title: string;
  content: string;
  checklist: string[];
}

export interface ContractReviewResponse {
  summary: string;
  riskLevel: "alto" | "medio" | "bajo";
  riskyClauses: { clauseTitle: string; issue: string; suggestedRewrite: string }[];
  missingProtections: string[];
  keyObligations: string[];
}

export interface LegalResearchResponse {
  answer: string;
  applicableLaws: string[];
  actionSteps: string[];
  keyDeadlines: string;
}

export interface ChatSource {
  title: string;
  url: string;
}

export interface ChatResponse {
  text: string;
  sources?: ChatSource[];
}

export const geminiService = {
  async processEmail(subject: string, type: string, content: string) {
    return postAI<{
      summary: string;
      classification: string;
      priority: "alta" | "media" | "baja";
      draftResponse: string;
    }>("/api/ai/process-email", { subject, type, content });
  },

  async processMinute(procedureType: string, date: string, parties: string, keyPoints: string) {
    return postAI<{ structuredMinute: string }>("/api/ai/process-minute", {
      procedureType,
      date,
      parties,
      keyPoints,
    });
  },

  async processTender(type: string, issuer: string, deadlines: string, requirements: string) {
    return postAI<{
      summaryTable: string;
      tasks: string[];
      proposalDraft: string;
    }>("/api/ai/process-tender", { type, issuer, deadlines, requirements });
  },

  async processCaseAnalysis(title: string, description: string) {
    return postAI<{
      strategy: string;
      risks: string[];
      recommendedArticles: string[];
    }>("/api/ai/process-case", { title, description });
  },

  async generateInvoiceItems(workDescription: string) {
    return postAI<{
      items: { description: string; amount: number }[];
    }>("/api/ai/invoice-items", { workDescription });
  },

  async generateTenderDocuments(tender: Tender) {
    return postAI<{
      documents: { title: string; content: string }[];
    }>("/api/ai/tender-documents", { tender });
  },

  async generateLegalDocument(payload: {
    docType: string;
    jurisdiction: string;
    parties: string;
    facts: string;
    claimsOrTerms: string;
    courtOrPlace: string;
  }) {
    return postAI<GeneratedDocumentResponse>("/api/ai/generate-document", payload);
  },

  async reviewContract(contractText: string, clientRole: string) {
    return postAI<ContractReviewResponse>("/api/ai/review-contract", {
      contractText,
      clientRole,
    });
  },

  async legalResearch(query: string, area: string) {
    return postAI<LegalResearchResponse>("/api/ai/legal-research", {
      query,
      area,
    });
  },

  async chat(
    message: string,
    context?: unknown,
    history?: { role: "user" | "bot"; text: string }[]
  ): Promise<ChatResponse> {
    return postAI<ChatResponse>("/api/ai/chat", { message, context, history });
  },
};
