import { Router } from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';

const router = Router();

// Load data from JSON file
const dataPath = join(__dirname, '../data/db.json');
const data = JSON.parse(readFileSync(dataPath, 'utf-8'));

// GET users
router.get('/', (req, res) => {
  res.json(data.users);
});

export default router;