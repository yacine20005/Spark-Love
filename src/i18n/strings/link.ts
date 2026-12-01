const en = {
  inviteTitle: 'Invite your partner',
  inviteWithCode: 'Send them this code. Once they enter it, your space opens up for both of you.',
  inviteNoCode: 'Create a code and send it to your partner.',
  codeA11y: (spelled: string) => `Your invite code ${spelled}`,
  copied: 'Copied',
  copyCode: 'Copy code',
  shareCode: 'Share code',
  waiting: 'Waiting for your partner to join…',
  createCode: 'Create my code',
  gotCode: 'Got a code?',
  partnersCode: "Partner's code",
  linkUs: 'Link us',
  copyFailed: 'Could not copy automatically. Select and copy the code above.',
  shareMessage: (code: string) => `Join me on Spark Love. My invite code is ${code}`,
  needsPartnerTitle: 'This is better with two',
};

const fr: typeof en = {
  inviteTitle: 'Invite ta moitié',
  inviteWithCode: 'Envoie-lui ce code. Dès qu’il sera saisi, votre espace s’ouvrira pour vous deux.',
  inviteNoCode: 'Crée un code et envoie-le à ta moitié.',
  codeA11y: (spelled: string) => `Ton code d'invitation ${spelled}`,
  copied: 'Copié',
  copyCode: 'Copier le code',
  shareCode: 'Partager le code',
  waiting: 'En attente de ta moitié…',
  createCode: 'Créer mon code',
  gotCode: 'Tu as un code ?',
  partnersCode: 'Code de ta moitié',
  linkUs: 'Nous relier',
  copyFailed: 'Copie automatique impossible. Sélectionne et copie le code ci-dessus.',
  shareMessage: (code: string) => `Rejoins-moi sur Spark Love. Mon code d'invitation : ${code}`,
  needsPartnerTitle: "C'est mieux à deux",
};

export default { en, fr };
