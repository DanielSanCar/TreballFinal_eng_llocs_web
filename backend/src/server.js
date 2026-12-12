require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('Falta JWT_SECRET en el archivo .env (mira .env.example).');
    }
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => console.log(`API escuchando en http://localhost:${PORT}`));
  } catch (err) {
    console.error('No se pudo arrancar el servidor:', err.message);
    process.exit(1);
  }
}

start();
