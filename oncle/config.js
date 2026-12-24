/* ============================================================
   PIRATE DE L'ESPACE — LE SITE DE TONTON
   FICHIER DE CONFIGURATION : c'est le SEUL fichier à modifier.
   - Ne touche qu'au texte entre guillemets "…".
   - Garde les virgules en fin de ligne.
   ============================================================ */

window.CFG = {

  destinataire: "Tonton",          // ou son prénom
  grade: "Capitaine",              // comment le site l'appelle dans le journal
  expediteur:   "Ton neveu",

  /* ---------- Journal de bord (une ligne = un paragraphe) ---------- */
  journal: [
    "Journal de bord. Jour de Noël.",
    "Un coffre non identifié dérive dans la ceinture d'astéroïdes.",
    "Il porte un pavillon noir… et ton nom.",
    "Ordre de mission : le récupérer. Coûte que coûte."
  ],

  asteroides: 7,                   // nombre d'astéroïdes à détruire

  /* ---------- Le cadeau ---------- */
  cadeau: {
    titre: "L'intégrale d'Albator en BD",
    phrase: "Toute la saga réunie en un seul volume. Pour relire les aventures du capitaine… et rêver de liberté entre les étoiles.",
    couverture: ["ALBATOR", "L'INTÉGRALE"]   // texte écrit sur la couverture du livre dessiné
  },

  /* ---------- Musique ----------
     fichier : laisse "" pour ne pas en mettre.
     depart  : "debut" = dès « Décoder le message », "revelation" = quand le cadeau apparaît */
  musique: { fichier: "assets/audio/musique.mp3", depart: "debut" },

  /* ---------- Vidéo (facultatif) ----------
     Laisse fichier: "" pour sauter cette étape. */
  video: { fichier: "", affiche: "" },

  /* ---------- Message final ---------- */
  message: [
    "Joyeux Noël, Tonton !",
    "Pour qu'il y ait toujours une aventure à portée de main.",
    "Bon voyage parmi les étoiles."
  ],

  sonActiveParDefaut: true
};
