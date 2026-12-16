// Vue : construit la page HTML à partir des données reçues (aucune logique métier)

// Protège la page contre l'injection de HTML.
// Callback de replace : appelé pour chaque caractère spécial (& < > " ') trouvé,
// il le remplace par son code HTML (ex. < devient &#60;)
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// current : source choisie, providers : toutes les sources,
// songs : liste de Song (ou null), error : message d'erreur (ou null)
function renderSongsPage({ current, providers, songs, error }) {
  // liens pour changer de source ; map applique le callback à chaque nom :
  // la source choisie est en gras, les autres sont des liens
  const menu = providers
    .map((n) => (n === current ? `<b>${escapeHtml(n)}</b>` : `<a href="/?provider=${encodeURIComponent(n)}">${escapeHtml(n)}</a>`))
    .join(' | ');

  let contenu;
  if (error) {
    contenu = `<p class="erreur">Chansons indisponibles : ${escapeHtml(error)}</p>`;
  } else {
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
  }

  return `<!doctype html>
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
</html>`;
}

module.exports = { renderSongsPage };
