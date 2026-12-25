BLAST X — crédits fictifs uniquement
Node 24. Installer avec npm ci, vérifier avec npm test et lancer avec npm start.
Ouvrir http://127.0.0.1:4386/ puis créer un compte de test.
Sans DATABASE_URL, utilisation locale de PGlite. Sur Vercel, définir DATABASE_URL et PUBLIC_ORIGIN (origine HTTPS sans barre finale), puis appliquer schema.sql à une base dédiée avant déploiement.
Pour node smoke.cjs, écrire l’origine dans .origin. Ce test crée un compte et joue une manche simulée.
L’administration est séparée. Aucun paiement réel.
