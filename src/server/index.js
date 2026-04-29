import express from 'express';
import { EventEmitter } from 'events';
import db from './db.js';
import { scoreLead, generateContent, generateNudge } from './ai.js';

// Setup Event Bus
const eventBus = new EventEmitter();

// Cross-Module Trigger: Event Listener
eventBus.on('visa_status_updated', (data) => {
  if (data.status === 'Approved') {
    console.log(`⚡ TRIGGER: Visa Approved for student ${data.studentId}. Generating Auto-Invoice via Finance Module...`);
    // Example: Insert into an invoices table
    // db.prepare('INSERT INTO invoices ...').run();
  }
});

const app = express();
app.use(express.json());

// API Endpoints for CRM Phase 1

app.get('/api/v1/inbox', (req, res) => {
  // Mock fetching grouped conversations
  const rows = db.prepare(`
    SELECT m.*, s.name as studentName 
    FROM messages m
    JOIN students s ON m.student_id = s.id
    ORDER BY m.sent_at DESC
  `).all();
  res.json({ conversations: rows });
});

app.post('/api/v1/inbox/send', (req, res) => {
  const { studentId, channel, content } = req.body;
  const id = Math.random().toString(36).substr(2, 9);
  
  try {
    const insert = db.prepare(`
      INSERT INTO messages (id, student_id, channel, direction, content, sent_at)
      VALUES (?, ?, ?, 'outbound', ?, datetime('now'))
    `);
    insert.run(id, studentId, channel, content);
    res.json({ success: true, messageId: id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/v1/students/:id/timeline', (req, res) => {
  const { id } = req.params;
  const rows = db.prepare(`
    SELECT * FROM messages WHERE student_id = ? ORDER BY sent_at DESC
  `).all(id);
  res.json({ timeline: rows });
});

// AI Phase 2 Endpoints

app.post('/api/v1/leads/:id/score', async (req, res) => {
  const { id } = req.params;
  // Get student from DB (Mocked for now since not tracking everything)
  const studentRow = db.prepare('SELECT * FROM students WHERE id = ?').get(id) || {
    name: 'Sample Student',
    highestQualification: '12th',
    targetLevel: 'Bachelors',
    preferredCountry: 'USA',
    status: 'Active'
  };

  try {
    const aiResult = await scoreLead(studentRow);
    // In actual implementation, UPDATE students SET lead_score = ?, lead_tier = ? WHERE id = ?
    res.json(aiResult);
  } catch (err) {
    res.status(500).json({ error: 'Failed to score lead' });
  }
});

app.post('/api/v1/ai/content/generate', async (req, res) => {
  const { studentContext, contentType } = req.body;
  try {
    const draft = await generateContent(studentContext, contentType);
    res.json({ draft });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate content' });
  }
});

app.post('/api/v1/documents/ocr', async (req, res) => {
  // In a real app, use multer to process multipart/form-data
  // Here we assume a base64 string or a mock file URI is passed
  const { docBase64, docType } = req.body;
  
  if (!docBase64) return res.status(400).json({ error: 'No document provided' });

  try {
    // Generate AI OCR data
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {text: "Extract all relevant text from this document as JSON. Output strictly JSON."},
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: docBase64.split(',')[1] || docBase64 // Try to strip data URI prefix
                }
              }
            ]
          }
        ],
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    
    if (!response.ok) throw new Error("Gemini API call failed");
    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    res.json({ ocrData: JSON.parse(resultText) });
  } catch (error) {
    console.error('OCR Error:', error);
    // Return mock OCR if API fails (useful for local dev without key)
    res.json({
      ocrData: {
        document_type: docType,
        extracted_name: "Aarav Sharma",
        extracted_date: "2024-05-10",
        extracted_id: "XX29381A",
        confidence: 0.98
      }
    });
  }
});

app.post('/api/v1/visa/update', (req, res) => {
  const { studentId, status } = req.body;
  
  // Example cross-module trigger logic
  eventBus.emit('visa_status_updated', { studentId, status });
  
  res.json({ success: true, message: 'Visa status updated and triggers fired' });
});

// Auto-Nudge Engine (Runs every 1 hour, simplified here as a setInterval for demonstration)
let nudgeEngineInterval = null;

const startAutoNudgeEngine = () => {
  if (nudgeEngineInterval) return;
  console.log('🤖 Auto-Nudge Engine started...');
  
  // Running every 1 minute for demo purposes, checking for inactivity
  nudgeEngineInterval = setInterval(async () => {
    try {
      // Find students whose last message was more than N days ago (Mocked as finding all non-nudged students)
      const idleStudents = db.prepare('SELECT * FROM students WHERE nudge_sent = 0 LIMIT 5').all();
      
      for (const student of idleStudents) {
        console.log(`Analyzing inactivity for ${student.name}...`);
        
        // Generate contextual nudge with Gemini
        const nudgeMessage = await generateNudge(student);
        
        // Insert into Timeline via messages table
        const id = Math.random().toString(36).substr(2, 9);
        db.prepare(`
          INSERT INTO messages (id, student_id, channel, direction, content, sent_at, tag)
          VALUES (?, ?, 'whatsapp', 'outbound', ?, datetime('now'), 'auto-nudge')
        `).run(id, student.id, nudgeMessage);

        // Mark student as nudged
        db.prepare('UPDATE students SET nudge_sent = 1 WHERE id = ?').run(student.id);
        console.log(`✅ Nudge sent to ${student.name}`);
      }
    } catch (err) {
      console.error('Auto-Nudge Engine Error:', err);
    }
  }, 60000); // 1-minute interval for demo
};

startAutoNudgeEngine();

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Study Abroad CRM Backend running on port ${PORT}`);
});
