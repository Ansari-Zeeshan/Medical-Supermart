import express from 'express';
import { db } from '../data/store.js';
import { generateGroundedChatbotReply } from '../services/ragChatbot.js';

const router = express.Router();

// POST /api/chatbot/ask - Grounded RAG + OpenAI LLM Chatbot endpoint
router.post('/ask', async (req, res) => {
  const { message, history } = req.body || {};
  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ message: 'Query message is required.' });
  }

  try {
    const result = await generateGroundedChatbotReply(message.trim(), Array.isArray(history) ? history : []);
    res.json(result);
  } catch {
    res.status(500).json({
      reply:
        'Our AI assistant is temporarily unavailable. Please contact our licensed pharmacist desk directly.',
      sources: [],
      disclaimerAdded: false,
      blocked: false,
      mode: 'rag-grounded'
    });
  }
});

// GET /api/chatbot/knowledge - View current RAG guidelines & policy documents
router.get('/knowledge', (_req, res) => {
  res.json({ docs: db.getKnowledgeDocs() });
});

// PUT /api/chatbot/knowledge - Update live guidelines so RAG immediately uses latest data
router.put('/knowledge', (req, res) => {
  const { docs } = req.body || {};
  if (!Array.isArray(docs)) {
    return res.status(400).json({ message: 'docs array is required.' });
  }
  const saved = db.saveKnowledgeDocs(docs);
  res.json({ success: true, docs: saved });
});

export default router;
