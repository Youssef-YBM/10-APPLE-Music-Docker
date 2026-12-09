// Garde la liste des providers disponibles et les retrouve par leur nom
class ProviderRegistry {
  constructor(providers = []) {
    this.providers = new Map();
    providers.forEach((p) => this.register(p));
  }

  // Ajoute un provider, rangé sous son nom
  register(provider) {
    this.providers.set(provider.name, provider);
  }

  // Renvoie le provider portant ce nom (undefined s'il n'existe pas)
  get(name) {
    return this.providers.get(name);
  }

  // Liste des noms disponibles
  names() {
    return [...this.providers.keys()];
  }
}

module.exports = ProviderRegistry;
