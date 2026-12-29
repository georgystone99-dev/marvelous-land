const $ = id => document.getElementById(id);
const lire = () => { try { return JSON.parse(localStorage.getItem('marvelous')) || {}; } catch { return {}; } };
const garder = d => { try { localStorage.setItem('marvelous', JSON.stringify(d)); } catch {} };

// Pour revoir les écrans d'accueil : ajouter ?reset à la fin de l'adresse
if (location.search === '?reset') { try { localStorage.removeItem('marvelous'); } catch {} history.replaceState(null, '', location.pathname); }

const data = lire();
let langue = data.langue || 'fr';

const textes = {
  fr: { pseudo: 'Entrez votre pseudo...', email: 'Entrez votre e-mail...', accepter: 'Cochez la case pour accepter les conditions.', vide: 'Choisissez un pseudo.', faux: "Vérifiez votre adresse e-mail.", salut: 'Bienvenue, ', bientot: 'Le jeu arrive à la prochaine étape.' },
  en: { pseudo: 'Enter your nickname...', email: 'Enter your e-mail...', accepter: 'Tick the box to accept the terms.', vide: 'Choose a nickname.', faux: 'Check your e-mail address.', salut: 'Welcome, ', bientot: 'The game comes in the next step.' }
};

let delai;
function dire(cle) {
  $('message').textContent = textes[langue][cle];
  clearTimeout(delai);
  delai = setTimeout(() => $('message').textContent = '', 3000);
}

function montrer(id) {
  ['accueil', 'profil', 'suite'].forEach(e => $(e).hidden = e !== id);
  if (id === 'suite') {
    $('salut').textContent = textes[langue].salut + data.pseudo + ' !';
    $('bientot').textContent = textes[langue].bientot;
  }
}

function choisir(l) {
  langue = l;
  document.documentElement.lang = l;
  $('pseudo').placeholder = textes[l].pseudo;
  $('email').placeholder = textes[l].email;
  $('fr').setAttribute('aria-pressed', l === 'fr');
  $('en').setAttribute('aria-pressed', l === 'en');
  // Image anglaise : profil-en.png (si absente, on garde la française)
  const img = $('imgProfil');
  img.onerror = () => { img.onerror = null; img.src = 'profil.png'; };
  img.src = l === 'en' ? 'profil-en.png' : 'profil.png';
}

$('case').onclick = () => $('case').setAttribute('aria-checked', $('case').getAttribute('aria-checked') !== 'true');
$('cgu').onclick = () => $('conditions').showModal();
$('commencer').onclick = () => {
  if ($('case').getAttribute('aria-checked') !== 'true') return dire('accepter');
  data.accepte = true; garder(data); montrer('profil');
};
$('fr').onclick = () => choisir('fr');
$('en').onclick = () => choisir('en');
$('continuer').onclick = () => {
  const pseudo = $('pseudo').value.trim();
  if (!pseudo) return dire('vide');
  if (!$('email').checkValidity()) return dire('faux');
  Object.assign(data, { pseudo, email: $('email').value.trim(), langue });
  garder(data); montrer('suite');
};

choisir(langue);
montrer(data.pseudo ? 'suite' : data.accepte ? 'profil' : 'accueil');
