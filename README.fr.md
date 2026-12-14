<p align="center">
  <img src="icons/logo.svg" width="88" alt="">
</p>

<h1 align="center">Sésame</h1>

<p align="center">
  Les codes de vérification reçus par mail, insérés tout seuls dans le bon champ.<br>
  Comme sur iPhone, mais dans Chrome, Edge, Brave et Firefox.
</p>

<p align="center"><a href="README.md">English version</a></p>

<p align="center">
  <img src="docs/carte-proposee.png" width="640" alt="Sur une page qui demande un code à 6 chiffres, Sésame affiche en bas un ticket avec le code reçu et un bouton Insérer">
</p>

Un site t'envoie un code par mail : plus besoin d'aller dans ta boîte, de chercher le mail, de copier
et de revenir. Sésame repère le champ du code sur la page, attend le mail et met le code dedans.
Il ne valide jamais le formulaire à ta place.

- **La plupart des boîtes mail** : Gmail, Outlook, Yahoo, iCloud, Proton et d'autres (voir plus bas).
- **Tous les comptes d'un coup** : tous les comptes Gmail connectés sont lus, rien à choisir.
- **Aucun compte, aucune clé** : l'extension utilise les sessions déjà ouvertes dans ton navigateur.
- **Rien ne sort de ton navigateur** : pas de serveur, pas de statistiques, pas de dépendance.
  Environ 75 Ko de JavaScript sans framework.

<p align="center">
  <img src="docs/popup-fr-clair.png" width="300" alt="Fenêtre de Sésame en thème clair : le dernier code sur un ticket, les codes plus anciens en dessous et les boîtes lues">
  &nbsp;&nbsp;
  <img src="docs/popup-fr-sombre.png" width="300" alt="La même fenêtre en thème sombre">
</p>

## Boîtes mail prises en charge

| Boîte | Comment elle est lue |
|---|---|
| **Gmail** (tous les comptes connectés) | Directement, même sans onglet Gmail ouvert |
| **Outlook / Hotmail / Microsoft 365**, **Yahoo Mail**, **AOL**, **iCloud Mail**, **Proton Mail** | Depuis l'onglet de ta boîte |
| **Zoho**, **Fastmail**, **Tuta**, **GMX**, **WEB.DE**, **mail.com**, **Yandex**, **Infomaniak**, **OVHcloud** | Depuis l'onglet de ta boîte |
| **Orange**, **SFR**, **Free**, **La Poste**, **Bbox** | Depuis l'onglet de ta boîte |

Gmail propose un flux que l'extension peut lire avec ta session. Les autres non : Sésame lit donc la
liste des mails de ta boîte quand elle est ouverte dans un onglet. Garde-la ouverte (un onglet épinglé,
c'est parfait) et les nouveaux codes sont repérés dès leur arrivée. Il ne fait que lire la liste :
rien n'est cliqué, ouvert ni marqué comme lu.

> Si ton navigateur met les onglets inactifs en veille, ajoute ta boîte mail aux exceptions :
> Chrome → Paramètres → Performances → *Toujours garder ces sites actifs* ;
> Edge → Paramètres → Système et performances → *Ne jamais mettre ces sites en veille*.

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

**3. Rester connecté à ta boîte mail** dans ce navigateur : Gmail comme d'habitude, ou ta boîte
Outlook, Yahoo, iCloud… ouverte dans un onglet. C'est tout.

## Utilisation

- **Automatique** : sur une page qui demande un code, Sésame surveille tes boîtes pendant 4 minutes.
  Dès que le mail arrive, le code est inséré et un petit ticket le confirme en bas de la page.
- **Avec confirmation** : décoche « Remplir automatiquement » dans la fenêtre de l'extension.
  Le ticket propose alors un bouton **Insérer**, et rien n'est rempli sans ton clic.
- **Fenêtre de l'extension** : le dernier code reçu, ceux des 30 dernières minutes, et les boîtes lues.
  Un clic insère un code dans la page ouverte (et le copie au passage).
- **Raccourci** `Alt` + `Maj` + `C` : insère le dernier code dans le champ où se trouve le curseur.
  Il se change dans `chrome://extensions/shortcuts` (ou `about:addons` → roue dentée → Gérer les raccourcis).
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
- Dans les mails, il écarte les numéros de commande, les prix, les années et les codes promo, et
  ignore les codes des mails de plus de 30 minutes.

## Limites

- **Les boîtes autres que Gmail doivent rester ouvertes dans un onglet.** Elles sont lues depuis la
  page, donc leur mise en page compte. Elles ont été testées sur des pages simulées : si la tienne
  n'est pas prise en compte, ouvre une issue en indiquant le fournisseur.
- Seuls l'**objet et l'aperçu** du mail sont lus. Presque tous les services y mettent le code, mais un
  code perdu au milieu d'un long mail peut échapper.
- Pour Gmail, le mail doit être **non lu** à son arrivée : s'il a déjà été ouvert ailleurs, Gmail ne
  le renvoie plus. Un code déjà repéré reste disponible 30 minutes dans la fenêtre de l'extension.
- Les **SMS** ne sont pas accessibles à une extension de navigateur.

## Confidentialité

Tout se passe dans ton navigateur. La seule requête réseau de Sésame va à `mail.google.com`, avec ta
session déjà ouverte. Les autres boîtes sont lues dans la page déjà affichée dans ton onglet. Rien
n'est envoyé ailleurs. Les codes trouvés restent en mémoire 30 minutes et sont effacés à la fermeture
du navigateur. Ta boîte mail n'est jamais modifiée : rien n'est marqué comme lu, déplacé ou supprimé.

## Fichiers

| Fichier | Rôle |
|---|---|
| `manifest.json` | Déclaration de l'extension (Manifest V3, Chromium et Firefox) |
| `background.js` | Lit Gmail, rassemble les codes de toutes les boîtes et choisit le bon |
| `webmail.js` | Lit la liste des mails dans les onglets Outlook, Yahoo, iCloud, Proton… |
| `codes.js` | Trouve le code dans un mail et écarte les faux positifs |
| `content.js` | Repère le champ sur la page, le remplit et affiche le ticket |
| `popup.html`, `popup.css`, `popup.js` | Fenêtre de l'extension |
| `_locales/` | Textes en français et en anglais |
| `icons/` | Logo (SVG source) et icônes |

## Licence

[MIT](LICENSE)
