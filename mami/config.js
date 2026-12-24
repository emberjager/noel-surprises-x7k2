/* ============================================================
   L'HEURE DU THÉ DE MAMI — FICHIER DE CONFIGURATION
   C'est le SEUL fichier à modifier.
   - Ne touche qu'au texte entre guillemets "…".
   - Garde les virgules en fin de ligne.
   ============================================================ */

window.CFG = {

  destinataire: "Mami",
  expediteur:   "Ton petit-fils",

  /* ---------- Les thés proposés au début ---------- */
  thes: [
    { nom: "Thé noir",  couleur: "#7a3b1c" },
    { nom: "Thé vert",  couleur: "#9aa64a" },
    { nom: "Infusion",  couleur: "#c4566a" }
  ],

  infusion: 12,                    // durée de l'infusion, en secondes

  /* ---------- Le cadeau ---------- */
  cadeau: {
    titre: "Un coffret de thé",
    phrase: "Des parfums à découvrir, un sachet après l'autre. Pour faire durer le plaisir… et les moments à deux."
  },

  /* ---------- Musique ----------
     Démarre avec « Préparer le thé ». Laisse fichier: "" pour ne pas en mettre. */
  musique: { fichier: "assets/audio/musique.mp3" },

  /* ---------- Vidéo (facultatif) ----------
     Laisse fichier: "" pour sauter cette étape. */
  video: { fichier: "", affiche: "" },

  /* ---------- Message final ---------- */
  message: [
    "Joyeux Noël, Mami !",
    "Prends le temps de savourer chaque tasse.",
    "Et garde-m'en une pour la prochaine fois que je passe."
  ],

  sonActiveParDefaut: true
};
