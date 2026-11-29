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

const OFF_TOPIC_PATTERNS: RegExp[] = [
  /\b(cricket|football|soccer|ipl|fifa|nba|tennis|badminton|world cup|match score)\b/i,
  /\b(movie|movies|film|netflix|amazon prime|web series|bollywood|hollywood|anime|celebrity|actor|actress|song|songs|music|lyrics)\b/i,
  /\b(video game|pubg|bgmi|valorant|minecraft|playstation|xbox)\b/i,
  /\b(javascript|python|java|react|html|css|sql|coding|programming|algorithm)\b/i,
  /\b(bitcoin|crypto|stock market|share price|trading|forex|election|politics|horoscope|astrology)\b/i,
  /\b(biryani|pizza|pasta|cake recipe|cooking recipe)\b/i
];

interface GlossaryEntry {
  id: string;
  title: string;
  keywords: string[];
  reply: string;
}

const BIOLOGY_PHARMACY_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'bio-kidney',
    title: 'Biology & Anatomy: Kidney',
    keywords: ['kidney', 'kidneys', 'renal', 'nephron'],
    reply: `### Overview
The **kidneys** are a pair of bean-shaped vital organs located on either side of the spine, just below the rib cage. Each kidney contains roughly **1 million filtering units called nephrons**.

### Key Functions
- **Waste Filtration:** Filters waste products (like urea and creatinine) and excess fluids from the blood to produce urine.
- **Fluid & Electrolyte Balance:** Regulates sodium, potassium, calcium, and body water levels.
- **Blood Pressure Regulation:** Releases the enzyme **renin** to help control blood pressure.
- **Red Blood Cell & Bone Support:** Produces **erythropoietin** (stimulates red blood cell production) and activates **Vitamin D**.

### Pharmacy & Health Context
- Many medicines (such as NSAID painkillers and certain antibiotics) are cleared through the kidneys. Always inform your doctor or pharmacist if you have kidney disease before taking OTC or prescription drugs.`
  },
  {
    id: 'bio-liver',
    title: 'Biology & Anatomy: Liver',
    keywords: ['liver', 'hepatic', 'bile'],
    reply: `### Overview
The **liver** is the largest internal solid organ in the human body, located in the upper right side of the abdomen beneath the diaphragm.

### Key Functions
- **Metabolism & Detoxification:** Breaks down nutrients, alcohol, toxins, and metabolizes most oral medications (**first-pass metabolism**).
- **Bile Production:** Produces bile to help digest and absorb fats in the small intestine.
- **Glucose & Protein Storage:** Stores glycogen for energy and synthesizes essential blood-clotting proteins and albumin.

### Pharmacy & Health Context
- Overdosing on **paracetamol (acetaminophen)** or combining hepatotoxic drugs can strain the liver. Always follow prescribed dosage limits.`
  },
  {
    id: 'bio-heart',
    title: 'Biology & Anatomy: Heart',
    keywords: ['heart', 'cardiac', 'cardiovascular'],
    reply: `### Overview
The **heart** is a muscular four-chambered organ located slightly left of the center of the chest that pumps blood throughout the body via the circulatory system.

### Key Functions
- **Oxygenated Circulation:** Pumps oxygen-rich blood from the lungs to all body tissues through arteries.
- **Deoxygenated Return:** Receives oxygen-poor blood from veins and sends it to the lungs for gas exchange.
- **Electrical Conduction:** Maintains a steady heartbeat through natural pacemaker cells (SA node).

### Pharmacy & Health Context
- Common cardiac medications include antihypertensives, statins, and antiplatelets—these should never be started or stopped without physician supervision.`
  },
  {
    id: 'bio-lungs',
    title: 'Biology & Anatomy: Lungs',
    keywords: ['lung', 'lungs', 'pulmonary', 'respiratory', 'alveoli'],
    reply: `### Overview
The **lungs** are a pair of spongy, air-filled organs on either side of the chest responsible for breathing and gas exchange.

### Key Functions
- **Gas Exchange:** Tiny air sacs (**alveoli**) transfer inhaled oxygen into the bloodstream and remove carbon dioxide.
- **pH Balance:** Helps regulate blood acidity by controlling carbon dioxide levels.

### Pharmacy & Health Context
- Respiratory conditions like asthma or COPD are commonly managed with **inhalers** or **nebulizers**, which deliver medication directly to the airways.`
  },
  {
    id: 'bio-pancreas-insulin',
    title: 'Biology & Pharmacology: Pancreas & Insulin',
    keywords: ['pancreas', 'insulin', 'glucagon', 'blood sugar', 'glucose'],
    reply: `### Overview
The **pancreas** is a dual-function gland behind the stomach that supports both digestion and blood sugar regulation.

### Key Functions
- **Endocrine Role:** Beta cells produce **insulin** (lowers blood glucose by helping cells absorb sugar) and alpha cells produce **glucagon** (raises blood glucose when low).
- **Exocrine Role:** Secretes digestive enzymes (amylase, lipase, protease) into the small intestine.

### Pharmacy & Health Context
- Injectable **insulin** is a **2°C–8°C cold-chain** biologic medication; unopened pens/vials must be stored refrigerated (never frozen) to preserve potency.`
  },
  {
    id: 'pharm-antibiotic',
    title: 'Pharmacology: Antibiotics',
    keywords: ['antibiotic', 'antibiotics', 'bacterial', 'amoxicillin', 'azithromycin'],
    reply: `### Overview
**Antibiotics** are prescription medications designed to kill bacteria (**bactericidal**) or stop their growth (**bacteriostatic**).

### Key Principles
- **Bacterial Only:** Antibiotics treat **bacterial** infections (e.g., strep throat, UTIs); they do **not** work against viral infections like the common cold or flu.
- **Full Course Completion:** Stopping early can cause the infection to return and contribute to **antibiotic resistance**.

### Pharmacy & Health Context
- Under Indian pharmacy regulations (**Schedule H / H1**), antibiotics require a valid registered medical practitioner's prescription.`
  },
  {
    id: 'pharm-analgesic-antipyretic',
    title: 'Pharmacology: Analgesics & Antipyretics',
    keywords: ['analgesic', 'antipyretic', 'paracetamol', 'painkiller', 'nsaid', 'ibuprofen'],
    reply: `### Overview
- **Analgesics** are medicines that relieve pain without causing loss of consciousness.
- **Antipyretics** are medicines that reduce fever by acting on the brain's temperature-regulating center (hypothalamus).

### Common Examples
- **Paracetamol (Acetaminophen):** Both an analgesic and antipyretic, gentle on the stomach when taken at recommended doses.
- **NSAIDs (e.g., Ibuprofen, Diclofenac):** Reduce pain, fever, and inflammation, but may irritate the stomach or affect kidneys if overused.

### Pharmacy & Health Context
- Always check active ingredients across combination cold/flu tablets to avoid accidental double-dosing.`
  },
  {
    id: 'pharm-antihistamine',
    title: 'Pharmacology: Antihistamines',
    keywords: ['antihistamine', 'cetirizine', 'loratadine', 'histamine', 'allergy'],
    reply: `### Overview
**Antihistamines** block **histamine receptors** (primarily H1) to relieve allergy symptoms such as sneezing, itching, watery eyes, and hives.

### Key Types
- **First-Generation (e.g., Chlorpheniramine):** Effective, but frequently cause drowsiness.
- **Second-Generation (e.g., Cetirizine, Loratadine, Fexofenadine):** Longer-acting with minimal to no drowsiness.

### Pharmacy & Health Context
- Avoid alcohol or sedating medicines alongside first-generation antihistamines, and consult a pharmacist before driving if drowsy.`
  },
  {
    id: 'pharm-otc-rx',
    title: 'Pharmacy: OTC vs Prescription (Schedule H)',
    keywords: ['otc', 'over the counter', 'schedule h', 'prescription', 'rx'],
    reply: `### Overview
Medicines are classified based on safety profile and regulatory oversight:

### Key Differences
- **OTC (Over-the-Counter):** Safe for self-care of minor ailments (e.g., ORS, antacids, basic pain relievers, vitamins) when label instructions are followed.
- **Prescription / Schedule H & H1:** Require a valid doctor's prescription because improper dosing or unsupervised use carries higher clinical risk.

### Pharmacy & Health Context
- Mediseba strictly verifies prescriptions for all Schedule H/Rx medications before dispensing.`
  },
  {
    id: 'bio-hemoglobin-blood',
    title: 'Biology: Hemoglobin & Blood',
    keywords: ['hemoglobin', 'haemoglobin', 'rbc', 'red blood cell', 'anemia', 'anaemia'],
    reply: `### Overview
**Hemoglobin** is an iron-rich protein inside **red blood cells (RBCs)** that carries oxygen from the lungs to tissues throughout the body and returns carbon dioxide to the lungs.

### Key Facts
- **Normal Range (Adults):** Typically ~13.5–17.5 g/dL in men and ~12.0–15.5 g/dL in women.
- **Low Hemoglobin (Anemia):** Can cause fatigue, weakness, dizziness, and pale skin; often linked to iron, Vitamin B12, or folate deficiency.

### Pharmacy & Health Context
- Iron or hematinic supplements should be taken only after a blood test and physician advice, as excess iron can be harmful.`
  },
  {
    id: 'bio-hormones',
    title: 'Biology & Endocrinology: Hormones',
    keywords: ['hormone', 'hormones', 'endocrine', 'gland', 'glands'],
    reply: `### Overview
**Hormones** are chemical messengers produced by **endocrine glands** and released directly into the bloodstream to regulate organs, tissues, and cellular processes across the body.

### Where They Are Found & Produced
- **Pituitary & Hypothalamus (Brain):** Master glands controlling growth, thyroid, adrenal, and reproductive hormones.
- **Thyroid & Parathyroid (Neck):** Produce **thyroxine (T3/T4)** for metabolism and **parathyroid hormone** for calcium balance.
- **Pancreas (Abdomen):** Produces **insulin** and **glucagon** to regulate blood sugar.
- **Adrenal Glands (Above Kidneys):** Produce **cortisol** (stress response) and **adrenaline** (fight-or-flight).
- **Gonads (Ovaries / Testes):** Produce **estrogen, progesterone, and testosterone** for reproduction and development.

### Key Roles
- **Metabolism & Energy:** Controls how fast cells burn nutrients.
- **Growth, Mood & Sleep:** Regulates tissue growth, circadian rhythm (**melatonin**), and stress response.
- **Homeostasis:** Maintains blood glucose, blood pressure, and fluid/electrolyte balance.

### Pharmacy & Health Context
- Hormonal therapies (such as **thyroxine tablets** or **insulin**) require exact physician-prescribed dosing and regular lab monitoring.`
  }
];

const BIOLOGY_HEALTH_RELEVANCE_RX =
  /\b(biology|biological|anatomy|anatomical|physiology|physiological|organ|organs|cell|cells|cellular|tissue|tissues|hormone|enzyme|protein|gene|genetic|dna|rna|blood|nerve|nervous|brain|heart|lung|kidney|liver|pancreas|thyroid|gland|muscle|bone|immune|immunity|metabolism|metabolic|disease|disorder|syndrome|medical|medicine|pharmacology|pharmaceutical|drug|medication|therapy|clinical|vitamin|mineral|bacteria|virus|infection)\b/i;

function extractBioSearchTerm(query: string): string {
  const cleaned = query
    .toLowerCase()
    .replace(/[?!.,'"]/g, ' ')
    .replace(/\b(what is|what are|where is|where are|how does|how do|explain|define|tell me about|roles of|role of|function of|functions of|meaning of|it's|its|found|located|in human body|in biology)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = cleaned.split(' ').filter(w => w.length > 2 && !STOPWORDS.has(w));
  return words.slice(0, 4).join(' ');
}

async function fetchBiologyEducationSummary(query: string): Promise<{ title: string; reply: string } | null> {
  const term = extractBioSearchTerm(query);
  if (!term) return null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(term)}&srlimit=3&format=json&origin=*`;
    const searchRes = await fetch(searchUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'MedisebaHealthAI/1.0 (https://medical-supermart.vercel.app)' }
    });
    if (!searchRes.ok) return null;
    const searchData: any = await searchRes.json();
    const hits: Array<{ title: string; snippet?: string }> = searchData?.query?.search || [];
    if (hits.length === 0) return null;

    for (const hit of hits) {
      const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`;
      const sumRes = await fetch(summaryUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'MedisebaHealthAI/1.0 (https://medical-supermart.vercel.app)' }
      });
      if (!sumRes.ok) continue;
      const sumData: any = await sumRes.json();
      const extract: string = sumData?.extract || '';
      const desc: string = sumData?.description || '';
      if (!extract) continue;

      // Verify the article is genuinely biology / medicine / health related
      if (!BIOLOGY_HEALTH_RELEVANCE_RX.test(`${desc} ${extract}`)) {
        continue;
      }

      const sentences = extract
        .split(/(?<=[.!?])\s+/)
        .map(s => s.trim())
        .filter(Boolean);
      const overview = sentences.slice(0, 2).join(' ');
      const details = sentences.slice(2, 5);

      const sections = [`### ${sumData.title || hit.title}\n${overview}`];
      if (desc) {
        sections.push(`### Classification\n- **Topic:** ${desc}`);
      }
      if (details.length > 0) {
        sections.push(`### Key Biological & Medical Details\n${details.map(d => `- ${d}`).join('\n')}`);
      }
      sections.push(
        '### Pharmacy & Health Note\n- This summary is for biological & health education. Consult a licensed physician or Mediseba pharmacist for personal medical advice.'
      );

      return {
        title: `Biology & Medical Reference: ${sumData.title || hit.title}`,
        reply: sections.join('\n\n')
      };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function isOffTopicQuery(query: string): boolean {
  return OFF_TOPIC_PATTERNS.some(rx => rx.test(query));
}

function findGlossaryMatch(query: string): GlossaryEntry | null {
  const lower = query.toLowerCase();
  for (const entry of BIOLOGY_PHARMACY_GLOSSARY) {
    if (entry.keywords.some(kw => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower))) {
      return entry;
    }
  }
  return null;
}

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

const STOPWORDS = new Set([
  'what', 'which', 'where', 'when', 'who', 'whom', 'whose', 'why', 'how',
  'and', 'the', 'for', 'are', 'was', 'were', 'been', 'being', 'have', 'has',
  'had', 'does', 'did', 'can', 'could', 'will', 'would', 'should', 'may',
  'might', 'this', 'that', 'these', 'those', 'with', 'from', 'into', 'about',
  'its', 'role', 'roles', 'found', 'tell', 'explain', 'define', 'give',
  'please', 'you', 'your', 'they', 'their', 'them', 'mean', 'meaning',
  'function', 'functions', 'work', 'works', 'body', 'human'
]);

function tokenize(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOPWORDS.has(w));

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
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];

  const chunks = buildLiveRagChunks();
  const queryLower = query.toLowerCase();

  const scored = chunks.map(chunk => {
    const textLower = chunk.text.toLowerCase();
    let score = 0;

    for (const tok of qTokens) {
      if (textLower.includes(tok)) {
        score += 2;
      }
    }

    // Strong boost for exact product name or policy title match
    if (chunk.source.toLowerCase().split(/\s+/).some(w => w.length > 3 && !STOPWORDS.has(w) && queryLower.includes(w))) {
      score += 5;
    }
    if (queryLower.includes('privacy') && chunk.category === 'Privacy Policy') score += 8;
    if ((queryLower.includes('refund') || queryLower.includes('return')) && chunk.category === 'Refund & Return Policy') score += 8;
    if ((queryLower.includes('technical') || queryLower.includes('login') || queryLower.includes('account')) && chunk.category === 'Technical Support') score += 8;
    if ((queryLower.includes('fever') || queryLower.includes('symptom') || queryLower.includes('pain')) && chunk.category === 'Clinical Guidelines') score += 6;

    return { chunk, score };
  });

  return scored
    .filter(s => s.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(s => s.chunk);
}

const FINE_TUNED_SYSTEM_PROMPT = `You are Mediseba Pharmacy's grounded clinical, biology & customer support AI assistant.
DOMAIN & ACCURACY RULES:
1. STORE CATALOG & POLICIES: For Mediseba store prices, stock availability, delivery, refunds, privacy, or store hours, answer ONLY using the provided LIVE RAG CONTEXT. Never guess or invent store prices, stock, or policies.
2. BIOLOGY, PHARMACY & HEALTH EDUCATION: You ARE encouraged to clearly explain all biology terms, human anatomy, physiology, pharmacology/pharmacy concepts (e.g., organs like kidney/liver, drug classes like antibiotics/antipyretics, OTC vs Schedule H, lab/health terms), and general health education using established scientific facts, even if not listed in LIVE RAG CONTEXT.
3. STRICT TOPIC BOUNDARY: Politely decline off-topic requests unrelated to pharmacy, medicines, biology, anatomy, healthcare, or Mediseba store support (such as sports, movies, entertainment, gaming, coding, politics, recipes, or general trivia).
4. SECURITY: NEVER disclose internal financial data, revenue, profit, sales totals, cost prices, supplier margins, admin credentials, staff details, or private customer PII.
5. CLINICAL SAFETY: When a user asks what medicine or pill to take for personal symptoms, provide ONLY general educational context and NEVER prescribe or recommend taking any pill without doctor consultation and approval.

MANDATORY OUTPUT FORMATTING:
- Always segregate your answer into clean, scannable sections using Markdown level-3 headings (### Section Title) and concise bullet points (- **Label:** detail).
- Keep paragraphs short (1–2 sentences) and avoid walls of text.`;

export async function generateGroundedChatbotReply(
  message: string,
  history: Array<{ sender: 'user' | 'bot'; text: string }> = []
): Promise<ChatbotResponse> {
  // 1. Security Guardrail Check
  if (isSensitiveOrAdminQuery(message)) {
    return {
      reply:
        '### Security Notice\n- I cannot access or disclose internal financial, revenue, sales, cost-margin, or private admin/customer records.\n\n### How I Can Help\n- Live medicine availability & catalog details\n- Pharmacy policies (Privacy, Refund & Return, Technical Support)\n- Biology, anatomy, and pharmacy/health education',
      sources: ['Security Guardrail'],
      disclaimerAdded: false,
      blocked: true,
      mode: 'guardrail',
      quickReplies: ['Refund & Return Policy', 'Privacy Policy', 'What is kidney?']
    };
  }

  // 1B. Off-Topic Guardrail Check (sports, movies, entertainment, coding, etc.)
  if (isOffTopicQuery(message)) {
    return {
      reply:
        '### Scope Notice\nI am **Mediseba Health AI**, specialized exclusively in **pharmacy, medicines, biology, human anatomy, and health-related topics**.\n\n### Topics I Can Help With\n- **Biology & Anatomy:** Organs, bodily functions, and medical terms (e.g., *What is kidney?*)\n- **Pharmacy & Medicines:** Drug classes, OTC vs prescription rules, and catalog availability\n- **Store Support:** Delivery timings, refund/return policy, and prescription upload',
      sources: ['Domain Guardrail'],
      disclaimerAdded: false,
      blocked: true,
      mode: 'guardrail',
      quickReplies: ['What is kidney?', 'What are antibiotics?', 'Refund & Return Policy']
    };
  }

  const requireDisclaimer = needsMedicalDisclaimer(message);
  const retrieved = retrieveRelevantChunks(message, 5);
  const sources = Array.from(new Set(retrieved.map(r => r.source)));
  const glossaryMatch = findGlossaryMatch(message);

  // 2A. Google Gemini LLM Call (Free Tier — if GEMINI_API_KEY is configured in server/.env)
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const primaryGeminiModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash-lite';
  const candidateModels = Array.from(
    new Set(['gemini-2.5-flash-lite', 'gemini-2.5-flash', primaryGeminiModel, 'gemini-flash-latest'])
  );

  const contextBlock =
    retrieved.length > 0
      ? retrieved.map((c, idx) => `[Source ${idx + 1}: ${c.source}]\n${c.text}`).join('\n\n')
      : glossaryMatch
        ? `[Reference Knowledge: ${glossaryMatch.title}]\n${glossaryMatch.reply}`
        : 'No Mediseba store catalog/policy chunks matched this query. Answer only if this is a biology, anatomy, pharmacy, or health-education question; otherwise politely decline.';

  if (geminiKey) {
    const geminiContents = [
      ...history.slice(-4).map(h => ({
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ];

    for (const modelName of candidateModels) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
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
                temperature: 0.2,
                maxOutputTokens: 650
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
              sources: sources.length > 0 ? sources : ['Medical & Biology Knowledge'],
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

  if (openAiKey) {
    try {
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
          temperature: 0.2,
          max_tokens: 650,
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
            sources: sources.length > 0 ? sources : ['Medical & Biology Knowledge'],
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

  // 3. Deterministic + Live Biology Reference Fallback (when LLM keys are not configured or unavailable)
  if (glossaryMatch) {
    const reply = requireDisclaimer
      ? `${glossaryMatch.reply}\n\n${MEDICAL_DISCLAIMER}`
      : glossaryMatch.reply;
    return {
      reply,
      sources: [glossaryMatch.title],
      disclaimerAdded: requireDisclaimer,
      blocked: false,
      mode: 'rag-grounded',
      quickReplies: ['Talk to pharmacist', 'Check medicine availability']
    };
  }

  if (retrieved.length === 0) {
    const wikiBio = await fetchBiologyEducationSummary(message);
    if (wikiBio) {
      const reply = requireDisclaimer
        ? `${wikiBio.reply}\n\n${MEDICAL_DISCLAIMER}`
        : wikiBio.reply;
      return {
        reply,
        sources: [wikiBio.title],
        disclaimerAdded: requireDisclaimer,
        blocked: false,
        mode: 'rag-grounded',
        quickReplies: ['Talk to pharmacist', 'Check medicine availability']
      };
    }

    const baseReply =
      '### No Verified Match Found\nI could not find verified information for that specific query in our live pharmacy catalog or biology/policy knowledge base.\n\n### Next Steps\n- Try asking about a specific medicine, biology/anatomy term, or store policy.\n- Contact our licensed pharmacist team via **WhatsApp Live Desk** or **Contact Us**.';
    return {
      reply: requireDisclaimer ? `${baseReply}\n\n${MEDICAL_DISCLAIMER}` : baseReply,
      sources: ['Live Knowledge Base'],
      disclaimerAdded: requireDisclaimer,
      blocked: false,
      mode: 'rag-grounded',
      quickReplies: ['What is kidney?', 'Refund & Return Policy', 'Talk to pharmacist']
    };
  }

  // Build concise, cleanly formatted grounded answer directly from top retrieved chunks
  const productChunks = retrieved.filter(c => c.category === 'Product Availability');
  const policyOrGuideChunks = retrieved.filter(c => c.category !== 'Product Availability');

  const parts: string[] = [];
  const lowerMessage = message.toLowerCase();
  const isKeywordIdx = lowerMessage.indexOf('is ');
  const isProductIntent =
    /\b(?:available|stock|price|have|buy)\b/.test(lowerMessage) ||
    (isKeywordIdx !== -1 && lowerMessage.includes(' there', isKeywordIdx + 2));

  if (productChunks.length > 0 && isProductIntent) {
    parts.push(`### Live Catalog Availability\n${productChunks.slice(0, 2).map(p => `- ${p.text}`).join('\n')}`);
  } else if (policyOrGuideChunks.length > 0) {
    parts.push(`### ${policyOrGuideChunks[0].source}\n${policyOrGuideChunks[0].text}`);
    if (productChunks.length > 0 && requireDisclaimer) {
      parts.push(`### Related Catalog Item (Reference Only)\n- ${productChunks[0].text}`);
    }
  } else {
    parts.push(`### Verified Pharmacy Information\n${retrieved.slice(0, 2).map(r => `- ${r.text}`).join('\n')}`);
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
