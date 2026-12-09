const { XMLParser } = require('fast-xml-parser');
const Provider = require('./Provider');
const Song = require('./Song');

const FEED_URL =
  process.env.ITUNES_FEED_URL ||
  'http://ax.itunes.apple.com/WebObjects/MZStoreServices.woa/ws/RSS/topsongs/limit=10/xml';

// Source : flux XML du classement iTunes
class ItunesProvider extends Provider {
  constructor(feedUrl = FEED_URL) {
    super('itunes');
    this.feedUrl = feedUrl;
    this.parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '',
      removeNSPrefix: true, // <im:name> devient "name"
      parseTagValue: false, // un titre comme "12" reste du texte
      htmlEntities: true,
      // callback : force ces balises à devenir des tableaux, même s'il n'y en a qu'une
      isArray: (tag) => tag === 'entry' || tag === 'image',
    });
  }

  // 1. télécharge le XML d'Apple  2. le convertit en liste de Song
  async fetchTopSongs() {
    // requête GET (méthode par défaut) ; abandon si Apple ne répond pas en 10 s
    const response = await fetch(this.feedUrl, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`Apple a répondu ${response.status}`);
    return this.parseSongs(await response.text());
  }

  // Lit le XML et garde les 10 premières entrées
  parseSongs(xml) {
    // <content> répète les infos en HTML et dépasse la limite de sécurité du parseur
    const cleaned = xml.replace(/<content type="html">[\s\S]*?<\/content>/g, '');
    const entries = this.parser.parse(cleaned).feed?.entry;
    if (!entries) throw new Error('Flux XML sans chansons');

    // callback de map : transforme chaque entrée XML e (position i) en objet Song
    return entries.slice(0, 10).map(
      (e, i) =>
        new Song({
          rank: i + 1,
          title: e.name,
          artist: e.artist?.['#text'] ?? e.artist,
          image: e.image?.at(-1)?.['#text'], // la plus grande pochette
          url: e.id?.['#text'],
        })
    );
  }
}

module.exports = ItunesProvider;
