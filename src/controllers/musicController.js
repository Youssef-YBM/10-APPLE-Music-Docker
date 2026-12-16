// Contrôleur : s'occupe uniquement de HTTP.
// Il lit la requête, appelle le service, puis choisit le code et le format de la réponse.
const { UnknownProviderError } = require('../services/MusicService');
const { renderSongsPage } = require('../views/songsPage');

// Code HTTP selon l'erreur : 400 = demande invalide, 502 = source externe indisponible
const statusOf = (err) => (err instanceof UnknownProviderError ? 400 : 502);

class MusicController {
  constructor(musicService) {
    this.musicService = musicService;
  }

  // GET /api/songs : renvoie le Top 10 en JSON
  // (fonction fléchée pour garder "this" quand Express l'appelle)
  getSongs = async (req, res) => {
    try {
      res.json(await this.musicService.getTopSongs(req.query.provider));
    } catch (err) {
      res.status(statusOf(err)).json({ error: err.message, disponibles: err.available });
    }
  };

  // GET / : renvoie la page HTML
  getPage = async (req, res) => {
    const current = this.musicService.resolveName(req.query.provider);
    let songs = null;
    let error = null;
    try {
      songs = await this.musicService.getTopSongs(current);
    } catch (err) {
      res.status(statusOf(err));
      error = err.message;
    }
    // la mise en page est confiée à la vue
    res.send(renderSongsPage({ current, providers: this.musicService.providerNames(), songs, error }));
  };
}

module.exports = MusicController;
