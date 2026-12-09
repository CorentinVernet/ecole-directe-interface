# Simulateur de moyenne École Directe

Interface web (mobile d’abord) pour consulter ses notes École Directe et **simuler sa moyenne** : ajouter des notes, modifier une note, l’exclure, changer le coefficient d’une matière. Les simulations restent dans le navigateur, rien n’est écrit sur École Directe.

> **Projet non officiel, sans lien avec École Directe.** Leur API n’est pas publique et ils n’autorisent pas officiellement l’accès par relais : à utiliser pour **ton propre compte**, à tes risques.
> **Le serveur voit les identifiants de ceux qui se connectent.** Héberge-le uniquement pour toi, derrière un accès protégé (par exemple Cloudflare Access), et n’en fais pas un service public.

## Lancer
Node 18 ou plus.

```bash
node server.mjs
```

Ouvre ensuite http://localhost:8787 (port modifiable avec la variable `PORT`).

## Fonctionnement
- `public/index.html` : toute l’interface (HTML, CSS, JS, sans dépendance).
- `server.mjs` : sert la page et relaie `/api/v3/*` vers `api.ecoledirecte.com` (le navigateur ne peut pas l’appeler directement : CORS, cookie GTK, User-Agent).
- Le mot de passe n’est jamais stocké. « Se souvenir de cet appareil » garde seulement l’identifiant et le jeton de la question de sécurité.
- Moyenne d’une matière = Σ(note/barème × 20 × coef) / Σ coef. Générale = moyenne pondérée des matières par leur coef. La pastille « École Directe » permet de comparer avec le calcul officiel.

## Héberger chez soi
Service systemd pour `node server.mjs`, puis un Cloudflare Tunnel protégé par Cloudflare Access pour y accéder de l’extérieur.

## Contribuer
Aucun accès au serveur de production n’est nécessaire : tu testes chez toi.

1. Fais un **fork** du dépôt sur GitHub, puis clone ton fork.
2. Lance `node server.mjs` (Node 18 ou plus) et ouvre http://localhost:8787. Sur téléphone, avec le même Wi-Fi : `http://IP-DE-TON-PC:8787`.
3. Connecte-toi avec ton propre compte École Directe : tes identifiants restent sur ta machine.
4. Modifie `public/index.html` (ou `server.mjs`) et recharge la page pour voir le résultat.
5. Pousse sur ton fork et ouvre une **pull request**.

Personne ne pousse directement sur `main` : chaque pull request est relue et testée avant d’être fusionnée. Une fois fusionnée, la version en ligne se met à jour toute seule.
