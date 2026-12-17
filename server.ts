import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { findRelevantLegalContext } from "./legalCorpus";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "Error procesando la solicitud con el servicio de IA.";
}

async function runJsonInteraction<T>(
  input: string,
  schema: Record<string, unknown>,
  systemInstruction?: string
): Promise<T> {
  const interaction = await ai.interactions.create({
    model: MODEL_NAME,
    input,
    ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema,
    },
    store: false,
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error("El modelo no devolvió contenido.");
  }
  return JSON.parse(raw) as T;
}

const app = express();
app.use(express.json({ limit: "2mb" }));

app.post("/api/ai/process-email", async (req, res) => {
  try {
    const { subject, type, content } = req.body ?? {};
    const prompt = `Actúa como un asistente jurídico experto en España. Analiza el siguiente correo electrónico:
Asunto: ${subject || ""}
Tipo: ${type || ""}
Contenido: ${content || ""}

Genera un resumen estructurado (partes implicadas, plazos, acciones necesarias), clasificación refinada (ej. Juicios, Licitaciones, Contratos, Laboral, Mercantil), prioridad ('alta', 'media' o 'baja') según urgencia o plazos procesales, y un borrador de respuesta formal y claro en español.`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        summary: { type: "string" },
        classification: { type: "string" },
        priority: { type: "string", enum: ["alta", "media", "baja"] },
        draftResponse: { type: "string" },
      },
      required: ["summary", "classification", "priority", "draftResponse"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/process-minute", async (req, res) => {
  try {
    const { procedureType, date, parties, keyPoints } = req.body ?? {};
    const prompt = `Actúa como un secretario judicial experto. Genera un acta judicial estructurada en markdown basada en:
Tipo de procedimiento: ${procedureType || ""}
Fecha: ${date || ""}
Partes implicadas: ${parties || ""}
Puntos clave y decisiones: ${keyPoints || ""}

Incluye: Encabezado formal, Resumen de hechos, Resumen de alegaciones, Decisiones y acuerdos, y Próximos pasos.`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        structuredMinute: { type: "string" },
      },
      required: ["structuredMinute"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/process-tender", async (req, res) => {
  try {
    const { type, issuer, deadlines, requirements } = req.body ?? {};
    const prompt = `Actúa como un consultor experto en contratación pública (LCSP) y licitaciones. Analiza:
Tipo: ${type || ""}
Organismo: ${issuer || ""}
Plazos: ${deadlines || ""}
Requisitos: ${requirements || ""}

Genera una tabla resumen en markdown, una lista accionable de tareas para preparar la oferta y un borrador formal de carta de presentación o propuesta.`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        summaryTable: { type: "string" },
        tasks: { type: "array", items: { type: "string" } },
        proposalDraft: { type: "string" },
      },
      required: ["summaryTable", "tasks", "proposalDraft"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/tender-documents", async (req, res) => {
  try {
    const { tender } = req.body ?? {};
    const prompt = `Actúa como experto en contratación pública española (Ley 9/2017 LCSP). Basándote en esta licitación:
Organismo: ${tender?.issuer || ""}
Tipo: ${tender?.type || ""}
Requisitos: ${tender?.requirements || ""}
Plazos: ${tender?.deadlines || ""}

Genera un paquete completo de documentos listos para presentar (mínimo 3):
1. Carta de presentación y expresión de interés.
2. Memoria técnica y propuesta de valor inicial.
3. Declaración responsable / Anexo administrativo conforme a la LCSP.
Devuelve cada documento con su título y contenido completo en markdown.`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        documents: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              content: { type: "string" },
            },
            required: ["title", "content"],
          },
        },
      },
      required: ["documents"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/process-case", async (req, res) => {
  try {
    const { title, description } = req.body ?? {};
    const prompt = `Actúa como un estratega jurídico senior en España. Analiza este expediente:
Título: ${title || ""}
Descripción: ${description || ""}

Genera:
- strategy: Estrategia procesal y jurídica detallada en markdown.
- risks: Lista de posibles riesgos legales y procesales.
- recommendedArticles: Artículos específicos del Código Civil, Penal, Mercantil, LEC, Constitución o normativa aplicable.`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        strategy: { type: "string" },
        risks: { type: "array", items: { type: "string" } },
        recommendedArticles: { type: "array", items: { type: "string" } },
      },
      required: ["strategy", "risks", "recommendedArticles"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/invoice-items", async (req, res) => {
  try {
    const { workDescription } = req.body ?? {};
    const prompt = `Actúa como gestor administrativo de un despacho de abogados en España. Desglosa en conceptos facturables claros el siguiente trabajo realizado: "${workDescription || ""}".`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        items: {
          type: "array",
          items: {
            type: "object",
            properties: {
              description: { type: "string" },
              amount: { type: "number" },
            },
            required: ["description", "amount"],
          },
        },
      },
      required: ["items"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/generate-document", async (req, res) => {
  try {
    const { docType, jurisdiction, parties, facts, claimsOrTerms, courtOrPlace } = req.body ?? {};
    const prompt = `Actúa como socio director de un despacho de abogados en España. Redacta un documento jurídico completo, riguroso y listo para revisar y presentar/firmar.
Tipo de documento: ${docType || ""}
Jurisdicción / Área: ${jurisdiction || ""}
Juzgado / Lugar: ${courtOrPlace || "Por determinar"}
Partes intervinientes: ${parties || ""}
Hechos / Antecedentes: ${facts || ""}
Peticiones, cláusulas o condiciones económicas: ${claimsOrTerms || ""}

Usa terminología procesal y sustantiva española exacta (Encabezamiento, Hechos/Antecedentes, Fundamentos de Derecho o Cláusulas numeradas, Suplico/Otorgamiento y lugar/fecha). Incluye marcadores claros [COMPLETAR] solo si faltara algún dato registral concreto.`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        title: { type: "string" },
        content: { type: "string" },
        checklist: { type: "array", items: { type: "string" } },
      },
      required: ["title", "content", "checklist"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/review-contract", async (req, res) => {
  try {
    const { contractText, clientRole } = req.body ?? {};
    const prompt = `Actúa como abogado especialista en contratación civil, mercantil y laboral en España. Revisa el siguiente contrato o cláusula desde la perspectiva de: ${clientRole || "Parte contratante"}.

Texto del contrato / cláusulas:
"""
${contractText || ""}
"""

Analiza en detalle:
- summary: Resumen ejecutivo claro para explicar al cliente en 1 minuto.
- riskLevel: Nivel global de riesgo ('alto', 'medio', 'bajo').
- riskyClauses: Cláusulas problemáticas, abusivas o desequilibradas detectadas, explicando el riesgo concreto y proponiendo una redacción alternativa equilibrada.
- missingProtections: Garantías o cláusulas importantes que faltan (jurisdicción, penalizaciones, protección de datos, rescisión, etc.).
- keyObligations: Plazos, importes y obligaciones principales detectadas.`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        summary: { type: "string" },
        riskLevel: { type: "string", enum: ["alto", "medio", "bajo"] },
        riskyClauses: {
          type: "array",
          items: {
            type: "object",
            properties: {
              clauseTitle: { type: "string" },
              issue: { type: "string" },
              suggestedRewrite: { type: "string" },
            },
            required: ["clauseTitle", "issue", "suggestedRewrite"],
          },
        },
        missingProtections: { type: "array", items: { type: "string" } },
        keyObligations: { type: "array", items: { type: "string" } },
      },
      required: ["summary", "riskLevel", "riskyClauses", "missingProtections", "keyObligations"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/legal-research", async (req, res) => {
  try {
    const { query, area } = req.body ?? {};
    const prompt = `Actúa como letrado especialista en derecho español y jurisprudencia del Tribunal Supremo y Tribunal Constitucional.
Área jurídica: ${area || "General"}
Consulta / Supuesto: ${query || ""}

Proporciona una ficha práctica ultrarrápida para el abogado:
- answer: Respuesta jurídica directa y fundamentada en markdown.
- applicableLaws: Lista de leyes y artículos concretos aplicables (CE, CC, CCom, CP, LEC, LECrim, ET, Ley 39/2015, LAU, LPH, LCSP, Urbanismo, etc.).
- actionSteps: Pasos procesales o prácticos recomendados en orden.
- keyDeadlines: Plazos de prescripción, caducidad o recurso relevantes para este supuesto.`;

    const data = await runJsonInteraction(prompt, {
      type: "object",
      properties: {
        answer: { type: "string" },
        applicableLaws: { type: "array", items: { type: "string" } },
        actionSteps: { type: "array", items: { type: "string" } },
        keyDeadlines: { type: "string" },
      },
      required: ["answer", "applicableLaws", "actionSteps", "keyDeadlines"],
    });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, context, history } = req.body ?? {};
    const safeMessage = typeof message === "string" ? message : "";
    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h: { role?: string; text?: string }) => `${h.role === "user" ? "Abogado" : "LeyFlow"}: ${h.text || ""}`)
          .join("\n")
      : "";

    const verifiedCorpus = findRelevantLegalContext(`${safeMessage} ${recentHistory}`);

    const systemInstruction = `Actúa como el asistente jurídico experto de **LeyFlow**, especializado en Derecho Español.
Tu conocimiento abarca de forma integral y contrastada:
1. Constitución Española de 1978 (BOE-A-1978-31229) y jurisprudencia constitucional.
2. Código Civil (BOE-A-1889-4763), derechos civiles forales/autonómicos, LAU (Ley 29/1994) y LPH (Ley 49/1960).
3. Código de Comercio (BOE-A-1885-6627), Ley de Sociedades de Capital (RDL 1/2010), Texto Refundido de la Ley Concursal (RDL 1/2020 y Ley 16/2022), Ley 3/2004 de morosidad, Ley Cambiaria y Competencia.
4. Código Penal (LO 10/1995, BOE-A-1995-25444) y sus reformas, compliance penal (art. 31 bis) y delitos socioeconómicos/urbanísticos.
5. Derecho Urbanístico y del Suelo: TRLSRU (RDL 7/2015, BOE-A-2015-11723), silencio negativo urbanístico (art. 11.4), valoraciones y normativa autonómica.
6. Derecho Procesal: LEC (Ley 1/2000 y RDL 6/2023), LECrim, LJCA (Ley 29/1998) y LRJS (Ley 36/2011).
7. Derecho Administrativo y Contratación Pública: Ley 39/2015 (LPACAP), Ley 40/2015 (LRJSP) y LCSP (Ley 9/2017).
8. Derecho Laboral (ET RDL 2/2015 y reforma RDL 32/2021), Tributario (LGT Ley 58/2003, LIRPF, LIS, LIVA), Protección de Datos (RGPD / LO 3/2018) y Consumo (TRLGDCU RDL 1/2007).

REGLAS ESTRICTAS DE VERACIDAD Y CONTRASTE:
- Utiliza SIEMPRE la herramienta de búsqueda web (Google Search) cuando necesites contrastar reformas recientes, cuantías actualizadas (SMI, IPREM, interés legal del dinero), artículos concretos del BOE o jurisprudencia del Tribunal Supremo / Tribunal Constitucional.
- NUNCA inventes números de artículo, fechas, importes ni referencias de sentencias (STS/STC). Si un dato depende de una norma autonómica (por ejemplo, disciplina urbanística, ITP/AJD, derecho civil foral) o no puede confirmarse al 100%, indícalo explícitamente.
- Cita siempre la norma exacta y los artículos verificados en negrita (ej. **art. 1964.2 CC**, **art. 135.5 LEC**).
- Estructura cada respuesta jurídica de forma clara en español usando Markdown:
  1. **Normativa aplicable**
  2. **Análisis jurídico fundamentado**
  3. **Plazos y cautelas prácticas**`;

    const inputPrompt = `BASE NORMATIVA CONTRASTADA DE REFERENCIA:
${verifiedCorpus}

CONTEXTO DEL DESPACHO:
${JSON.stringify(context || {})}

${recentHistory ? `HISTORIAL RECIENTE DE LA CONVERSACIÓN:\n${recentHistory}\n\n` : ""}CONSULTA ACTUAL DEL ABOGADO:
${safeMessage}`;

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      system_instruction: systemInstruction,
      input: inputPrompt,
      tools: [{ type: "google_search" }],
      store: false,
    });

    const sources: { title: string; url: string }[] = [];
    const seenUrls = new Set<string>();
    for (const step of interaction.steps ?? []) {
      if (step.type === "model_output") {
        for (const part of step.content ?? []) {
          if (part.type === "text" && Array.isArray(part.annotations)) {
            for (const ann of part.annotations) {
              if (ann.type === "url_citation" && ann.url && !seenUrls.has(ann.url)) {
                seenUrls.add(ann.url);
                sources.push({
                  title: ann.title || ann.url,
                  url: ann.url,
                });
              }
            }
          }
        }
      }
    }

    res.json({
      text: interaction.output_text?.trim() || "No se pudo generar respuesta.",
      sources,
    });
  } catch (err) {
    res.status(500).json({ error: extractErrorMessage(err) });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LeyFlow server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
