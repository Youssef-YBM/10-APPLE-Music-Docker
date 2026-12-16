const express = require('express');
const ProviderRegistry = require('./providers/ProviderRegistry');
const ItunesProvider = require('./providers/ItunesProvider');
const SpotifyProvider = require('./providers/SpotifyProvider');
const { MusicService } = require('./services/MusicService');
const MusicController = require('./controllers/musicController');

// Assemblage de l'application : chaque couche reçoit celle dont elle dépend
// Sources de chansons disponibles (pour en ajouter une : l'ajouter ici)
const registry = new ProviderRegistry([new ItunesProvider(), new SpotifyProvider()]);
const musicService = new MusicService(registry); // logique métier
const musicController = new MusicController(musicService); // HTTP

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
