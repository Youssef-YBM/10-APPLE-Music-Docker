const express = require('express');
const ProviderRegistry = require('./providers/ProviderRegistry');
const ItunesProvider = require('./providers/ItunesProvider');
const SpotifyProvider = require('./providers/SpotifyProvider');

// Sources de chansons disponibles (pour en ajouter une : l'ajouter ici)
const registry = new ProviderRegistry([new ItunesProvider(), new SpotifyProvider()]);
const DEFAULT_PROVIDER = 'itunes';

// Serveur web Express
const app = express();

// Protège la page contre l'injection de HTML.
// Callback de replace : appelé pour chaque caractère spécial (& < > " ') trouvé,
// il le remplace par son code HTML (ex. < devient &#60;)
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Trouve le provider demandé dans l'URL (?provider=spotify)
function chooseProvider(req, res) {
  const name = req.query.provider || DEFAULT_PROVIDER;
  const provider = registry.get(name);
  if (!provider) {
    res.status(400).json({ error: `Provider inconnu : ${name}`, disponibles: registry.names() });
    return null;
  }
  return provider;
}

// Route /api/songs : renvoie le Top 10 en JSON.
// Le 2e argument est un callback : Express l'appelle à chaque requête GET sur ce chemin
// (req = requête reçue, res = réponse à envoyer ; async pour pouvoir utiliser await)
app.get('/api/songs', async (req, res) => {
  const provider = chooseProvider(req, res);
  if (!provider) return;
  try {
    // le provider va chercher les chansons (ou les lit en cache)
    res.json(await provider.getTopSongs());
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

// Route / : renvoie la page HTML (même principe : callback appelé à chaque requête)
app.get('/', async (req, res) => {
  const name = req.query.provider || DEFAULT_PROVIDER;
  const provider = registry.get(name);
  if (!provider) return res.status(400).send(`Provider inconnu : ${escapeHtml(name)}`);

  // liens pour changer de source ; map applique le callback à chaque nom :
  // la source choisie est en gras, les autres sont des liens
  const menu = registry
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
});

// Port du conteneur (relié au port de la machine par docker run -p).
// Le callback est appelé une fois, quand le serveur est prêt
app.listen(3000,() => console.log('App disponible sur http://localhost:3000'));

// Arrêt rapide avec "docker stop" : docker envoie le signal SIGTERM,
// le callback arrête le programme tout de suite
process.on('SIGTERM', () => process.exit(0));
