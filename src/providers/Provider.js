// Classe abstraite : définit le contrat commun et gère le cache.
// Une sous-classe n'a qu'à implémenter fetchTopSongs().
class Provider {
  constructor(name, cacheMs = 10 * 60 * 1000) {
    if (new.target === Provider) {
      throw new TypeError('Provider est une classe abstraite');
    }
    this.name = name;
    this.cacheMs = cacheMs;
    this.cache = { songs: null, date: 0 };
  }

  // Méthode publique : renvoie le cache s'il est récent, sinon interroge la source
  async getTopSongs() {
    if (this.cache.songs && Date.now() - this.cache.date < this.cacheMs) {
      return this.cache.songs;
    }
    try {
      const songs = await this.fetchTopSongs();
      // affiche dans la console uniquement les titres (pas toute la réponse)
      console.log(`[${this.name}] Top 10 : ${songs.map((s) => s.title).join(' | ')}`);
      this.cache = { songs, date: Date.now() };
      return songs;
    } catch (err) {
      console.error(`[${this.name}] ${err.message}`);
      if (this.cache.songs) return this.cache.songs; // ancienne liste en secours
      throw err;
    }
  }

  // À redéfinir dans chaque provider
  async fetchTopSongs() {
    throw new Error('fetchTopSongs() doit être implémentée');
  }
}

module.exports = Provider;
