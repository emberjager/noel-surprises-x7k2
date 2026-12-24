/* ============================================================
   ZEN… OU PRESQUE — LE SITE D'ALYSSA
   FICHIER DE CONFIGURATION : c'est le SEUL fichier à modifier.
   - Ne touche qu'au texte entre guillemets "…".
   - Garde les virgules en fin de ligne.
   ============================================================ */

window.CFG = {

  destinataire: "Alyssa",
  expediteur:   "Ton frère",

  /* ---------- Partie zen ---------- */
  zen: {
    accueil: "Respire, Alyssa.",
    sousTitre: "Ce moment est entièrement consacré à ta sérénité.",
    respirations: 2              // nombre de cycles de respiration
  },

  /* ---------- Cadeau n°1 : le bonsaï ---------- */
  cadeau1: {
    titre: "Un bonsaï LEGO",
    phrase: "Le seul arbre que tu ne pourras pas oublier d'arroser."
  },

  /* ---------- Cadeau n°2 : le cochon ---------- */
  cadeau2: {
    titre: "Le petit cochon qui aspire les jaunes d'œuf",
    phrase: "Il sépare le blanc du jaune. Et il fait un bruit très, très gênant.",
    oeufs: 3                     // nombre de jaunes à aspirer dans le jeu
  },

  /* ---------- Cadeau n°3 : les porte-clés ---------- */
  cadeau3: {
    titre: "Des porte-clés qui disent tout haut ce que tu penses tout bas",
    phrase: "Pour accrocher tes clés… et ton opinion."
  },

  /* ---------- Musiques ----------
     Une par ambiance. Laisse "" pour ne pas en mettre. */
  musiques: {
    zen:       "assets/audio/zen.mp3",         // de la méditation au bonsaï
    cochon:    "assets/audio/cochon.mp3",      // le cochon qui aspire les jaunes
    porteCles: "assets/audio/porte-cles.mp3"   // les porte-clés, jusqu'au message final
  },

  /* ---------- Vidéo (facultatif) ----------
     Laisse fichier: "" pour sauter cette étape. */
  video: { fichier: "", affiche: "" },

  /* ---------- Message final ---------- */
  message: [
    "Joyeux Noël, Alyssa !",
    "Je te souhaite une année pleine de calme intérieur…",
    "…et de grands moments de n'importe quoi. Comme d'habitude."
  ],

  sonActiveParDefaut: true
};
