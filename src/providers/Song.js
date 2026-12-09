// Modèle commun : tous les providers renvoient des objets Song
class Song {
  constructor({ rank, title, artist, image, url }) {
    this.rank = rank;
    this.title = title;
    this.artist = artist;
    this.image = image;
    this.url = url;
  }
}

module.exports = Song;
