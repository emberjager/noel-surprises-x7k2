/* ============================================================
   LE COFFRE À ÉNIGMES DE PAPI — FICHIER DE CONFIGURATION
   C'est le SEUL fichier à modifier.
   - Ne touche qu'au texte entre guillemets "…".
   - Garde les virgules en fin de ligne.
   ============================================================ */

window.CFG = {

  destinataire: "Papi",
  expediteur:   "Ton petit-fils",

  /* ---------- Phrase d'accueil ---------- */
  accueil: "Quand j'étais petit, c'est toi qui me posais les énigmes. Cette fois, c'est mon tour.",

  /* ---------- Les énigmes ----------
     bonne : la position de la bonne réponse (1, 2 ou 3)
     indice : affiché après une mauvaise réponse */
  enigmes: [
    { question: "Quel nombre vient ensuite ?\n2 · 4 · 8 · 16 · …",
      reponses: ["24", "32", "20"], bonne: 2,
      indice: "Chaque nombre est le double du précédent." },
    { question: "Plus j'ai de gardiens, moins je suis gardé. Qui suis-je ?",
      reponses: ["Un château", "Un trésor", "Un secret"], bonne: 3,
      indice: "Plus on est nombreux à le connaître…" },
    { question: "Un fermier a 17 moutons. Tous meurent sauf 9. Combien en reste-t-il ?",
      reponses: ["8", "9", "17"], bonne: 2,
      indice: "Relis bien : « tous sauf 9 »." }
  ],

  /* ---------- Le cadeau ---------- */
  cadeau: {
    titre: "Deux livres de casse-tête",
    phrase: "Des centaines d'énigmes pour faire chauffer les méninges… bien plus coriaces que celles-ci.",
    livres: ["Casse-tête", "Énigmes"]     // texte écrit sur la couverture des deux livres dessinés
  },

  /* ---------- Musique ----------
     Démarre avec « Je relève le défi ». Laisse fichier: "" pour ne pas en mettre. */
  musique: { fichier: "assets/audio/musique.mp3" },

  /* ---------- Vidéo (facultatif) ----------
     Laisse fichier: "" pour sauter cette étape. */
  video: { fichier: "", affiche: "" },

  /* ---------- Message final ---------- */
  message: [
    "Joyeux Noël, Papi !",
    "Quand j'étais petit, c'est toi qui me montrais plein de problèmes de maths et de casse-tête.",
    "Aujourd'hui, c'est mon tour.",
    "J'ai hâte de voir combien de temps tu vas tenir face à ces deux livres… et que tu me montres tes astuces."
  ],

  sonActiveParDefaut: true
};
