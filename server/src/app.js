const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Checkpoint = require('./models/Checkpoint');

function databaseAvailable() {
  return mongoose.connection.readyState === 1;
}

function requireDatabase(req, res, next) {
  if (!databaseAvailable()) {
    return res.status(503).json({
      error: 'MongoDB n’est pas connecté. Définissez MONGODB_URI avec une chaîne de connexion valide.'
    });
  }
  next();
}

function validate(input) {
  if (!input || typeof input.title !== 'string' || !input.title.trim()) return 'Le titre est obligatoire.';
  if (!input.description || typeof input.description !== 'string' || !input.description.trim()) return 'La description est obligatoire.';
  if (!['À faire', 'En cours', 'Terminé'].includes(input.status)) return 'Le statut est invalide.';
  if (!Number.isInteger(input.order) || input.order < 1) return 'L’ordre doit être un entier positif.';
  return null;
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.status(databaseAvailable() ? 200 : 503).json({
      status: 'API opérationnelle',
      database: databaseAvailable() ? 'connectée' : 'non connecté',
      mongoConfigured: Boolean(process.env.MONGODB_URI)
    });
  });

  app.get('/api/checkpoints', requireDatabase, async (req, res, next) => {
    try {
      const checkpoints = await Checkpoint.find().sort({ order: 1, createdAt: 1 });
      res.json(checkpoints);
    } catch (error) { next(error); }
  });

  app.post('/api/checkpoints', requireDatabase, async (req, res, next) => {
    try {
      const error = validate(req.body);
      if (error) return res.status(400).json({ error });
      const checkpoint = await Checkpoint.create({
        title: req.body.title.trim(),
        description: req.body.description.trim(),
        status: req.body.status,
        order: req.body.order
      });
      res.status(201).json(checkpoint);
    } catch (error) { next(error); }
  });

  app.put('/api/checkpoints/:id', requireDatabase, async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Identifiant invalide.' });
      const error = validate(req.body);
      if (error) return res.status(400).json({ error });
      const checkpoint = await Checkpoint.findByIdAndUpdate(
        req.params.id,
        { title: req.body.title.trim(), description: req.body.description.trim(), status: req.body.status, order: req.body.order },
        { new: true, runValidators: true }
      );
      if (!checkpoint) return res.status(404).json({ error: 'Point de contrôle introuvable.' });
      res.json(checkpoint);
    } catch (error) { next(error); }
  });

  app.delete('/api/checkpoints/:id', requireDatabase, async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ error: 'Identifiant invalide.' });
      const checkpoint = await Checkpoint.findByIdAndDelete(req.params.id);
      if (!checkpoint) return res.status(404).json({ error: 'Point de contrôle introuvable.' });
      res.json({ deleted: true });
    } catch (error) { next(error); }
  });

  const clientDist = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'), (error) => {
      if (error) next();
    });
  });

  app.use((req, res) => res.status(404).json({ error: 'Ressource introuvable.' }));
  app.use((error, req, res, next) => {
    console.error(error);
    const status = error.name === 'ValidationError' ? 400 : 500;
    res.status(status).json({ error: status === 400 ? 'Données invalides.' : 'Erreur interne du serveur.' });
  });

  return app;
}

module.exports = { createApp };
