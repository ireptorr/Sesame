<p align="center">
  <img src="icons/logo.svg" width="96" alt="Logo de Sésame">
</p>

<h1 align="center">Sésame</h1>

<p align="center">
  <b>Les codes de vérification reçus par mail, remplis pour toi.</b><br>
  L'astuce « code reçu dans Mail » de l'iPhone, pour Chrome, Edge, Brave et Firefox.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-1A1A19?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome">
  <img src="https://img.shields.io/badge/Edge-1A1A19?style=for-the-badge&logo=microsoftedge&logoColor=white" alt="Edge">
  <img src="https://img.shields.io/badge/Brave-1A1A19?style=for-the-badge&logo=brave&logoColor=white" alt="Brave">
  <img src="https://img.shields.io/badge/Firefox-1A1A19?style=for-the-badge&logo=firefoxbrowser&logoColor=white" alt="Firefox">
</p>
<p align="center">
  <a href="https://github.com/ireptorr/Sesame/releases/latest"><img src="https://img.shields.io/github/v/release/ireptorr/Sesame?style=flat-square&label=version&color=B83C27" alt="Dernière version"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-B83C27?style=flat-square" alt="Manifest V3">
  <a href="https://github.com/ireptorr/Sesame/releases/latest"><img src="https://img.shields.io/github/downloads/ireptorr/Sesame/total?style=flat-square&label=t%C3%A9l%C3%A9chargements&color=B83C27" alt="Téléchargements"></a>
  <img src="https://img.shields.io/badge/taille-75_Ko-B83C27?style=flat-square" alt="75 Ko">
  <img src="https://img.shields.io/badge/licence-MIT-B83C27?style=flat-square" alt="Licence MIT">
</p>

<p align="center">
  <a href="#-installation">Installation</a> ·
  <a href="#-boîtes-mail-prises-en-charge">Boîtes mail</a> ·
  <a href="#-comment-ça-marche">Fonctionnement</a> ·
  <a href="#-confidentialité">Confidentialité</a> ·
  <a href="#-faq">FAQ</a> ·
  <a href="README.md">🇬🇧 English</a>
</p>

<p align="center">
  <img src="docs/demo-fr.png" width="620" alt="Animation : un site demande un code à 6 chiffres, le mail arrive, Sésame remplit les six cases et un ticket indique Inséré">
</p>

---

## ✨ Pourquoi Sésame

<table>
  <tr>
    <td width="50%">⚡ <b>Sans les mains</b><br>Le code arrive tout seul dans le champ et le formulaire est validé, comme sur iPhone. Pas de changement d'onglet, pas de copier-coller.</td>
    <td width="50%">📬 <b>La plupart des boîtes</b><br>Gmail, Outlook, Yahoo, iCloud, Proton et une douzaine d'autres.</td>
  </tr>
  <tr>
    <td>👥 <b>Tous les comptes</b><br>Tous tes comptes Gmail sont lus d'un coup. Rien à régler.</td>
    <td>🔒 <b>Privé</b><br>Pas de serveur, pas de pistage. Rien ne sort de ton navigateur.</td>
  </tr>
  <tr>
    <td>🧩 <b>Tous les champs</b><br>Champ unique, 6 cases séparées, sites React, iframes de paiement.</td>
    <td>🌗 <b>Clair et sombre</b><br>Suit le thème de ton système, en français ou en anglais.</td>
  </tr>
</table>

<p align="center">
  <img src="docs/popup-fr-clair.png" width="300" alt="Fenêtre de Sésame en thème clair : le dernier code sur un ticket, les plus anciens en dessous">
  &nbsp;&nbsp;
  <img src="docs/popup-fr-sombre.png" width="300" alt="La même fenêtre en thème sombre">
</p>

## 🚀 Installation

Sésame n'est pas encore sur les boutiques d'extensions : il s'installe depuis ce dépôt en une minute.

**1. Télécharger** la dernière version et décompresser l'archive à un endroit où elle restera (le
navigateur lit l'extension depuis ce dossier) :

<a href="https://github.com/ireptorr/Sesame/releases/latest/download/Sesame.zip"><img src="https://img.shields.io/badge/Télécharger-Sesame.zip-B83C27?style=for-the-badge&logo=github&logoColor=white" alt="Télécharger Sesame.zip"></a>

Ou bien, avec git :

```sh
git clone https://github.com/ireptorr/Sesame.git
```

**2. L'ajouter au navigateur**

<details open>
<summary><img src="https://img.shields.io/badge/Chrome_·_Edge_·_Brave-1A1A19?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome, Edge, Brave" align="center"></summary>
<br>

1. Ouvre `chrome://extensions` (`edge://extensions` dans Edge, `brave://extensions` dans Brave).
2. Active le **Mode développeur** (en haut à droite, à gauche dans Edge).
3. Clique sur **Charger l'extension non empaquetée** et choisis le dossier qui contient `manifest.json`.
4. Épingle l'icône : 🧩 → 📌.

Le navigateur prévient que l'extension peut « lire et modifier vos données sur tous les sites » : c'est
ce qui lui permet de trouver le champ du code, quel que soit le site.
</details>

<details>
<summary><img src="https://img.shields.io/badge/Firefox_121%2B-1A1A19?style=flat-square&logo=firefoxbrowser&logoColor=white" alt="Firefox 121+" align="center"></summary>
<br>

1. Ouvre `about:debugging#/runtime/this-firefox`.
2. Clique sur **Charger un module complémentaire temporaire…** et choisis `manifest.json`.
3. Ouvre l'extension : si Firefox n'a pas encore accordé l'accès aux sites, clique sur **Autoriser l'accès**.

Firefox retire les modules temporaires à sa fermeture. Pour le garder, il faut une version signée par
Mozilla (gratuit, sur [addons.mozilla.org](https://addons.mozilla.org/developers/), en « non listé » si
c'est juste pour toi). Le support de Firefox est le plus récent : si quelque chose cloche, ouvre une issue.
</details>

**3. Rester connecté à ta boîte mail** — Gmail comme d'habitude, ou ta boîte Outlook, Yahoo, iCloud…
ouverte dans un onglet. C'est prêt 🎉

> [!TIP]
> Pour essayer : envoie-toi « Votre code de vérification est 482913 » et ouvre la fenêtre de Sésame.

## 📬 Boîtes mail prises en charge

**Lue directement, sans onglet ouvert**

<p><img src="https://img.shields.io/badge/Gmail-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Gmail"></p>

**Lues depuis l'onglet de ta boîte**

<p>
<img src="https://img.shields.io/badge/Outlook-0078D4?style=for-the-badge&logo=microsoftoutlook&logoColor=white" alt="Outlook">
<img src="https://img.shields.io/badge/Yahoo_Mail-6001D2?style=for-the-badge&logo=yahoo&logoColor=white" alt="Yahoo Mail">
<img src="https://img.shields.io/badge/iCloud_Mail-3693F3?style=for-the-badge&logo=icloud&logoColor=white" alt="iCloud Mail">
<img src="https://img.shields.io/badge/Proton_Mail-6D4AFF?style=for-the-badge&logo=protonmail&logoColor=white" alt="Proton Mail">
<img src="https://img.shields.io/badge/AOL-31459E?style=for-the-badge&logo=aol&logoColor=white" alt="AOL">
<img src="https://img.shields.io/badge/Zoho_Mail-E42527?style=for-the-badge&logo=zoho&logoColor=white" alt="Zoho Mail">
<img src="https://img.shields.io/badge/Fastmail-0067B9?style=for-the-badge&logo=fastmail&logoColor=white" alt="Fastmail">
<img src="https://img.shields.io/badge/Tuta-850122?style=for-the-badge&logo=tuta&logoColor=white" alt="Tuta">
<img src="https://img.shields.io/badge/GMX-1C449B?style=for-the-badge" alt="GMX">
<img src="https://img.shields.io/badge/WEB.DE-FFD800?style=for-the-badge" alt="WEB.DE">
<img src="https://img.shields.io/badge/mail.com-004788?style=for-the-badge" alt="mail.com">
<img src="https://img.shields.io/badge/Yandex_Mail-FC3F1D?style=for-the-badge" alt="Yandex Mail">
<img src="https://img.shields.io/badge/Infomaniak-0098FF?style=for-the-badge" alt="Infomaniak">
<img src="https://img.shields.io/badge/OVHcloud-123F6D?style=for-the-badge&logo=ovh&logoColor=white" alt="OVHcloud">
<img src="https://img.shields.io/badge/Orange-FF7900?style=for-the-badge&logo=orange&logoColor=white" alt="Orange">
<img src="https://img.shields.io/badge/SFR-E2001A?style=for-the-badge" alt="SFR">
<img src="https://img.shields.io/badge/Free-CD1E25?style=for-the-badge" alt="Free">
<img src="https://img.shields.io/badge/La_Poste-FFC800?style=for-the-badge" alt="La Poste">
<img src="https://img.shields.io/badge/Bbox-0055A4?style=for-the-badge" alt="Bbox">
</p>

Gmail propose un flux que Sésame peut lire avec ta session. Les autres non : Sésame lit donc la liste des
mails de ta boîte quand elle est ouverte dans un onglet. Garde-la ouverte (un onglet 📌 épinglé, c'est
parfait) et les nouveaux codes sont repérés dès leur arrivée.

> [!NOTE]
> Si ton navigateur met les onglets inactifs en veille, ajoute ta boîte mail aux exceptions :
> Chrome → Paramètres → Performances → *Toujours garder ces sites actifs* ;
> Edge → Paramètres → Système et performances → *Ne jamais mettre ces sites en veille*.

## 🎛️ Utilisation

| | |
|---|---|
| 🤖 **Automatique** | Sur une page qui demande un code, Sésame surveille tes boîtes pendant 4 minutes. Le code est inséré dès l'arrivée du mail, et un ticket le confirme. |
| ✅ **Validation** | Une fois le code en place, Sésame clique le bouton de validation de la page (*Vérifier*, *Continuer*…), jamais *Renvoyer* ni *Annuler*. Décoche *Valider automatiquement* dans la fenêtre de Sésame pour cliquer toi-même. |
| ✋ **Avec confirmation** | Décoche *Remplir automatiquement* dans la fenêtre de Sésame : le ticket affiche alors un bouton **Insérer** et rien ne se passe sans ton clic. |
| 🪟 **Fenêtre de Sésame** | Le dernier code et ceux des 30 dernières minutes. Un clic insère un code dans la page. Survole *Connecté* pour voir les boîtes lues. |
| ⌨️ **Raccourci** | `Alt` + `Maj` + `C` insère le dernier code dans le champ actif. Il se change dans `chrome://extensions/shortcuts`. |

<p align="center">
  <img src="docs/carte-proposee.png" width="560" alt="Remplissage automatique désactivé : le ticket propose le code avec un bouton Insérer">
</p>

## 🔧 Comment ça marche

```mermaid
flowchart LR
    site["🌐 Un site demande<br>un code"] --> watch["👀 Sésame trouve<br>le champ"]
    gmail["📨 Flux Gmail"] --> spot["🔎 Code repéré<br>dans le nouveau mail"]
    tabs["🗂️ Onglet Outlook,<br>Yahoo, iCloud…"] --> spot
    watch --> fill["✍️ Inséré, validé<br>+ ticket"]
    spot --> fill
```

- **Trouver le champ** : `autocomplete="one-time-code"`, ou un champ nommé code, OTP, PIN,
  vérification… Les champs de code postal, de code promo, de carte bancaire et de recherche sont ignorés.
- **Trouver le code** : le nombre placé à côté de mots comme *code*, *vérification* ou *sécurité*.
  Les numéros de commande, prix, années et codes promo sont écartés.
- **Choisir le bon** : seulement les mails arrivés pendant que la page attendait, de préférence ceux du
  même site. Les mails de plus de 30 minutes sont ignorés.

## 🔒 Confidentialité

- 🏠 Tout se passe dans ton navigateur. Il n'y a pas de serveur Sésame.
- 🌐 La seule requête réseau va à `mail.google.com`, avec ta session déjà ouverte.
  Les autres boîtes sont lues dans la page déjà affichée dans ton onglet.
- 🧹 Les codes restent en mémoire 30 minutes et sont effacés à la fermeture du navigateur.
- ✋ Ta boîte mail n'est jamais modifiée : rien n'est marqué comme lu, déplacé ou supprimé.

## ❓ FAQ

<details>
<summary><b>Est-ce qu'il valide le formulaire à ma place ?</b></summary>
<br>Oui, comme sur iPhone : une fois le code en place, Sésame clique le bouton de validation de la page. Il attend
un court instant, ne clique jamais <i>Renvoyer</i>, <i>Annuler</i> ou <i>Retour</i>, et ne fait rien si le site valide déjà
tout seul ou si le code n'est pas complet. Pour cliquer toi-même, décoche <i>Valider automatiquement</i> dans la
fenêtre de Sésame.
</details>

<details>
<summary><b>Pourquoi Outlook, Yahoo et les autres doivent rester ouverts dans un onglet ?</b></summary>
<br>Seul Gmail propose un flux qu'une extension peut lire avec ta session. Pour les autres, Sésame lit
ce que l'onglet de ta boîte affiche déjà, sans mot de passe ni clé d'accès.
</details>

<details>
<summary><b>Ma boîte mail n'est pas prise en compte.</b></summary>
<br>Ces boîtes sont lues à partir de la mise en page de leur site, que les fournisseurs modifient de
temps en temps. Elles sont testées sur des pages simulées : ouvre une issue en indiquant le
fournisseur et ce sera corrigé.
</details>

<details>
<summary><b>Il a raté un code.</b></summary>
<br>Sésame lit l'objet et l'aperçu de chaque mail : un code perdu au milieu d'un long mail peut lui
échapper. Avec Gmail, le mail doit aussi être non lu à son arrivée. Les codes déjà repérés restent
30 minutes dans la fenêtre de Sésame.
</details>

<details>
<summary><b>Et les SMS ?</b></summary>
<br>Une extension de navigateur n'y a pas accès : Sésame ne s'occupe que des mails.
</details>

## 🗂️ Structure du projet

```
manifest.json     Manifest V3, fonctionne sous Chromium et Firefox
background.js     lit Gmail, rassemble les codes de toutes les boîtes, choisit le bon
webmail.js        lit la liste des mails dans les onglets Outlook, Yahoo, iCloud, Proton…
codes.js          trouve le code dans un mail, écarte les faux positifs
content.js        trouve le champ, le remplit, clique Valider, affiche le ticket
popup.*           la fenêtre de Sésame
_locales/         textes en français et en anglais
icons/            logo (SVG source) et icônes
```

## 📄 Licence

[MIT](LICENSE). Si Sésame te fait gagner quelques secondes par jour, une ⭐ aide d'autres personnes à le trouver.
