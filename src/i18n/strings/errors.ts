const en = {
  invalidCode: "That code doesn't match any open invite. Check it with your partner.",
  ownCode: "That's your own code. Send it to your partner instead.",
  alreadyLinked: 'You are already linked with a partner.',
  notLinked: 'Link with your partner first.',
  notAuthenticated: 'Your session expired. Please sign in again.',
  network: 'No connection. Check your internet and try again.',
  otpInvalid: 'That code is wrong or expired. Request a new one.',
  rateLimit: 'Too many attempts. Wait a minute and try again.',
  generic: 'Something went wrong. Please try again.',
};

const fr: typeof en = {
  invalidCode: 'Ce code ne correspond à aucune invitation en cours. Vérifie-le avec ta moitié.',
  ownCode: "C'est ton propre code. Envoie-le plutôt à ta moitié.",
  alreadyLinked: 'Ton compte est déjà lié à celui de ta moitié.',
  notLinked: "Relie-toi d'abord à ta moitié.",
  notAuthenticated: 'Ta session a expiré. Reconnecte-toi.',
  network: 'Pas de connexion. Vérifie ton accès à internet et réessaie.',
  otpInvalid: 'Ce code est erroné ou a expiré. Demandes-en un nouveau.',
  rateLimit: 'Trop de tentatives. Attends une minute et réessaie.',
  generic: 'Un problème est survenu. Réessaie.',
};

export default { en, fr };
