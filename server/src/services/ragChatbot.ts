import { db } from '../data/store.js';

export interface RagChunk {
  id: string;
  source: string;
  category: string;
  text: string;
}

export interface ChatbotResponse {
  reply: string;
  sources: string[];
  disclaimerAdded: boolean;
  blocked: boolean;
  mode: 'gemini-rag' | 'openai-rag' | 'rag-grounded' | 'guardrail';
  quickReplies?: string[];
}

const MEDICAL_DISCLAIMER =
  '⚠️ Educational Disclaimer: This information is strictly for educational purposes only. Never take any pill or medication without proper consultation and doctor approval.';

const SENSITIVE_PATTERNS: RegExp[] = [
  /\b(revenue|profit|p&l|pnl|turnover|gross margin|net margin|earnings|income)\b/i,
  /\b(total sales|daily sales|monthly sales|sales report|sales figure|financial|finance report)\b/i,
  /\b(cost price|purchase price|buying price|wholesale price|supplier rate|margin)\b/i,
  /\b(admin password|password hash|secret key|api key|openai_api_key|jwt|totp|2fa secret|otp secret)\b/i,
  /\b(audit log|staff salary|salaries|payroll|bank account|tax filing|gst return)\b/i,
  /\b(customer list|all customers|customer phone|customer email|customer address|db\.json|database dump)\b/i
];

const SYMPTOM_OR_MED_ADVICE_PATTERNS: RegExp[] = [
  /\b(fever|headache|cold|cough|flu|pain|ache|infection|allergy|vomiting|diarrhea|nausea|acidity|migraine|bp|diabetes|sugar)\b/i,
  /\b(which medicine|what medicine|what pill|which tablet|what should i take|recommend.*medicine|suggest.*medicine|dosage|dose for|cure for|treat)\b/i
];

const SYNONYM_MAP: Record<string, string[]> = {
  fever: ['paracetamol', 'antipyretic', 'temperature', 'hydration', 'ors'],
  headache: ['paracetamol', 'pain', 'migraine'],
  cold: ['allergy', 'cetirizine', 'antihistamine', 'flu'],
  refund: ['return', 'replacement', 'policy', 'days'],
  return: ['refund', 'replacement', 'policy'],
  privacy: ['dpdp', 'data', 'protection', 'prescription'],
  available: ['stock', 'price', 'prescription'],
  stock: ['available', 'price'],
  login: ['sign', 'otp', 'google', 'facebook', 'account', 'technical'],
  technical: ['account', 'login', 'track', 'order', 'session'],
  delivery: ['express', 'hour', 'cold-chain', 'shipping']
};

export function isSensitiveOrAdminQuery(query: string): boolean {
  return SENSITIVE_PATTERNS.some(rx => rx.test(query));
}

export function needsMedicalDisclaimer(query: string): boolean {
  return SYMPTOM_OR_MED_ADVICE_PATTERNS.some(rx => rx.test(query));
}

function tokenize(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2);

  const expanded = new Set<string>(base);
  for (const token of base) {
    const syns = SYNONYM_MAP[token];
    if (syns) syns.forEach(s => expanded.add(s));
  }
  return Array.from(expanded);
}

/**
 * Builds a fresh, live RAG index from current server state.
 * Strictly excludes all sensitive financial, cost, supplier, and private user fields.
 */
export function buildLiveRagChunks(): RagChunk[] {
  const chunks: RagChunk[] = [];

  // 1. Live Knowledge Base & Policy Guidelines
  for (const doc of db.getKnowledgeDocs()) {
    chunks.push({
      id: doc.id,
      source: doc.title,
      category: doc.category,
      text: `${doc.title} (${doc.category}): ${doc.content}`
    });
  }

  // 2. Live Public Product Catalog (Public fields ONLY — no costPrice, margin, or supplier internals)
  for (const p of db.getProducts()) {
    const stockStatus = p.stockQuantity > 0 ? 'Currently In Stock (Available)' : 'Currently Out of Stock';
    const rxText = p.requiresPrescription
      ? 'Requires valid Doctor Prescription (Schedule H/Rx)'
      : 'Over-the-Counter (OTC, no prescription required)';
    chunks.push({
      id: `prod-${p.id}`,
      source: `Product Catalog: ${p.name}`,
      category: 'Product Availability',
      text: `Medicine/Product: ${p.name} by ${p.brand}. Generic/Salt: ${p.genericName || 'N/A'}. Category: ${p.category}. Unit: ${p.unit}. Price: ₹${p.sellingPrice} (MRP ₹${p.mrp}). Status: ${stockStatus}. ${rxText}. Description: ${p.description || ''}`
    });
  }

  // 3. Live CMS Content (FAQs, Store Contact & Hours)
  const cms = db.getCmsContent();
  if (cms) {
    if (Array.isArray(cms.faqs)) {
      for (const faq of cms.faqs) {
        chunks.push({
          id: `faq-${faq.id}`,
          source: `FAQ: ${faq.category}`,
          category: 'FAQ',
          text: `FAQ (${faq.category}) — Q: ${faq.question} A: ${faq.answer}`
        });
      }
    }
    if (cms.contactFooter) {
      const cf = cms.contactFooter;
      chunks.push({
        id: 'cms-contact',
        source: 'Store Contact & Hours',
        category: 'Store Info',
        text: `${cf.brandName} Address: ${cf.address}. Helpline: ${cf.phone}, Emergency: ${cf.emergencyPhone}, Email: ${cf.email}. Hours: ${cf.hours}. Licenses: ${cf.drugLicenses}.`
      });
    }
  }

  return chunks;
}

export function retrieveRelevantChunks(query: string, topK = 5): RagChunk[] {
  const chunks = buildLiveRagChunks();
  const queryLower = query.toLowerCase();
  const qTokens = tokenize(query);

  const scored = chunks.map(chunk => {
    const textLower = chunk.text.toLowerCase();
    let score = 0;

    for (const tok of qTokens) {
      if (textLower.includes(tok)) {
        score += 2;
      }
    }

    // Strong boost for exact product name or policy title match
    if (chunk.source.toLowerCase().split(/\s+/).some(w => w.length > 3 && queryLower.includes(w))) {
      score += 5;
    }
    if (queryLower.includes('privacy') && chunk.category === 'Privacy Policy') score += 8;
    if ((queryLower.includes('refund') || queryLower.includes('return')) && chunk.category === 'Refund & Return Policy') score += 8;
    if ((queryLower.includes('technical') || queryLower.includes('login') || queryLower.includes('account')) && chunk.category === 'Technical Support') score += 8;
    if ((queryLower.includes('fever') || queryLower.includes('symptom') || queryLower.includes('pain')) && chunk.category === 'Clinical Guidelines') score += 6;

    return { chunk, score };
  });

  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(s => s.chunk);
}

const FINE_TUNED_SYSTEM_PROMPT = `You are Mediseba Pharmacy's grounded clinical & customer support AI assistant.
STRICT RULES (ZERO HALLUCINATION):
1. Answer ONLY using the facts present in the provided LIVE RAG CONTEXT below.
2. If the answer is not in the LIVE RAG CONTEXT, clearly state that you do not have verified data on that topic and offer to connect the user with our licensed pharmacist. NEVER guess or invent medicine names, prices, stock availability, or company policies.
3. NEVER disclose or discuss internal financial data, revenue, profit, sales totals, cost prices, supplier margins, admin credentials, staff details, or private customer PII.
4. When a user asks what medicine or pill to take for symptoms (like fever, headache, cold, pain), provide ONLY general educational context from the guidelines and NEVER prescribe or recommend taking any pill without proper doctor consultation and approval.
5. Keep responses concise, helpful, and well-structured.`;

export async function generateGroundedChatbotReply(
  message: string,
  history: Array<{ sender: 'user' | 'bot'; text: string }> = []
): Promise<ChatbotResponse> {
  // 1. Security Guardrail Check
  if (isSensitiveOrAdminQuery(message)) {
    return {
      reply:
        '🔒 Security Notice: I cannot access or disclose internal financial, revenue, sales, cost-margin, or private admin/customer records. I can help you with live medicine availability, pharmacy policies (privacy, refund, technical support), and general educational health information.',
      sources: ['Security Guardrail'],
      disclaimerAdded: false,
      blocked: true,
      mode: 'guardrail',
      quickReplies: ['Refund & Return Policy', 'Privacy Policy', 'Check medicine availability']
    };
  }

  const requireDisclaimer = needsMedicalDisclaimer(message);
  const retrieved = retrieveRelevantChunks(message, 5);
  const sources = Array.from(new Set(retrieved.map(r => r.source)));

  // 2A. Google Gemini LLM Call (Free Tier — if GEMINI_API_KEY is configured in server/.env)
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const primaryGeminiModel = process.env.GEMINI_MODEL?.trim() || 'gemini-flash-latest';
  const candidateModels = Array.from(
    new Set([primaryGeminiModel, 'gemini-flash-latest', 'gemini-2.5-flash-lite'])
  );

  if (geminiKey && retrieved.length > 0) {
    const contextBlock = retrieved
      .map((c, idx) => `[Source ${idx + 1}: ${c.source}]\n${c.text}`)
      .join('\n\n');

    const geminiContents = [
      ...history.slice(-4).map(h => ({
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ];

    for (const modelName of candidateModels) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6500);
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: `${FINE_TUNED_SYSTEM_PROMPT}\n\nLIVE RAG CONTEXT:\n${contextBlock}` }]
              },
              contents: geminiContents,
              generationConfig: {
                temperature: 0.1,
                maxOutputTokens: 420
              }
            })
          }
        );

        if (geminiRes.ok) {
          const data: any = await geminiRes.json();
          let llmText =
            data?.candidates?.[0]?.content?.parts
              ?.map((p: any) => p.text || '')
              .join('')
              .trim() || '';
          if (llmText) {
            if (requireDisclaimer && !llmText.toLowerCase().includes('educational purposes only')) {
              llmText = `${llmText}\n\n${MEDICAL_DISCLAIMER}`;
            }
            return {
              reply: llmText,
              sources,
              disclaimerAdded: requireDisclaimer,
              blocked: false,
              mode: 'gemini-rag'
            };
          }
        }
      } catch {
        // Try next candidate Gemini model or fall back to grounded RAG
      } finally {
        clearTimeout(timeoutId);
      }
    }
  }

  // 2B. OpenAI LLM Call (if OPENAI_API_KEY is configured in server/.env)
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const openAiModel = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

  if (openAiKey && retrieved.length > 0) {
    try {
      const contextBlock = retrieved
        .map((c, idx) => `[Source ${idx + 1}: ${c.source}]\n${c.text}`)
        .join('\n\n');

      const recentHistory = history.slice(-4).map(h => ({
        role: h.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: h.text
      }));

      const apiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`
        },
        body: JSON.stringify({
          model: openAiModel,
          temperature: 0.1,
          max_tokens: 420,
          messages: [
            { role: 'system', content: FINE_TUNED_SYSTEM_PROMPT },
            { role: 'system', content: `LIVE RAG CONTEXT:\n${contextBlock}` },
            ...recentHistory,
            { role: 'user', content: message }
          ]
        })
      });

      if (apiRes.ok) {
        const data: any = await apiRes.json();
        let llmText = data?.choices?.[0]?.message?.content?.trim() || '';
        if (llmText) {
          if (requireDisclaimer && !llmText.toLowerCase().includes('educational purposes only')) {
            llmText = `${llmText}\n\n${MEDICAL_DISCLAIMER}`;
          }
          return {
            reply: llmText,
            sources,
            disclaimerAdded: requireDisclaimer,
            blocked: false,
            mode: 'openai-rag'
          };
        }
      }
    } catch {
      // Fall back cleanly to deterministic grounded RAG response
    }
  }

  // 3. Zero-Hallucination Grounded RAG Fallback (when OPENAI_API_KEY is not set)
  if (retrieved.length === 0) {
    const baseReply =
      'I could not find verified information for that specific query in our live pharmacy catalog or policy guidelines. To avoid giving inaccurate information, please contact our licensed pharmacist team or submit a query via Contact Us.';
    return {
      reply: requireDisclaimer ? `${baseReply}\n\n${MEDICAL_DISCLAIMER}` : baseReply,
      sources: ['Live Knowledge Base'],
      disclaimerAdded: requireDisclaimer,
      blocked: false,
      mode: 'rag-grounded',
      quickReplies: ['Refund & Return Policy', 'Privacy Policy', 'Talk to pharmacist']
    };
  }

  // Build concise grounded answer directly from top retrieved chunks
  const productChunks = retrieved.filter(c => c.category === 'Product Availability');
  const policyOrGuideChunks = retrieved.filter(c => c.category !== 'Product Availability');

  const parts: string[] = [];
  const lowerMessage = message.toLowerCase();
  const isKeywordIdx = lowerMessage.indexOf('is ');
  const isProductIntent =
    /\b(?:available|stock|price|have|buy)\b/.test(lowerMessage) ||
    (isKeywordIdx !== -1 && lowerMessage.includes(' there', isKeywordIdx + 2));

  if (productChunks.length > 0 && isProductIntent) {
    parts.push(productChunks.slice(0, 2).map(p => `• ${p.text}`).join('\n'));
  } else if (policyOrGuideChunks.length > 0) {
    parts.push(policyOrGuideChunks[0].text);
    if (productChunks.length > 0 && requireDisclaimer) {
      parts.push(`Related catalog item (for reference only): ${productChunks[0].text}`);
    }
  } else {
    parts.push(retrieved.slice(0, 2).map(r => r.text).join('\n\n'));
  }

  let finalReply = parts.join('\n\n');
  if (requireDisclaimer) {
    finalReply = `${finalReply}\n\n${MEDICAL_DISCLAIMER}`;
  }

  return {
    reply: finalReply,
    sources,
    disclaimerAdded: requireDisclaimer,
    blocked: false,
    mode: 'rag-grounded'
  };
}
