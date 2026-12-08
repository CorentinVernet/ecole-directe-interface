# Simulateur de moyenne École Directe

`public/index.html` : l’interface (mobile d’abord). `functions/api/[[path]].js` : proxy qui parle à api.ecoledirecte.com.
Le navigateur ne peut pas appeler l’API directement (CORS, cookie GTK, User-Agent) : c’est pour ça qu’il faut le proxy.

## Déployer (Cloudflare Pages, gratuit)
1. Mets ce dossier dans un dépôt GitHub.
2. Cloudflare → Workers & Pages → Create → Pages → connecte le dépôt.
3. Build command : vide. Build output directory : `public`. Deploy.

En local : `npx wrangler pages dev public`, puis ouvre l’URL affichée.

## À savoir
- Le proxy ne fait passer que `/v3/*` vers École Directe et refuse les autres origines. Il ne journalise rien : garde-le sur TON déploiement, ton mot de passe y transite.
- Le mot de passe n’est jamais stocké. « Se souvenir » garde seulement l’identifiant et le jeton du QCM (`cn`/`cv`) pour ne pas refaire la question à chaque fois.
- La simulation (notes ajoutées, notes modifiées ou exclues, coefs de matière) est enregistrée dans le navigateur, par compte.
- Moyenne d’une matière = Σ(note/barème × 20 × coef) / Σ coef. Générale = moyenne pondérée des matières par leur coef. La pastille « École Directe » permet de comparer avec le calcul officiel.
- API non officielle : si ça casse, regarde d’abord la version `v=` dans `index.html` et la doc EduWireApps.
