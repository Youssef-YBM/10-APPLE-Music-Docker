// Contrôleur : reçoit les requêtes HTTP, demande les chansons au bon provider
// et prépare la réponse (JSON ou page HTML).

// Protège la page contre l'injection de HTML.
// Callback de replace : appelé pour chaque caractère spécial (& < > " ') trouvé,
// il le remplace par son code HTML (ex. < devient &#60;)
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

class MusicController {
  constructor(registry, defaultProvider = 'itunes') {
    this.registry = registry;
    this.defaultProvider = defaultProvider;
  }

  // GET /api/songs : renvoie le Top 10 en JSON
  // (fonction fléchée pour garder "this" quand Express l'appelle)
  getSongs = async (req, res) => {
    const name = req.query.provider || this.defaultProvider;
    const provider = this.registry.get(name);
    if (!provider) {
      return res
        .status(400)
        .json({ error: `Provider inconnu : ${name}`, disponibles: this.registry.names() });
    }
    try {
      // le provider va chercher les chansons (ou les lit en cache)
      res.json(await provider.getTopSongs());
    } catch (err) {
      res.status(502).json({ error: err.message });
    }
  };

  // GET / : renvoie la page HTML
  getPage = async (req, res) => {
    const name = req.query.provider || this.defaultProvider;
    const provider = this.registry.get(name);
    if (!provider) return res.status(400).send(`Provider inconnu : ${escapeHtml(name)}`);

    // liens pour changer de source ; map applique le callback à chaque nom :
    // la source choisie est en gras, les autres sont des liens
    const menu = this.registry
      .names()
      .map((n) => (n === name ? `<b>${n}</b>` : `<a href="/?provider=${n}">${n}</a>`))
      .join(' | ');

    let contenu;
    try {
      const songs = await provider.getTopSongs();
      // une ligne de tableau par chanson : map appelle le callback pour chaque Song s,
      // puis join assemble toutes les lignes en un seul texte HTML
      const lignes = songs
        .map(
          (s) => `<tr>
          <td>${s.rank}</td>
          <td>${s.image ? `<img src="${escapeHtml(s.image)}" alt="" width="50" height="50">` : ''}</td>
          <td><a href="${escapeHtml(s.url ?? '#')}" target="_blank" rel="noopener">${escapeHtml(s.title)}</a></td>
          <td>${escapeHtml(s.artist)}</td>
        </tr>`
        )
        .join('');
      contenu = `<table>
      <tr><th>#</th><th></th><th>Titre</th><th>Artiste</th></tr>
      ${lignes}
    </table>`;
    } catch (err) {
      res.status(502);
      contenu = `<p class="erreur">Chansons indisponibles : ${escapeHtml(err.message)}</p>`;
    }

    res.send(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Top 10 chansons</title>
  <style>
    body { font-family: sans-serif; max-width: 720px; margin: 40px auto; padding: 0 16px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 8px; border-bottom: 1px solid #ddd; text-align: left; }
    img { border-radius: 6px; display: block; }
    .erreur { color: #b00020; }
  </style>
</head>
<body>
  <h1>Top 10 chansons</h1>
  <p>Source : ${menu}</p>
  ${contenu}
</body>
</html>`);
  };
}

module.exports = MusicController;
