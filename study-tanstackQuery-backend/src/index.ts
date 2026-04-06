import express from 'express';
import cors from 'cors';
import messagesRouter from './routes/messages';
import usersRouter from './routes/users';
import countRouter from './routes/count';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/messages', messagesRouter);
app.use('/api/users', usersRouter);
app.use('/api/count', countRouter);

// Serve frontend files
app.use(express.static(path.join(__dirname, '../../study-tanstackQuery-frontend/dist')));

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});