import 'dotenv/config';
import app from './src/app.js';
import { config } from './src/config/index.js';

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});