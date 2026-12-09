const Provider = require('./Provider');
const Song = require('./Song');

// Source : une playlist Spotify (API Web, authentification "client credentials").
// Variables d'environnement :
//   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET : clés créées sur developer.spotify.com
//   SPOTIFY_PLAYLIST_ID : playlist à lire (par défaut : Top 50 France)
class SpotifyProvider extends Provider {
  constructor({
    clientId = process.env.SPOTIFY_CLIENT_ID,
    clientSecret = process.env.SPOTIFY_CLIENT_SECRET,
    playlistId = process.env.SPOTIFY_PLAYLIST_ID || '37i9dQZEVXbIPWwFssbupI',
  } = {}) {
    super('spotify');
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.playlistId = playlistId;
    this.token = { value: null, expiresAt: 0 };
  }

  // Demande à Spotify un jeton d'accès (réutilisé tant qu'il est valide)
  async getToken() {
    if (this.token.value && Date.now() < this.token.expiresAt) return this.token.value;

    if (!this.clientId || !this.clientSecret) {
      throw new Error('SPOTIFY_CLIENT_ID et SPOTIFY_CLIENT_SECRET ne sont pas définis');
    }
    // Préparation de la requête : identifiants encodés en base64 pour l'en-tête Basic
    const basic = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', // on envoie des données, donc POST
      headers: {
        Authorization: `Basic ${basic}`, // qui je suis (clés de l'application)
        'Content-Type': 'application/x-www-form-urlencoded', // format du corps
      },
      body: 'grant_type=client_credentials', // type d'accès demandé
      signal: AbortSignal.timeout(10000), // abandon après 10 s
    });
    if (!response.ok) throw new Error(`Authentification Spotify refusée (${response.status})`);

    const { access_token, expires_in } = await response.json();
    // marge de 60 s avant l'expiration
    this.token = { value: access_token, expiresAt: Date.now() + (expires_in - 60) * 1000 };
    return access_token;
  }

  // Lit les 10 premières pistes de la playlist et les convertit en Song
  async fetchTopSongs() {
    const token = await this.getToken();
    // Préparation de la requête : URL de la playlist, limitée à 10 pistes
    const url = `https://api.spotify.com/v1/playlists/${encodeURIComponent(this.playlistId)}/tracks?limit=10`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` }, // le jeton obtenu plus haut
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Spotify a répondu ${response.status}`);

    const { items } = await response.json();
    // Chaîne de callbacks : map extrait la piste, filter retire les pistes vides,
    // slice garde 10 éléments, puis map crée un Song par piste
    return items
      .map((item) => item.track)
      .filter(Boolean) // une piste supprimée apparaît comme null
      .slice(0, 10)
      .map(
        (t, i) =>
          new Song({
            rank: i + 1,
            title: t.name,
            artist: t.artists.map((a) => a.name).join(', '), // "Artiste 1, Artiste 2"
            image: (t.album.images[1] ?? t.album.images[0])?.url,
            url: t.external_urls?.spotify,
          })
      );
  }
}

module.exports = SpotifyProvider;
