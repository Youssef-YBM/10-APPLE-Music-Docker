// Service : logique métier, indépendante de HTTP.
// Il choisit le provider et lui demande les chansons.

// Erreur levée quand le nom de provider demandé n'existe pas
class UnknownProviderError extends Error {
  constructor(name, available) {
    super(`Provider inconnu : ${name}`);
    this.name = 'UnknownProviderError';
    this.available = available; // liste des noms valides
  }
}

class MusicService {
  constructor(registry, defaultProvider = 'itunes') {
    this.registry = registry;
    this.defaultProvider = defaultProvider;
  }

  // Si aucun nom n'est demandé, on prend le provider par défaut
  resolveName(name) {
    return name || this.defaultProvider;
  }

  // Noms des sources disponibles (pour le menu)
  providerNames() {
    return this.registry.names();
  }

  // Renvoie le Top 10 du provider demandé
  async getTopSongs(name) {
    const providerName = this.resolveName(name);
    const provider = this.registry.get(providerName);
    if (!provider) throw new UnknownProviderError(providerName, this.registry.names());
    return provider.getTopSongs();
  }
}

module.exports = { MusicService, UnknownProviderError };
