import { Router } from 'express';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const router = Router();
const dataPath = join(__dirname, '../data/db.json');

// GET count
router.get('/', (req, res) => {
  const data = JSON.parse(readFileSync(dataPath, 'utf-8'));
  res.json(data.count);
});

export default router;