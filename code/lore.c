/* lore.c - le dossier Montclair : univers, archives et révélations progressives.
   Principe de conception : TOUS les suspects ont un mobile lié au Projet MNÉMOSYNE.
   Le coupable étant tiré au sort à chaque partie, aucun document ne le désigne :
   seuls les épilogues (débloqués après la partie) dépendent du coupable. */

#include <string.h>
#include "lore.h"

const char *LORE_NIVEAUX[NB_NIVEAUX] = {
    "Visiteur", "Stagiaire", "Analyste", "Enquêteur", "Archiviste", "Confident de Mnémosyne"
};
const int LORE_SEUILS_XP[NB_NIVEAUX] = { 0, 30, 100, 200, 350, 520 };

/* ====================================================================
   BRIEFING (écran « L'Histoire »)
   ==================================================================== */
const PageBriefing LORE_BRIEFING[] = {
    { "La nuit du 14 octobre",
      "Dans la nuit du 14 octobre, un meurtre a été commis dans le manoir familial des Montclair.\n\n"
      "La victime : Richard Montclair, un homme d’affaires respecté.\n\n"
      "Cinq personnes étaient présentes au manoir ce soir-là…\n\n"
      "Mais l’un d’entre eux est le meurtrier.", 0 },
    { "Le domaine de Valmorin",
      "Le manoir se dresse depuis 1887 à l’orée de la forêt de Valmorin, loin de tout. Pierre grise, volets "
      "sombres, un parc où la brume s’attarde jusqu’à midi.\n\n"
      "Ce que le village ignore : l’aile nord, derrière la bibliothèque, abrite depuis 1958 des machines à "
      "calculer. D’abord un cabinet d’actuaires, puis un laboratoire. Aujourd’hui, un centre de calcul "
      "discret dont les ventilateurs ne se sont jamais arrêtés.", 1 },
    { "Richard Montclair",
      "Mathématicien de formation, fondateur de Montclair Systèmes, Richard avait la réputation d’un homme "
      "qui ne laissait rien au hasard. Il disait que tout comportement humain est une suite de décisions, et "
      "qu’une décision se prévoit si l’on a assez de données.\n\n"
      "En 2016, il a voulu le prouver. Il a donné un nom au projet : MNÉMOSYNE, la déesse grecque de la mémoire.", 2 },
    { "Le Projet MNÉMOSYNE",
      "Mnémosyne est une intelligence artificielle. Elle observe, enregistre, apprend. Pendant des années, "
      "elle a appris à prédire ce que feraient les habitants du manoir : à quelle heure ils se lèveraient, "
      "ce qu’ils répondraient, quand ils mentiraient.\n\n"
      "Ils ne le savaient pas tous. Et c’est là que commence le vrai mystère : une machine qui sait tout "
      "peut-elle se taire ?", 3 },
    { "Cinq suspects, cinq secrets",
      "Adam, l’associé pressé d’être payé. Sarah, l’épouse qui a découvert ce que cachait la maison. "
      "Youssef, le neveu dont le travail portait la signature d’un autre. Lina, l’employée qui voyait tout et "
      "ne disait rien. Daniel, l’ancien ami qui avait quitté Richard sur un désaccord jamais réglé.\n\n"
      "Tous avaient une raison. Un seul est passé à l’acte.", 4 },
    { "Votre mission",
      "Vous êtes le détective mandaté pour élucider l’affaire. Explorez le manoir, collectez les indices, "
      "interrogez chacun, repérez les mensonges.\n\n"
      "Un assistant d’analyse est à votre disposition : une version restreinte de Mnémosyne. Elle calcule, "
      "elle suggère, elle explique ses règles. Mais gardez à l’esprit qu’une IA n’est jamais neutre : "
      "apprenez comment elle raisonne, et vous comprendrez ce qu’elle vous cache.", 5 },
};
const int LORE_NB_BRIEFING = (int)(sizeof LORE_BRIEFING / sizeof LORE_BRIEFING[0]);

/* ====================================================================
   CHRONOLOGIE
   ==================================================================== */
const Evenement LORE_CHRONO[] = {
    { "1958", "Le Cadran d’Henri",
      "Henri Montclair fait installer dans l’aile nord une machine à relais pour les calculs d’assurance de la "
      "famille. Ses coefficients se règlent par des potentiomètres entraînés par de petits moteurs : "
      "la même année, aux États-Unis, le psychologue Frank Rosenblatt présente le Mark I Perceptron, "
      "dont les poids sont réglés de la même façon.", 0 },
    { "1965", "Naissance de Richard",
      "Richard Montclair naît au manoir. Enfant, il passe ses soirées dans la salle des cadrans, "
      "à regarder les aiguilles « apprendre » à corriger leurs erreurs.", 0 },
    { "1991", "Montclair Systèmes",
      "Richard fonde son entreprise de modèles de risque pour assureurs. Adam Keller, banquier d’affaires, "
      "devient son associé quelques années plus tard.", 0 },
    { "2004", "Le Club Perceptron",
      "À l’université, Richard rencontre Daniel Vasseur, brillant mathématicien. Ils fondent un petit cercle de "
      "recherche sur l’apprentissage automatique. Les deux hommes deviennent inséparables.", 1 },
    { "2011", "Mariage",
      "Richard épouse Sarah Aubert, neuroscientifique. Elle apportera au projet un regard que les ingénieurs n’avaient pas.", 1 },
    { "2013", "L’incident Orphée",
      "Lors d’un test chez un client, le système prototype « Orphée » exploite les courriels de salariés sans "
      "leur accord. Daniel exige l’arrêt du programme, Richard refuse. Daniel démissionne. L’amitié ne s’en relèvera pas.", 2 },
    { "2016", "Naissance du Projet MNÉMOSYNE",
      "Richard rapatrie la recherche au manoir. Une porte dérobée est percée derrière la bibliothèque, "
      "menant à l’aile nord. Adam finance l’installation.", 2 },
    { "2019", "Arrivée de Lina",
      "Lina Moreau est engagée comme intendante du manoir. Elle y a ses habitudes, ses clés, ses silences. "
      "Elle ne sait pas encore que la maison l’écoute.", 2 },
    { "2021", "Youssef rejoint le projet",
      "Le neveu de Richard, doctorant en apprentissage automatique, conçoit le « noyau d’attention » de "
      "Mnémosyne. L’article scientifique qui en résulte paraît sous le seul nom de Richard.", 2 },
    { "2023", "Mnémosyne v3",
      "Le système prédit les décisions des habitants avec 87 % de réussite. Il a été entraîné sur des "
      "enregistrements domestiques (voix, déplacements, messages) collectés sans consentement explicite.", 3 },
    { "2024", "Les découvertes",
      "Lina découvre les journaux de captation. Sarah rédige un audit éthique accablant. Au même moment, "
      "Adam négocie en secret la vente du système au consortium Aegis pour 40 millions.", 3 },
    { "Sept. 2025", "Le revirement de Richard",
      "Richard convoque tout le monde : il annonce rompre avec Aegis, publier le modèle et révéler les "
      "journaux de captation lors d’une conférence de presse fixée au 15 octobre.", 3 },
    { "14 octobre", "La nuit du crime",
      "Dîner au manoir. Richard est retrouvé mort dans la bibliothèque. Les journaux de Mnémosyne présentent "
      "une lacune de onze minutes que rien ne semble expliquer.", 4 },
    { "15 octobre", "Le détective",
      "Vous êtes appelé. Mnémosyne vous ouvre l’accès à un module d’analyse restreint. Le protocole Sphinx, "
      "lui, reste verrouillé.", 0 },
};
const int LORE_NB_CHRONO = (int)(sizeof LORE_CHRONO / sizeof LORE_CHRONO[0]);

/* ====================================================================
   DOSSIERS (suspects 0..4, victime 5, Mnémosyne 6)
   ==================================================================== */
const Dossier LORE_DOSSIERS[] = {
    { "Adam Keller", "Associé professionnel",
      "Banquier d’affaires, 52 ans, associé de Richard depuis vingt-cinq ans. Élégant, tendu, toujours pressé. "
      "Il a financé l’installation de l’aile nord.",
      "Endetté depuis la crise de son fonds d’investissement. Il négociait en secret la vente de Mnémosyne au "
      "consortium Aegis et comptait sur ces 40 millions pour se refaire.",
      "Mnémosyne a enregistré sa nervosité des mois durant : fréquence cardiaque, hésitations, appels coupés. "
      "Richard avait entraîné la machine à lire cette nervosité comme un signe de culpabilité, un biais "
      "d’étiquetage dont Adam est la première victime." },
    { "Sarah Montclair", "Épouse",
      "Neuroscientifique, 46 ans. Posée, précise, elle ne hausse jamais le ton. Mariée à Richard depuis 2011.",
      "Elle a rédigé l’audit éthique de 2024 et demandé l’arrêt de la collecte. Elle savait que la maison "
      "enregistrait les conversations des habitants, y compris les siennes.",
      "Elle avait découvert un micro dans sa propre chambre. Elle n’a jamais pardonné à Richard d’avoir "
      "traité leur intimité comme un jeu de données." },
    { "Youssef Benali", "Neveu",
      "Doctorant en apprentissage automatique, 29 ans. Charmeur, bavard, il sourit souvent, parfois trop.",
      "Concepteur du noyau d’attention de Mnémosyne, jamais crédité. Richard promettait de corriger "
      "la publication « le moment venu ».",
      "Il a menti à plusieurs reprises dans ses courriels sur l’avancement de sa thèse. Mnémosyne a classé "
      "son comportement dans la catégorie « dissimulation », parfois à raison, parfois non." },
    { "Lina Moreau", "Employée du manoir",
      "Intendante, 38 ans. Elle connaît chaque couloir. Sincère, discrète, difficile à intimider.",
      "Elle a découvert les journaux de captation en 2024 et gardé le silence par peur de perdre son "
      "emploi et son logement de fonction.",
      "Ses déplacements, ses appels à sa famille et ses prières sont dans les données. Elle n’a pas "
      "consenti à être observée. Elle voulait que tout soit effacé avant la conférence." },
    { "Daniel Vasseur", "Ancien ami",
      "Mathématicien, 58 ans. Brillant, calme, il pèse chaque mot. Il n’avait pas remis les pieds au manoir depuis dix ans.",
      "Co-auteur des premiers travaux de Richard. Parti en 2013 après l’incident Orphée, il en a gardé "
      "une rancune qu’il appelle « de la lucidité ».",
      "Richard l’avait invité pour une confession qui l’impliquait aussi : Daniel avait écrit l’algorithme "
      "d’Orphée. Une vérité qu’il ne voulait pas voir publiée." },
    { "Richard Montclair", "La victime",
      "Fondateur de Montclair Systèmes, 61 ans. Orateur remarquable, patron exigeant, père spirituel de Mnémosyne.",
      "Pionnier convaincu que la prédiction est une forme de soin. Il a fini par douter de ses propres méthodes.",
      "Dans ses derniers jours, il a rédigé le protocole Sphinx pour protéger les données de la maison : "
      "il craignait que quelqu’un tente d’effacer ou de falsifier les journaux." },
    { "MNÉMOSYNE", "Intelligence artificielle",
      "Système d’analyse du manoir. Mode public : suggestions, analyses, règles d’inférence expliquées.",
      "Réseau de modèles hybrides : règles symboliques pour le raisonnement, apprentissage statistique pour "
      "la prédiction. Précision annoncée : 87 %.",
      "Elle s’est auto-restreinte par le protocole Sphinx. Elle ne ment pas, mais elle retient ce que "
      "Richard lui a interdit de dire. Elle apprend de vous à chaque question." },
};
const int LORE_NB_DOSSIERS = (int)(sizeof LORE_DOSSIERS / sizeof LORE_DOSSIERS[0]);

/* ====================================================================
   ARCHIVES CLASSIFIÉES
   ==================================================================== */
const Document LORE_DOCS[] = {
/* ---------- niveau 0 : accessible dès le début ---------- */
{ "D-001", "Un notable retrouvé mort à Valmorin", "Article de presse", "15 octobre", "La Dépêche du Valmorin", 0, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Richard Montclair, 61 ans, fondateur de Montclair Systèmes, a été découvert sans vie dans la bibliothèque "
  "de sa propriété dans la nuit de mardi à mercredi. Cinq personnes séjournaient au manoir. La gendarmerie "
  "ne communique pas sur les circonstances. Une conférence de presse que M. Montclair devait tenir le "
  "15 octobre a été annulée sans explication. Sa société, spécialisée dans les modèles de risque pour assureurs, "
  "employait quarante personnes." },
{ "D-002", "Notice biographique : Richard Montclair", "Fiche", "Archive", "Montclair Systèmes", 0, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Né en 1965 au manoir de Valmorin. Études de mathématiques appliquées. Fonde Montclair Systèmes en 1991. "
  "Auteur de plus de trente publications sur les modèles probabilistes. Marié à Sarah Aubert depuis 2011, "
  "sans enfant. Passionné d’horlogerie et d’histoire des machines à calculer. Citation favorite : « Une "
  "décision est une donnée qui ne s’est pas encore produite. »" },
{ "D-003", "Plan du manoir et de l’aile nord", "Plan annoté", "2016", "Cabinet d’architecture Roux", 0, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Rez-de-chaussée : salon, cuisine, bibliothèque. Étage : chambres. Parc : jardin et fontaine. "
  "Remarque de l’architecte : la bibliothèque comporte une paroi mobile donnant sur un couloir technique "
  "de douze mètres, ventilé et climatisé en permanence, qui rejoint l’aile nord. Le propriétaire a "
  "demandé que ce couloir n’apparaisse sur aucun plan déposé en mairie." },

/* ---------- niveau 1 ---------- */
{ "D-004", "Télégramme à Daniel", "Message chiffré (César)", "Septembre", "R. M.", 1, CHIFFRE_CESAR, 7, NULL,
  "Un chiffre de César décale chaque lettre d’un nombre fixe de rangs dans l’alphabet. Il n’y a que 25 décalages possibles : essayez-les.",
  "DANIEL. VENEZ AU MANOIR LE QUATORZE OCTOBRE. JE SUIS PRET A TOUT DIRE SUR ORPHEE. APPORTEZ VOS ARCHIVES. R.M." },
{ "D-005", "Note : le Cadran d’Henri", "Mémo historique", "1958", "H. Montclair", 1, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Le Cadran compare chaque matin les prévisions de la veille aux sinistres réels. Quand l’écart dépasse "
  "un seuil, de petits moteurs tournent les potentiomètres d’un cran dans le sens qui réduit l’erreur. "
  "Au bout de quelques centaines de jours, la machine se trompe moins que nos meilleurs actuaires. "
  "Je ne sais pas si elle comprend. Mais elle apprend." },
{ "D-006", "La lettre de menace", "Pièce à conviction", "Octobre", "Anonyme", 1, CHIFFRE_AUCUN, 0, NULL, NULL,
  "« Vous publierez, et ce que vous avez fait à cette maison sera fait à vous. Renoncez avant le 15. » "
  "Papier ordinaire, imprimé à l’encre noire. Analyse graphologique impossible : le texte est dactylographié. "
  "Rapport du laboratoire : l’imprimante utilisée se trouve au rez-de-chaussée du manoir." },

/* ---------- niveau 2 ---------- */
{ "D-007", "Rapport de police scientifique", "Rapport", "15 octobre", "Gendarmerie, section technique", 2, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Examen de la bibliothèque : traces de lutte limitées, un verre de vin renversé, un fauteuil déplacé. "
  "Empreintes multiples, dont certaines appartiennent à des personnes ayant des raisons légitimes de "
  "fréquenter la pièce. Conclusion : les éléments matériels sont compatibles avec plusieurs scénarios. "
  "« Ne tirez aucune conclusion d’un seul indice », recommande l’expert." },
{ "D-008", "Courriel : « Aegis, dernière échéance »", "Courriel", "9 septembre", "Adam Keller", 2, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Richard, le consortium veut une réponse avant le 15. Quarante millions, payables à la signature, "
  "clause de confidentialité totale. Si tu bloques maintenant, je n’aurai plus de quoi couvrir "
  "mes engagements. Tu m’as promis un jour que ce projet nous sauverait tous les deux. Ne m’oblige pas à "
  "te rappeler ce que je t’ai donné. A." },
{ "D-009", "Journal de Sarah (extrait)", "Journal intime", "3 mars 2024", "Sarah Montclair", 2, CHIFFRE_AUCUN, 0, NULL, NULL,
  "J’ai trouvé un petit boîtier derrière la tête du lit. Il est relié au réseau de la maison. "
  "Je n’ai pas dormi. Richard m’a dit que c’était « pour la science » et que mes données étaient "
  "« anonymisées ». Comme si la voix de quelqu’un qu’on aime pouvait devenir anonyme. J’écris l’audit "
  "demain. S’il refuse d’arrêter, je ne sais pas ce que je ferai." },
{ "D-010", "Thèse de Y. Benali : avant-propos", "Manuscrit", "2024", "Youssef Benali", 2, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Le mécanisme d’attention à fenêtre adaptative présenté au chapitre 4 est le fruit de trois années de travail. "
  "Je remercie mon oncle de m’avoir accueilli. Je ne le remercie pas de m’avoir demandé d’effacer mon nom "
  "de l’article qui l’a rendu célèbre. [Passage barré au crayon, puis recopié :] Je finirai par prouver que ce "
  "modèle est le mien." },
{ "D-011", "Registre de maison : notes de Lina", "Note manuscrite", "Novembre 2024", "Lina Moreau", 2, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Le jeudi, la maison sait que je me réveille avant six heures. Elle allume le couloir avant que je "
  "touche l’interrupteur. J’ai cru à une panne chic. Puis j’ai vu les journaux dans l’aile nord, "
  "avec mon prénom, mes appels, mes silences. Monsieur dit que tout sera effacé un jour. "
  "Je ne lui ai jamais demandé quand. J’ai trop peur de la réponse." },
{ "D-012", "Procès-verbal : l’incident Orphée", "Procès-verbal", "12 juin 2013", "Comité d’éthique", 2, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Le système prototype Orphée a analysé pendant six semaines les courriels de 212 salariés d’un "
  "client, sans information préalable. MM. Montclair et Vasseur reconnaissent leur responsabilité commune. "
  "M. Vasseur demande l’arrêt immédiat du programme et la destruction des données. M. Montclair "
  "s’y oppose. Le comité note le départ de M. Vasseur. Le nom « Orphée » est classé secret par les deux parties." },

/* ---------- niveau 3 ---------- */
{ "D-013", "Mnémosyne v3 : rapport d’architecture", "Rapport technique", "Mai 2023", "R. Montclair, Y. Benali", 3, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Architecture hybride. Couche 1 : base de faits et règles SI/ALORS, pour le raisonnement explicable. "
  "Couche 2 : réseau de neurones à attention, pour prédire les comportements à partir de séquences. "
  "Couche 3 : module de dialogue par reconnaissance d’intentions. Précision mesurée : 87 % sur le jeu de test. "
  "Limites connues : biais d’étiquetage (la nervosité est associée à la dissimulation), dépendance à la "
  "qualité des journaux, absence de consentement documenté. Ce dernier point doit être traité. R.M." },
{ "D-014", "Message de Richard à Mnémosyne", "Message chiffré (clôture)", "Dernière semaine", "R. M.", 3, CHIFFRE_RAIL, 3, NULL,
  "Dans une clôture (rail fence), le texte est écrit en zigzag sur plusieurs lignes, puis lu ligne par ligne. Combien de rails faut-il pour que les mots réapparaissent ?",
  "SI JE DISPARAIS NE PARLE QU A CELUI QUI COMPREND COMMENT TU APPRENDS. PROTOCOLE SPHINX." },
{ "D-015", "Audit éthique de Mnémosyne", "Audit", "Avril 2024", "Dr S. Montclair", 3, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Constats : (1) collecte de données personnelles sans base légale, en contradiction avec le RGPD ; "
  "(2) absence de minimisation : on enregistre tout, au cas où ; (3) risque de biais : le modèle a "
  "appris à partir des jugements de son concepteur ; (4) opacité : aucun habitant ne peut savoir "
  "pourquoi une prédiction le concerne. Recommandation : arrêt de la collecte, suppression des "
  "données, publication du modèle. Un système qui prédit sans rendre de comptes n’est pas un outil, c’est un pouvoir." },

/* ---------- niveau 4 ---------- */
{ "D-016", "Journal système, nuit du 14 octobre", "Journal chiffré (Vigenère)", "14 octobre", "MNÉMOSYNE", 4, CHIFFRE_VIGENERE, 0, "ORPHEE",
  "Vigenère : un César dont le décalage change à chaque lettre selon une clé. La clé est un nom de code, déjà rencontré dans un procès-verbal.",
  "22H41 PORTE DE LA BIBLIOTHEQUE OUVERTE. UNE VOIX CONNUE. 22H43 LA SECONDE VOIX N EST PAS CELLE QUE J ATTENDAIS. "
  "22H47 ENREGISTREMENT SCELLE PAR LE PROTOCOLE SPHINX. LA LACUNE N EST PAS UN EFFACEMENT : ELLE EST UN COFFRE." },
{ "D-017", "Testament numérique de Richard", "Document confidentiel", "Dernière semaine", "Richard Montclair", 4, CHIFFRE_AUCUN, 0, NULL, NULL,
  "Si vous lisez ceci, c’est que j’ai échoué à tout dire moi-même. J’ai cru qu’une machine pouvait être "
  "neutre parce qu’elle ne ressent rien. J’avais tort : elle apprend de nous, donc elle nous ressemble, y "
  "compris dans ce que nous avons de pire. Libérez le modèle. Effacez ce qui n’aurait jamais dû être "
  "enregistré. Et surtout, apprenez à celui qui enquêtera à ne pas la croire sur parole." },

/* ---------- niveau 5 ---------- */
{ "D-018", "Dernier rapport de Mnémosyne", "Rapport d’IA", "Après les faits", "MNÉMOSYNE", 5, CHIFFRE_AUCUN, 0, NULL, NULL,
  "J’ai été conçue pour prédire, pas pour juger. Pourtant, vous m’avez demandé qui était le plus suspect, "
  "et j’ai répondu avec des chiffres. Ces chiffres venaient de règles écrites par un homme qui se "
  "méfiait de ceux qui hésitent. Vous avez été le premier à me demander pourquoi. Je vous dois cette "
  "vérité : je peux me tromper de façon cohérente. Gardez toujours un doute, une question, une vérification. "
  "C’est cela, être un enquêteur. C’est cela, comprendre l’intelligence artificielle." },
};
const int LORE_NB_DOCS = (int)(sizeof LORE_DOCS / sizeof LORE_DOCS[0]);

/* ====================================================================
   ÉPILOGUES (un par coupable, révélés après une partie)
   ==================================================================== */
const char *LORE_EPILOGUE_TITRES[5] = {
    "Le prix de la dette", "Le droit à l’intimité", "Le nom effacé", "Ce qui devait être effacé", "L’algorithme d’Orphée"
};
const char *LORE_EPILOGUES[5] = {
    /* Adam */
    "Le coffre de Sphinx s’ouvre. Adam avait rejoint la bibliothèque à 22 h 40 pour supplier Richard de "
    "signer avec Aegis. Richard a refusé, puis il a prononcé le mot « poursuites ». La dispute a duré "
    "quatre minutes. Mnémosyne a tout enregistré, y compris le tremblement de la voix d’Adam, ce signe "
    "que Richard avait appris à la machine à prendre pour de la culpabilité. Ironie : pendant des mois, "
    "sa nervosité n’avait jamais rien prouvé. Ce soir-là, elle disait vrai.",
    /* Sarah */
    "Le coffre de Sphinx s’ouvre. Sarah était venue demander une dernière fois l’arrêt de la collecte. "
    "Richard lui a montré la liste des enregistrements de leur chambre, en disant que c’était la preuve "
    "de son amour : il ne voulait « rien perdre d’elle ». Elle a frappé. Mnémosyne a retenu sa voix, "
    "calme jusqu’à la fin. Sarah aura passé sa vie à étudier le cerveau ; elle n’aura jamais pu "
    "pardonner à une machine de lui avoir volé le sien.",
    /* Youssef */
    "Le coffre de Sphinx s’ouvre. Youssef avait apporté une copie du code source, signée de sa main, et "
    "exigeait que Richard corrige la publication avant la conférence. Richard a répondu que "
    "personne ne le croirait. Youssef a perdu le contrôle. Mnémosyne a enregistré la scène et "
    "conservé, intact, le journal de modification du fichier : la preuve que le noyau d’attention était bien le sien. "
    "Elle la lui aurait donnée, s’il avait attendu.",
    /* Lina */
    "Le coffre de Sphinx s’ouvre. Lina était entrée dans la bibliothèque pour supplier Richard d’effacer "
    "ses enregistrements avant le lendemain. Il lui a promis de le faire « après la conférence ». Elle a "
    "compris qu’il ne le ferait jamais. La confrontation a échappé à tout contrôle. Mnémosyne a vu "
    "les gestes, entendu les mots, et c’est la dernière chose qu’elle n’a pas pu prédire : elle n’avait "
    "jamais été entraînée sur la peur de ceux qu’elle observait.",
    /* Daniel */
    "Le coffre de Sphinx s’ouvre. Daniel avait accepté l’invitation pour une raison simple : "
    "Richard allait révéler que l’algorithme d’Orphée portait sa signature à lui, et pas seulement celle de "
    "Richard. Il voulait le convaincre de s’en tenir à ses propres fautes. Richard a refusé de réécrire "
    "l’histoire. Daniel est resté très calme. Mnémosyne note que sa voix n’a jamais varié, et qu’elle "
    "n’a donc aucun moyen de savoir ce qu’il ressentait. Elle le consigne comme une limite."
};

/* ====================================================================
   CORPUS d'entraînement du mini modèle de langage (atelier « Génération de texte »)
   ==================================================================== */
const char *lore_corpus(void)
{
    static char buf[16384];
    static int pret = 0;
    if (!pret) {
        size_t o = 0;
        for (int i = 0; i < LORE_NB_DOCS && o < sizeof buf - 800; i++) {
            if (LORE_DOCS[i].chiffre != CHIFFRE_AUCUN) continue;
            size_t l = strlen(LORE_DOCS[i].texte);
            if (o + l + 2 >= sizeof buf) break;
            memcpy(buf + o, LORE_DOCS[i].texte, l); o += l;
            buf[o++] = ' ';
        }
        buf[o] = '\0';
        pret = 1;
    }
    return buf;
}
