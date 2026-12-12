const mongoose = require('mongoose');

// Conecta con MongoDB. Si falla, lanza el error para que server.js pare el arranque.
async function connectDB(uri) {
  if (!uri) {
    throw new Error('Falta MONGODB_URI. Copia .env.example como .env y rellénalo.');
  }
  await mongoose.connect(uri);
  console.log(`MongoDB conectado: ${mongoose.connection.name}`);
}

module.exports = connectDB;
