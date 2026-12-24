/* ============================================================
   LE CARNET DE DIANE — FICHIER DE CONFIGURATION
   C'est le SEUL fichier à modifier.
   - Ne touche qu'au texte entre guillemets "…".
   - Garde les virgules en fin de ligne.
   ============================================================ */

window.CFG = {

  destinataire: "Diane",
  expediteur:   "Ton frère",

  /* ---------- Couverture du carnet ---------- */
  couverture: "Carnet de croquis",
  mention: "Propriété privée — ne pas feuilleter",

  /* ---------- Page croquis ---------- */
  croquis: {
    mot1: "Devine ce qui se cache sous le crayon…",
    titre: "Une main et un pantin articulés en bois",
    phrase: "Pour croquer toutes les poses, même celles que personne n'arrive à tenir.",
    astuce: "Touche le pantin pour changer sa pose"
  },

  /* ---------- Partie gamer ---------- */
  gamer: {
    titre: "Un casque gamer",
    marque: "Turtle Beach",            // laisse "" pour ne pas afficher la marque
    phrase: "Pour entendre les pas de l'ennemi avant qu'il ne te voie. Et pour ne plus entendre le reste de la maison.",
    succes: "Succès débloqué",
    succesNom: "Oreilles légendaires",
    xp: "+1000 XP"
  },

  /* ---------- Musiques ----------
     Une par ambiance. Laisse "" pour ne pas en mettre. */
  musiques: {
    dessin: "assets/audio/dessin.mp3",   // du carnet jusqu'à la page déchirée
    casque: "assets/audio/casque.mp3"    // quand le casque s'allume, jusqu'au message final
  },

  /* ---------- Vidéo (facultatif) ----------
     Laisse fichier: "" pour sauter cette étape. */
  video: { fichier: "", affiche: "" },

  /* ---------- Message final ---------- */
  message: [
    "Joyeux Noël, Diane !",
    "Que tes crayons ne s'émoussent jamais et que ta manette ne lâche jamais.",
    "J'ai hâte de voir ce que tu vas dessiner… et de perdre contre toi."
  ],

  sonActiveParDefaut: true
};
