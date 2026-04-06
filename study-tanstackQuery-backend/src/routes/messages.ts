import { Router } from 'express';
import { promises as fs } from 'fs';
import path from 'path';

const router = Router();
const dataPath = path.join(__dirname, '../data/db.json');

// GET messages
router.get('/', async (req, res) => {
  try {
    const data = await fs.readFile(dataPath, 'utf-8');
    const jsonData = JSON.parse(data);
    res.json(jsonData.messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST messages — 새 메시지 추가
router.post('/', async (req, res) => {
  try {
    const { content } = req.body as { content?: string };
    if (!content || typeof content !== 'string' || content.trim() === '') {
      res.status(400).json({ error: 'content is required' });
      return;
    }
    const raw = await fs.readFile(dataPath, 'utf-8');
    const db = JSON.parse(raw) as { messages: { id: number; content: string }[] };
    const newMessage = {
      id: db.messages.length > 0 ? Math.max(...db.messages.map((m) => m.id)) + 1 : 1,
      content: content.trim(),
    };
    db.messages.push(newMessage);
    await fs.writeFile(dataPath, JSON.stringify(db, null, 2), 'utf-8');
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add message' });
  }
});

export default router;