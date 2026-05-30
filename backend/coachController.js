import express from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { analyzeStance, chatWithCoach, compareSessions } from './aiService.js';
import pool from './db.js';
import { authenticateToken } from './auth.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function normalizeConfidenceLevel(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    return 'Unknown';
  }

  const normalized = value.trim().toLowerCase();

  if (normalized.includes('high')) return 'High';
  if (normalized.includes('medium')) return 'Medium';
  if (normalized.includes('low')) return 'Low';

  return value.trim().slice(0, 20);
}

router.post('/analyze', authenticateToken, upload.single('stance_image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded.' });

    const playerContext = {
      position: req.user.position,
      experience_level: req.user.experience_level,
    };

    // Call Gemini
    const report = await analyzeStance(req.file.buffer, req.file.mimetype, playerContext);

    const filename = `${Date.now()}-${req.file.originalname}`;
    const uploadPath = path.join(process.cwd(), 'uploads', filename);
    await fs.writeFile(uploadPath, req.file.buffer);
    const imageUrl = `/uploads/${filename}`;

    const score = report.overall_score > 10 ? Math.round(report.overall_score / 10) : report.overall_score;

    const newSession = await pool.query(
      `INSERT INTO sessions 
            (user_id, image_url, overall_score, strengths, flaws, priority_fix, drill_suggestion, confidence_level) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        req.user.id,
        imageUrl,
        score,
        JSON.stringify(report.strengths),
        JSON.stringify(report.flaws),
        report.priority_fix,
        report.drill_suggestion,
        normalizeConfidenceLevel(report.confidence_level),
      ]
    );

    res.json({ success: true, session: newSession.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process coaching request.' });
  }
});

router.get('/history', authenticateToken, async (req, res) => {
  try {
    const history = await pool.query(
      'SELECT * FROM sessions WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(history.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch history.' });
  }
});

router.post('/chat', authenticateToken, async (req, res) => {
  const { session_id, message } = req.body;
  const user_id = req.user.id;

  try {
    if (!session_id || !message) {
      return res.status(400).json({ error: 'session_id and message are required.' });
    }

    // 1. Fetch the exact session from Postgres
    const sessionResult = await pool.query(
      'SELECT * FROM sessions WHERE id = $1 AND user_id = $2',
      [session_id, user_id]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found or unauthorized.' });
    }

    const sessionData = sessionResult.rows[0];

    // 2. Pass the DB context and User context to Gemini
    const reply = await chatWithCoach(req.user, sessionData, message);

    // 3. Return the AI's response
    res.json({ reply });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during chat.' });
  }
});

router.post('/compare', authenticateToken, async (req, res) => {
  const { session_id_1, session_id_2 } = req.body;
  const user_id = req.user.id;

  if (!session_id_1 || !session_id_2) {
    return res.status(400).json({ error: 'Please provide two session IDs to compare.' });
  }

  try {
    // Fetch both sessions and ensure they belong to this exact user
    const sessionsResult = await pool.query(
      'SELECT * FROM sessions WHERE id IN ($1, $2) AND user_id = $3 ORDER BY created_at ASC',
      [session_id_1, session_id_2, user_id]
    );

    if (sessionsResult.rows.length !== 2) {
      return res.status(404).json({ error: 'Could not find both sessions, or they do not belong to you.' });
    }

    // Because of the ORDER BY ASC, index 0 is always the older session
    const olderSession = sessionsResult.rows[0];
    const newerSession = sessionsResult.rows[1];

    const comparisonReport = await compareSessions(req.user, olderSession, newerSession);

    res.json({ success: true, comparison: comparisonReport });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during comparison.' });
  }
});

export default router;
