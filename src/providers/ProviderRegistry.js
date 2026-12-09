// Garde la liste des providers disponibles et les retrouve par leur nom
class ProviderRegistry {
  constructor(providers = []) {
    this.providers = new Map();
    providers.forEach((p) => this.register(p));
  }

  register(provider) {
    this.providers.set(provider.name, provider);
  }

  get(name) {
    return this.providers.get(name);
  }

  names() {
    return [...this.providers.keys()];
  }
}

module.exports = ProviderRegistry;
