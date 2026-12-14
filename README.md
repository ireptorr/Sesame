<p align="center">
  <img src="icons/logo.svg" width="88" alt="">
</p>

<h1 align="center">Sésame</h1>

<p align="center">
  Les codes de vérification reçus sur Gmail, insérés tout seuls dans le bon champ.<br>
  Comme sur iPhone, mais dans Chrome, Edge, Brave et Firefox.
</p>

<p align="center"><a href="README.en.md">English version</a></p>

<p align="center">
  <img src="docs/carte-proposee.png" width="640" alt="Sur une page qui demande un code à 6 chiffres, Sésame affiche en bas un ticket avec le code reçu et un bouton Insérer">
</p>

Un site t'envoie un code par mail : plus besoin d'ouvrir Gmail, de chercher le mail, de copier et
de revenir. Sésame repère le champ du code sur la page, attend le mail et met le code dedans.
Il ne valide jamais le formulaire à ta place.

- **Aucun compte, aucune clé** : l'extension utilise la session Gmail déjà ouverte dans ton navigateur.
- **Rien ne sort de ton navigateur** : pas de serveur, pas de statistiques, pas de dépendance.
- **Léger** : une soixantaine de Ko, du JavaScript sans framework.

<p align="center">
  <img src="docs/popup-fr-clair.png" width="300" alt="Fenêtre de Sésame en thème clair : le dernier code sur un ticket, les codes plus anciens en dessous">
  &nbsp;&nbsp;
  <img src="docs/popup-fr-sombre.png" width="300" alt="La même fenêtre en thème sombre">
</p>

## Installation

Sésame n'est pas (encore) sur les boutiques d'extensions : on l'installe depuis ce dépôt.

**1. Récupérer le dossier**

Clique sur **Code → Download ZIP** en haut de cette page, puis décompresse l'archive à un endroit où
elle restera (le navigateur lit l'extension depuis ce dossier : s'il est supprimé ou déplacé,
l'extension disparaît). Ou bien :

```sh
git clone https://github.com/ireptorr/sesame.git
```

**2. L'ajouter au navigateur**

<details open>
<summary><b>Chrome, Edge, Brave</b></summary>

1. Ouvre la page des extensions :
   `chrome://extensions` dans Chrome, `edge://extensions` dans Edge, `brave://extensions` dans Brave.
2. Active le **Mode développeur** (interrupteur en haut à droite ; à gauche dans Edge).
3. Clique sur **Charger l'extension non empaquetée** et choisis le dossier qui contient `manifest.json`.
4. Épingle l'icône dans la barre d'outils (pièce de puzzle → punaise).

Le navigateur indique que l'extension peut « lire et modifier vos données sur tous les sites » :
c'est ce qui lui permet de trouver le champ du code, quel que soit le site.
</details>

<details>
<summary><b>Firefox (version 121 ou plus)</b></summary>

1. Ouvre `about:debugging#/runtime/this-firefox`.
2. Clique sur **Charger un module complémentaire temporaire…** et choisis le fichier `manifest.json`.
3. Ouvre l'extension depuis la barre d'outils : si Firefox n'a pas encore accordé l'accès aux sites,
   clique sur **Autoriser l'accès**.

Firefox retire les modules temporaires à sa fermeture. Pour garder Sésame installé, il faut une
version signée par Mozilla (envoi gratuit sur [addons.mozilla.org](https://addons.mozilla.org/developers/),
en mode « non listé » si tu veux la garder pour toi). Le support de Firefox est le plus récent :
si quelque chose cloche, ouvre une issue.
</details>

**3. Rester connecté à Gmail** dans ce navigateur. C'est tout.

## Utilisation

- **Automatique** : sur une page qui demande un code, Sésame surveille Gmail pendant 4 minutes.
  Dès que le mail arrive, le code est inséré et un petit ticket le confirme en bas de la page.
- **Avec confirmation** : décoche « Remplir automatiquement » dans la fenêtre de l'extension.
  Le ticket propose alors un bouton **Insérer**, et rien n'est rempli sans ton clic.
- **Fenêtre de l'extension** : le dernier code reçu, et ceux des 30 dernières minutes.
  Un clic l'insère dans la page ouverte (et le copie au passage).
- **Raccourci** `Alt` + `Maj` + `C` : insère le dernier code dans le champ où se trouve le curseur.
  Il se change dans `chrome://extensions/shortcuts` (ou `about:addons` → roue dentée → Gérer les raccourcis).
- **Plusieurs comptes Gmail** : ils sont détectés tout seuls. Par défaut Sésame les lit tous ; tu peux
  n'en garder qu'un dans la fenêtre de l'extension.
- **Langue** : l'interface suit celle du navigateur (français ou anglais).

Pour essayer : envoie-toi un mail avec l'objet « Votre code de vérification » et le texte
« Votre code est 482913 », puis ouvre la fenêtre de l'extension.

<p align="center">
  <img src="docs/carte-inseree.png" width="640" alt="Les six cases sont remplies et le ticket indique Inséré">
</p>

## Ce qu'il sait faire

- Champs marqués `autocomplete="one-time-code"`, ou nommés « code », « OTP », « PIN », « vérification »…
  (sites en français et en anglais).
- Codes répartis sur 4 à 8 cases séparées.
- Sites en React, Vue ou Angular (le changement de valeur est bien signalé au site).
- Champs dans des iframes (pages de paiement, connexions intégrées).
- Il laisse tranquilles les champs de code postal, de code promo, de carte bancaire ou de recherche.
- Dans les mails, il écarte les numéros de commande, les prix, les années et les codes promo.

## Limites

- **Gmail uniquement.** Sésame lit le flux des mails non lus de ta session Gmail.
- Seuls l'**objet et l'aperçu** du mail sont lus. Presque tous les services y mettent le code, mais un
  code perdu au milieu d'un long mail peut échapper.
- Le mail doit être **non lu** à son arrivée : s'il a déjà été ouvert ailleurs, Gmail ne le renvoie
  plus. Un code déjà repéré reste disponible 30 minutes dans la fenêtre de l'extension.
- Les **SMS** ne sont pas accessibles à une extension de navigateur.

## Confidentialité

Tout se passe dans ton navigateur. Sésame ne contacte que `mail.google.com`, avec ta session déjà
ouverte, et n'envoie rien ailleurs. Les codes trouvés restent en mémoire 30 minutes et sont effacés
à la fermeture du navigateur. Ta boîte mail n'est jamais modifiée : rien n'est marqué comme lu,
déplacé ou supprimé.

## Fichiers

| Fichier | Rôle |
|---|---|
| `manifest.json` | Déclaration de l'extension (Manifest V3, Chromium et Firefox) |
| `background.js` | Lit Gmail, détecte les comptes et choisit le bon code |
| `codes.js` | Trouve le code dans un mail et écarte les faux positifs |
| `content.js` | Repère le champ sur la page, le remplit et affiche le ticket |
| `popup.html`, `popup.css`, `popup.js` | Fenêtre de l'extension |
| `_locales/` | Textes en français et en anglais |
| `icons/` | Logo (SVG source) et icônes |

## Licence

[MIT](LICENSE)
