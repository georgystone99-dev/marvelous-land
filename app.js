const $ = id => document.getElementById(id);
const lire = () => { try { return JSON.parse(localStorage.getItem('marvelous')) || {}; } catch { return {}; } };
const garder = () => { try { localStorage.setItem('marvelous', JSON.stringify(data)); } catch {} };

// Ajouter ?reset à la fin de l'adresse pour recommencer depuis le début
if (location.search === '?reset') { try { localStorage.removeItem('marvelous'); } catch {} history.replaceState(null, '', location.pathname); }

const data = lire();
let langue = data.langue || 'fr';

const textes = {
  fr: { pseudo: 'Entrez votre pseudo...', email: 'Entrez votre e-mail...', accepter: 'Cochez la case pour accepter les conditions.', vide: 'Choisissez un pseudo.', faux: 'Vérifiez votre adresse e-mail.', image: 'Image illisible, essayez-en une autre.', salut: 'Bienvenue, ', bientot: 'Le jeu arrive à la prochaine étape.', titre: "Conditions Générales d'Utilisation", cgu: 'Texte provisoire. Vos informations et votre photo restent enregistrées sur votre téléphone uniquement.' },
  en: { pseudo: 'Enter your username...', email: 'Enter your email...', accepter: 'Tick the box to accept the terms.', vide: 'Choose a username.', faux: 'Check your email address.', image: 'Unreadable image, try another one.', salut: 'Welcome, ', bientot: 'The game comes in the next step.', titre: 'Terms and Conditions', cgu: 'Temporary text. Your details and photo are saved on your phone only.' }
};

let delai, ecran;
function dire(cle) {
  $('message').textContent = textes[langue][cle];
  clearTimeout(delai);
  delai = setTimeout(() => $('message').textContent = '', 3000);
}

const image = nom => nom + (langue === 'en' ? '-en' : '') + '.jpg';
const fond = () => document.body.style.setProperty('--fond', `url(${image(ecran === 'accueil' ? 'accueil' : 'profil')})`);

function choisir(l) {
  langue = data.langue = l;
  document.documentElement.lang = l;
  $('imgAccueil').src = image('accueil');
  $('imgProfil').src = image('profil');
  $('pseudo').placeholder = textes[l].pseudo;
  $('email').placeholder = textes[l].email;
  $('titreCgu').textContent = textes[l].titre;
  $('texteCgu').textContent = textes[l].cgu;
  $('fr').setAttribute('aria-pressed', l === 'fr');
  $('en').setAttribute('aria-pressed', l === 'en');
  // La case et le lien ne sont pas au même endroit dans les deux images
  $('case').style.setProperty('--x', l === 'en' ? 27.9 : 20.9);
  $('cgu').style.setProperty('--x', l === 'en' ? 46.2 : 40.6);
  $('cgu').style.setProperty('--w', l === 'en' ? 25 : 37.8);
  fond();
}

function montrer(id) {
  ecran = id;
  ['accueil', 'profil', 'suite'].forEach(e => $(e).hidden = e !== id);
  if (id === 'suite') {
    $('salut').textContent = textes[langue].salut + data.pseudo + ' !';
    $('bientot').textContent = textes[langue].bientot;
    $('avatar').textContent = data.photo ? '' : data.pseudo[0].toUpperCase();
    if (data.photo) $('avatar').style.backgroundImage = `url(${data.photo})`;
  }
  fond();
}

// La photo est recadrée en carré et réduite avant d'être enregistrée
$('photo').onchange = () => {
  const fichier = $('photo').files[0];
  if (!fichier) return;
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 200;
    const cote = Math.min(img.width, img.height);
    c.getContext('2d').drawImage(img, (img.width - cote) / 2, (img.height - cote) / 2, cote, cote, 0, 0, 200, 200);
    data.photo = c.toDataURL('image/jpeg', 0.8);
    $('rond').style.backgroundImage = `url(${data.photo})`;
    URL.revokeObjectURL(img.src);
  };
  img.onerror = () => dire('image');
  img.src = URL.createObjectURL(fichier);
};

$('fr').onclick = () => choisir('fr');
$('en').onclick = () => choisir('en');
$('case').onclick = () => $('case').setAttribute('aria-checked', $('case').getAttribute('aria-checked') !== 'true');
$('cgu').onclick = () => $('conditions').showModal();
$('commencer').onclick = () => {
  if ($('case').getAttribute('aria-checked') !== 'true') return dire('accepter');
  data.accepte = true; garder(); montrer('profil');
};
$('continuer').onclick = () => {
  const pseudo = $('pseudo').value.trim();
  if (!pseudo) return dire('vide');
  if (!$('email').checkValidity()) return dire('faux');
  data.pseudo = pseudo;
  data.email = $('email').value.trim();
  garder(); montrer('suite');
};

if (data.photo) $('rond').style.backgroundImage = `url(${data.photo})`;
choisir(langue);
montrer(data.pseudo ? 'suite' : data.accepte ? 'profil' : 'accueil');
