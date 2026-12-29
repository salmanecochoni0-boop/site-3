# BlaBla Hub — démonstration sociale

Fil de publications avec photos, réactions, commentaires, profils avec photo et présentation, demandes d’amis, activité et salons.

## Essai local

Avec Node.js 20 ou ultérieur, lancer `npm start` dans ce dossier et ouvrir http://localhost:8080.

## Mise à jour de l’essai sur Render

Importer les fichiers de ce dossier dans le dépôt utilisé par le service web. La commande de démarrage reste `npm start`. Pour conserver les données, utiliser un stockage persistant et définir DATA_FILE vers un nouveau fichier, par exemple /var/data/social.json si le disque est monté sur /var/data. Ce prototype utilise un fichier et une seule instance.

## Limites importantes

Les profils utilisent des pseudonymes libres. Aucune inscription par mot de passe ni connexion personnelle vérifiée n’est disponible. Les demandes d’amis sont des démonstrations associées aux pseudonymes. Les contenus sont visibles par tous. Ne pas utiliser ce prototype pour un réseau public ou des données personnelles réelles. Il ne reprend pas automatiquement les anciens messages du prototype de salons.
