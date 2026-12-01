const en = {
  sideA: 'Side A · you',
  sideB: 'Side B · them',
  pitch:
    'Answer on your own, then flip the tape and hear theirs. Daily questions, quizzes, swipes and a journal only the two of you can open.',
  completing: 'Completing sign-in…',
  email: 'Email',
  emailPlaceholder: 'you@example.com',
  emailMeCode: 'Email me a code',
  or: 'or',
  google: 'Continue with Google',
  sentCodeBefore: 'We sent a sign-in code to ',
  sentCodeAfter: '. Enter the 6- or 8-digit code from your email — it expires in an hour.',
  code: 'Code',
  signIn: 'Sign in',
  resendIn: (seconds: number) => `Resend code in ${seconds}s`,
  resend: 'Resend code',
  differentEmail: 'Use a different email',
  invalidEmail: 'Enter a valid email address.',
  invalidOtp: 'Enter the 6- or 8-digit code from your email.',
  linkElsewhere:
    'That sign-in link expired or opened in a different browser. Enter the code from your email instead, or request a new one.',
  // Must stay identical to the messages in src/lib/auth.ts (friendlyAuthCallbackError).
  callbackExpired: 'That sign-in link has expired. Enter a fresh code or request a new email.',
  callbackCancelled: 'Sign-in was cancelled. Try again when you are ready.',
  callbackFailed: 'Could not complete sign-in. Please try again.',
  onboardingTitle: 'What should your partner call you?',
  onboardingBody: "This is the name they'll see next to your answers and journal entries.",
  namePlaceholder: 'Sam',
  continue: 'Continue',
};

const fr: typeof en = {
  sideA: 'Face A · toi',
  sideB: "Face B · l'autre",
  pitch:
    'Réponds de ton côté, puis retourne la cassette pour découvrir ses réponses. Questions du jour, quiz, swipes et un journal rien qu’à vous deux.',
  completing: 'Connexion en cours…',
  email: 'E-mail',
  emailPlaceholder: 'toi@exemple.fr',
  emailMeCode: 'Recevoir un code par e-mail',
  or: 'ou',
  google: 'Continuer avec Google',
  sentCodeBefore: "On t'a envoyé un code de connexion à ",
  sentCodeAfter: '. Saisis le code à 6 ou 8 chiffres reçu par e-mail — il expire dans une heure.',
  code: 'Code',
  signIn: 'Se connecter',
  resendIn: (seconds: number) => `Renvoyer le code dans ${seconds} s`,
  resend: 'Renvoyer le code',
  differentEmail: 'Utiliser un autre e-mail',
  invalidEmail: 'Saisis une adresse e-mail valide.',
  invalidOtp: 'Saisis le code à 6 ou 8 chiffres reçu par e-mail.',
  linkElsewhere:
    "Ce lien de connexion a expiré ou s'est ouvert dans un autre navigateur. Saisis plutôt le code reçu par e-mail, ou demandes-en un nouveau.",
  callbackExpired: 'Ce lien de connexion a expiré. Saisis un nouveau code ou demande un nouvel e-mail.',
  callbackCancelled: 'Connexion annulée. Réessaie quand tu veux.',
  callbackFailed: 'Impossible de finaliser la connexion. Réessaie.',
  onboardingTitle: 'Comment ta moitié doit-elle t’appeler ?',
  onboardingBody: "C'est le nom qui s'affichera à côté de tes réponses et de tes souvenirs.",
  namePlaceholder: 'Sam',
  continue: 'Continuer',
};

export default { en, fr };
