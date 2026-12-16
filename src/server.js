const express = require('express');
const ProviderRegistry = require('./providers/ProviderRegistry');
const ItunesProvider = require('./providers/ItunesProvider');
const SpotifyProvider = require('./providers/SpotifyProvider');
const MusicController = require('./controllers/musicController');

// Sources de chansons disponibles (pour en ajouter une : l'ajouter ici)
const registry = new ProviderRegistry([new ItunesProvider(), new SpotifyProvider()]);

// Le contrôleur contient la logique des routes
const musicController = new MusicController(registry);

// Serveur web Express
const app = express();

// Routes : Express appelle la méthode du contrôleur (callback) à chaque requête GET
app.get('/api/songs', musicController.getSongs); // Top 10 en JSON
app.get('/', musicController.getPage); // page HTML

// Port du conteneur (relié au port de la machine par docker run -p).
// Le callback est appelé une fois, quand le serveur est prêt
app.listen(3000, () => console.log('App disponible sur http://localhost:3000'));

// Arrêt rapide avec "docker stop" : docker envoie le signal SIGTERM,
// le callback arrête le programme tout de suite
process.on('SIGTERM', () => process.exit(0));
