/* ============================================================
   L'ATELIER DE MAMAN — FICHIER DE CONFIGURATION
   C'est le SEUL fichier à modifier.
   - Ne touche qu'au texte entre guillemets "…".
   - Garde les virgules en fin de ligne.
   - Pour vider un champ : ""  (deux guillemets collés).
   ============================================================ */

window.CFG = {

  destinataire: "Maman",
  expediteur:   "Ton fils",

  /* ---------- Accueil ---------- */
  etiquette: "Ne pas ouvrir avant Noël",

  /* ---------- Les petits mots manuscrits de l'intro ---------- */
  intro: [
    "Il paraît que tu as des doigts de fée…",
    "…et toujours un projet en tête.",
    "Alors cette année, on t'a préparé un atelier."
  ],

  /* ---------- Musique ----------
     fichier : laisse "" pour ne pas en mettre.
     depart  : "debut" = dès « Dénouer le lacet », "epreuve" = au début du quiz */
  musique: { fichier: "assets/audio/musique.mp3", depart: "debut" },

  /* ---------- Vidéo (facultatif) ----------
     Laisse fichier: "" pour sauter cette étape.
     Sinon : fichier: "assets/video/message.mp4" */
  video: { fichier: "", affiche: "" },

  /* ---------- Cadeau n°1 : les outils ----------
     Adapte la liste au contenu réel du kit.
     icone possible : "alene", "maillet", "griffe", "couteau",
                      "aiguille", "abatcarre", "regle", "autre" */
  cadeau1: {
    titre: "Ton kit pour travailler le cuir",
    phrase: "Tout ce qu'il faut pour couper, percer, coudre et finir comme une pro.",
    outils: [
      { icone: "couteau",   nom: "Le couteau",            texte: "Pour tailler net." },
      { icone: "griffe",    nom: "Les griffes à frapper", texte: "Des trous bien alignés, à chaque fois." },
      { icone: "maillet",   nom: "Le maillet",            texte: "Pour frapper sans abîmer." },
      { icone: "alene",     nom: "L'alêne",               texte: "Pour percer là où il faut." },
      { icone: "aiguille",  nom: "Aiguilles & fil ciré",  texte: "Le point sellier n'a qu'à bien se tenir." },
      { icone: "abatcarre", nom: "L'abat-carre",          texte: "Pour des bords tout doux." }
    ]
  },

  /* ---------- L'épreuve (quiz « C'est pas faux ») ----------
     Toutes les réponses sont bonnes. Évidemment. */
  quiz: [
    { question: "Combien de points faut-il pour coudre un portefeuille ?",
      reponses: ["Un nombre pair, forcément", "Autant que d'étoiles dans le ciel", "Je préfère ne pas répondre"] },
    { question: "Le cuir, c'est quoi au juste ?",
      reponses: ["Un tissu qui a fait des études", "De la patience en rouleau", "La réponse D"] },
    { question: "Si un maillet tombe dans la forêt et que personne ne l'entend…",
      reponses: ["Il fait quand même toc", "C'est le maillet qui décide", "On a encore perdu le maillet"] }
  ],

  /* ---------- Cadeau n°2 : le t-shirt ---------- */
  cadeau2: {
    titre: "Le t-shirt qui a réponse à tout",
    texteTshirt: "C'EST PAS FAUX",
    phrase: "Pour toutes les fois où tu n'as rien compris mais où tu as eu raison quand même."
  },

  /* ---------- Message final ----------
     Chaque élément = un paragraphe. */
  message: [
    "Joyeux Noël, Maman.",
    "Merci pour tout ce que tu fabriques, avec tes mains comme avec ton cœur.",
    "J'ai hâte de voir ce que tu vas créer avec tout ça."
  ],

  sonActiveParDefaut: true
};
