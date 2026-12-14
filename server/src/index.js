const mongoose = require('mongoose');
const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3000;
const mongoUri = process.env.MONGODB_URI;

async function start() {
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 });
      console.log('MongoDB connecté.');
    } catch (error) {
      console.error(`MongoDB indisponible: ${error.message}`);
    }
  } else {
    console.log('MONGODB_URI non défini : démarrage sans base de données.');
  }

  createApp().listen(port, '0.0.0.0', () => {
    console.log(`API disponible sur http://localhost:${port}`);
  });
}

start();
