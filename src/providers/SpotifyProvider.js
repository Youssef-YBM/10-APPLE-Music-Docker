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
    const basic = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
      signal: AbortSignal.timeout(10000),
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
    const url = `https://api.spotify.com/v1/playlists/${encodeURIComponent(this.playlistId)}/tracks?limit=10`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Spotify a répondu ${response.status}`);

    const { items } = await response.json();
    return items
      .map((item) => item.track)
      .filter(Boolean) // une piste supprimée apparaît comme null
      .slice(0, 10)
      .map(
        (t, i) =>
          new Song({
            rank: i + 1,
            title: t.name,
            artist: t.artists.map((a) => a.name).join(', '),
            image: (t.album.images[1] ?? t.album.images[0])?.url,
            url: t.external_urls?.spotify,
          })
      );
  }
}

module.exports = SpotifyProvider;
