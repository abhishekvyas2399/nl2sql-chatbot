import express from 'express';
import { registerRoutes } from './routes/routeAggregator.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(express.json());

registerRoutes(app);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.use(errorHandler);

export default app;
