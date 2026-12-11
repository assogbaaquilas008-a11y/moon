# Expérience d'anniversaire — React + Vite + Three.js

## Installation / développement / build
```
npm install
npm run dev          # http://localhost:5173  (prototype du fond : /prototype.html)
npm run build        # génère dist/
npm run preview      # teste le build de production en local
```

## Contenu à fournir (rien n'est inventé : des placeholders signalés s'affichent sinon)
| Élément | Où |
|---|---|
| Prénom, légendes, message du portrait, dédicace finale | `src/content.js` |
| Chanson (~5 min) | `public/audio/song.mp3` |
| Litanie des Béhanzin (UTF-8) | `public/text/litanie.txt` — ligne vide = nouveau groupe ; chaque ligne = une phrase révélée ; un paragraphe d'une seule ligne est découpé en phrases. Le texte n'est jamais modifié. |
| Photos / portrait | `public/images/photo-1.jpg` …, `portrait.jpg` (JPEG/WebP, ≤ 2000 px de large recommandé) |

## Déploiement GitHub Pages
1. Poussez le dépôt sur GitHub (branche `main`), `package-lock.json` inclus.
2. **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Chaque push sur `main` lance `.github/workflows/deploy.yml` (build + déploiement). URL : `https://USER.github.io/REPO/`.
- `base: './'` (chemins relatifs) : aucun réglage du nom de dépôt n'est nécessaire. Pour une base absolue : `VITE_BASE=/REPO/ npm run build`.
- Site à page unique (pas de routeur) ; `404.html` = copie de `index.html` pour éviter toute erreur au rechargement.

## Notes techniques
- Fond : shader GLSL Three.js (double déformation de domaine, bruit multi-échelle, filaments, lueur mobile, particules), indépendant du scroll ; palette/vitesse/lumière interpolées par chapitre ; qualité adaptative (résolution interne, octaves) ; pause quand l'onglet est caché ; repli CSS animé sans WebGL ; `prefers-reduced-motion` = mouvement très lent, jamais figé.
- Audio : un unique élément `Audio`, démarré dans le geste « Entrer » (politique autoplay Android), jamais relancé entre chapitres.
