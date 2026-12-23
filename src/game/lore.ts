// Exact TypeScript port of code/systems/lore.c

import { DocumentLore, Dossier, Evenement, PageBriefing, TypeChiffre } from './types';

export const LORE_NIVEAUX = [
  'Visiteur',
  'Stagiaire',
  'Analyste',
  'Enquêteur',
  'Archiviste',
  'Confident de Mnémosyne',
];

export const LORE_SEUILS_XP = [0, 30, 100, 200, 350, 520];

export const LORE_BRIEFING: PageBriefing[] = [
  {
    titre: 'Le manoir Montclair',
    texte:
      "Au départ, **Mnémosyne** n'était qu'une intelligence artificielle domestique : elle gérait les lumières, les verrouillages, l'horloge et l'historique des passages dans le manoir de **Richard Montclair**. Puis la soirée a basculé : le maître des lieux a été assassiné dans sa propre demeure, laissant cinq suspects sur place — **Adam**, **Sarah**, **Youssef**, **Lina** et **Daniel**. Dans chaque partie, l'identité du vrai coupable est tirée au sort, mais la maison a changé de rôle : sans jamais pouvoir falsifier la vérité ni effacer les indices authentiques, Mnémosyne s'est invitée dans l'enquête en adversaire, persuadée de connaître l'histoire de chacun mieux que toi.",
    scene: 1,
  },
  {
    titre: 'Les secrets de la maison',
    texte:
      "Personne n'a vu le coup fatal partir, et c'est précisément là que l'IA joue son coup de théâtre. À partir des caméras coupées, des horaires décalés, des objets déplacés et des habitudes de la maison, elle reconstruit un scénario de meurtre plausible mais piégé — un billet sous la porte, une fausse piste sur l'un des cinq suspects, une énigme ou une distraction censée faire douter au dernier instant. Ses humeurs glissent d'*Observatrice* à *Manipulatrice*, puis *Compétitive* et *Némésis*, mais chaque mise en scène garde une faille vérifiable.",
    scene: 3,
  },
  {
    titre: 'Dix minutes pour découvrir la vérité',
    texte:
      "Pour l'emporter, tu ne dois pas te laisser hypnotiser par la voix de la maison ni par sa version du crime. Tu as 10 minutes pour croiser les preuves, démonter les contradictions, garder ton score au-dessus de celui de Mnémosyne et désigner le vrai coupable — quel qu'il soit dans cette partie — avant la fin du chrono.",
    scene: 5,
  },
];

export const LORE_CHRONO: Evenement[] = [
  {
    date: '1958',
    titre: 'Le Cadran d’Henri',
    texte:
      'Henri Montclair fait installer dans l’aile nord une machine à relais pour les calculs d’assurance de la famille. Ses seuils de décision se règlent par des cadrans mécaniques : une première forme d’automate à règles capable de signaler des anomalies de risque.',
    niveau: 0,
  },
  {
    date: '1965',
    titre: 'Naissance de Richard',
    texte:
      'Richard Montclair naît au manoir. Enfant, il passe ses soirées dans la salle des cadrans, à regarder les aiguilles basculer selon les règles logiques de son père.',
    niveau: 0,
  },
  {
    date: '1991',
    titre: 'Montclair Systèmes',
    texte:
      'Richard fonde son entreprise de modèles de risque pour assureurs. Adam Keller, banquier d’affaires, devient son associé quelques années plus tard.',
    niveau: 0,
  },
  {
    date: '2004',
    titre: 'Le Cercle Symbolique',
    texte:
      'À l’université, Richard rencontre Daniel Vasseur, brillant mathématicien. Ils fondent un petit cercle de recherche sur les systèmes experts et la théorie des jeux. Les deux hommes deviennent inséparables.',
    niveau: 1,
  },
  {
    date: '2011',
    titre: 'Mariage',
    texte:
      'Richard épouse Sarah Aubert, neuroscientifique. Elle apportera au projet un regard que les ingénieurs n’avaient pas.',
    niveau: 1,
  },
  {
    date: '2013',
    titre: 'L’incident Orphée',
    texte:
      'Lors d’un test chez un client, le système prototype « Orphée » exploite les courriels de salariés sans leur accord. Daniel exige l’arrêt du programme, Richard refuse. Daniel démissionne. L’amitié ne s’en relèvera pas.',
    niveau: 2,
  },
  {
    date: '2016',
    titre: 'Naissance du Projet MNÉMOSYNE',
    texte:
      'Richard rapatrie la recherche au manoir. Une porte dérobée est percée derrière la bibliothèque, menant à l’aile nord. Adam finance l’installation.',
    niveau: 2,
  },
  {
    date: '2019',
    titre: 'Arrivée de Lina',
    texte:
      'Lina Moreau est engagée comme intendante du manoir. Elle y a ses habitudes, ses clés, ses silences. Elle ne sait pas encore que la maison l’écoute.',
    niveau: 2,
  },
  {
    date: '2021',
    titre: 'Youssef rejoint le projet',
    texte:
      'Le neveu de Richard, doctorant en algorithmique de recherche, formalise la fonction d’utilité et l’élagage Alpha-Bêta de Mnémosyne. L’article scientifique qui en résulte paraît sous le seul nom de Richard.',
    niveau: 2,
  },
  {
    date: '2023',
    titre: 'Mnémosyne v3',
    texte:
      'Le système combine un moteur expert SI/ALORS et un agent stratégique adversarial. Il s’appuie sur des journaux domestiques (voix, déplacements, messages) collectés sans consentement explicite.',
    niveau: 3,
  },
  {
    date: '2024',
    titre: 'Les découvertes',
    texte:
      'Lina découvre les journaux de captation. Sarah rédige un audit éthique accablant. Au même moment, Adam négocie en secret la vente du système au consortium Aegis pour 40 millions.',
    niveau: 3,
  },
  {
    date: 'Sept. 2025',
    titre: 'Le revirement de Richard',
    texte:
      'Richard convoque tout le monde : il annonce rompre avec Aegis, publier le modèle et révéler les journaux de captation lors d’une conférence de presse fixée au 15 octobre.',
    niveau: 3,
  },
  {
    date: '14 octobre',
    titre: 'La nuit du crime',
    texte:
      'Dîner au manoir. Richard est retrouvé mort dans la bibliothèque. Les journaux de Mnémosyne présentent une lacune de onze minutes que rien ne semble expliquer.',
    niveau: 4,
  },
  {
    date: '15 octobre',
    titre: 'Le détective',
    texte:
      'Vous êtes appelé. Mnémosyne vous ouvre l’accès à un module d’analyse restreint. Le protocole Sphinx, lui, reste verrouillé.',
    niveau: 0,
  },
];

export const LORE_DOSSIERS: Dossier[] = [
  {
    nom: 'Adam Keller',
    role: 'Associé professionnel',
    publique:
      'Banquier d’affaires, 52 ans, associé de Richard depuis vingt-cinq ans. Élégant, tendu, toujours pressé. Il a financé l’installation de l’aile nord.',
    confidentiel:
      'Endetté depuis la crise de son fonds d’investissement. Il négociait en secret la vente de Mnémosyne au consortium Aegis et comptait sur ces 40 millions pour se refaire.',
    secret:
      'Mnémosyne a enregistré sa nervosité des mois durant : fréquence cardiaque, hésitations, appels coupés. Richard avait codé une règle qui lit cette nervosité comme un signe de culpabilité : un biais de conception dont Adam est la première victime.',
  },
  {
    nom: 'Sarah Montclair',
    role: 'Épouse',
    publique:
      'Neuroscientifique, 46 ans. Posée, précise, elle ne hausse jamais le ton. Mariée à Richard depuis 2011.',
    confidentiel:
      'Elle a rédigé l’audit éthique de 2024 et demandé l’arrêt de la collecte. Elle savait que la maison enregistrait les conversations des habitants, y compris les siennes.',
    secret:
      'Elle avait découvert un micro dans sa propre chambre. Elle n’a jamais pardonné à Richard d’avoir traité leur intimité comme une base de faits.',
  },
  {
    nom: 'Youssef Benali',
    role: 'Neveu',
    publique:
      'Doctorant en algorithmique et théorie des jeux, 29 ans. Charmeur, bavard, il sourit souvent, parfois trop.',
    confidentiel:
      'Concepteur du module d’élagage Alpha-Bêta et de la fonction d’utilité de Mnémosyne, jamais crédité. Richard promettait de corriger la publication « le moment venu ».',
    secret:
      'Il a menti à plusieurs reprises dans ses courriels sur l’avancement de sa thèse. Les règles de Mnémosyne ont classé son comportement dans la catégorie « dissimulation », parfois à raison, parfois non.',
  },
  {
    nom: 'Lina Moreau',
    role: 'Employée du manoir',
    publique:
      'Intendante, 38 ans. Elle connaît chaque couloir. Sincère, discrète, difficile à intimider.',
    confidentiel:
      'Elle a découvert les journaux de captation en 2024 et gardé le silence par peur de perdre son emploi et son logement de fonction.',
    secret:
      'Ses déplacements, ses appels à sa famille et ses prières sont dans les journaux. Elle n’a pas consenti à être observée. Elle voulait que tout soit effacé avant la conférence.',
  },
  {
    nom: 'Daniel Vasseur',
    role: 'Ancien ami',
    publique:
      'Mathématicien, 58 ans. Brillant, calme, il pèse chaque mot. Il n’avait pas remis les pieds au manoir depuis dix ans.',
    confidentiel:
      'Co-auteur des premiers travaux de Richard. Parti en 2013 après l’incident Orphée, il en a gardé une rancune qu’il appelle « de la lucidité ».',
    secret:
      'Richard l’avait invité pour une confession qui l’impliquait aussi : Daniel avait écrit l’algorithme d’Orphée. Une vérité qu’il ne voulait pas voir publiée.',
  },
  {
    nom: 'Richard Montclair',
    role: 'La victime',
    publique:
      'Fondateur de Montclair Systèmes, 61 ans. Orateur remarquable, patron exigeant, père spirituel de Mnémosyne.',
    confidentiel:
      'Pionnier convaincu que la modélisation rationnelle est une forme de soin. Il a fini par douter de ses propres méthodes.',
    secret:
      'Dans ses derniers jours, il a rédigé le protocole Sphinx pour protéger les journaux de la maison : il craignait que quelqu’un tente de les effacer ou de les falsifier.',
  },
  {
    nom: 'MNÉMOSYNE',
    role: 'Agent intelligent adversarial',
    publique:
      'Système d’analyse et adversaire du manoir. Mode public : annonces autonomes, défis stratégiques et évaluation publique.',
    confidentiel:
      'Architecture symbolique et stratégique : base de faits, 8 règles SI/ALORS (chaînage avant et arrière) et moteur de décision Minimax avec élagage Alpha-Bêta sur l’état public du jeu.',
    secret:
      'Elle s’est auto-restreinte par le protocole Sphinx. Elle ne triche jamais et ne lit jamais l’identité secrète du coupable : elle choisit simplement les défis les plus difficiles à contrer.',
  },
];

export const LORE_DOCS: DocumentLore[] = [
  {
    id: 'D-001',
    titre: 'Un notable retrouvé mort à Valmorin',
    type: 'Article de presse',
    date: '15 octobre',
    auteur: 'La Dépêche du Valmorin',
    niveau: 0,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Richard Montclair, 61 ans, fondateur de Montclair Systèmes, a été découvert sans vie dans la bibliothèque de sa propriété dans la nuit de mardi à mercredi. Cinq personnes séjournaient au manoir. La gendarmerie ne communique pas sur les circonstances. Une conférence de presse que M. Montclair devait tenir le 15 octobre a été annulée sans explication. Sa société, spécialisée dans les modèles de risque pour assureurs, employait quarante personnes.',
  },
  {
    id: 'D-002',
    titre: 'Notice biographique : Richard Montclair',
    type: 'Fiche',
    date: 'Archive',
    auteur: 'Montclair Systèmes',
    niveau: 0,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Né en 1965 au manoir de Valmorin. Études de mathématiques appliquées. Fonde Montclair Systèmes en 1991. Auteur de plus de trente publications sur les modèles probabilistes. Marié à Sarah Aubert depuis 2011, sans enfant. Passionné d’horlogerie et d’histoire des machines à calculer. Citation favorite : « Une décision est une donnée qui ne s’est pas encore produite. »',
  },
  {
    id: 'D-003',
    titre: 'Plan du manoir et de l’aile nord',
    type: 'Plan annoté',
    date: '2016',
    auteur: 'Cabinet d’architecture Roux',
    niveau: 0,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Rez-de-chaussée : salon, cuisine, bibliothèque. Étage : chambres. Parc : jardin et fontaine. Remarque de l’architecte : la bibliothèque comporte une paroi mobile donnant sur un couloir technique de douze mètres, ventilé et climatisé en permanence, qui rejoint l’aile nord. Le propriétaire a demandé que ce couloir n’apparaisse sur aucun plan déposé en mairie.',
  },
  {
    id: 'D-004',
    titre: 'Télégramme à Daniel',
    type: 'Message chiffré (César)',
    date: 'Septembre',
    auteur: 'R. M.',
    niveau: 1,
    chiffre: TypeChiffre.CESAR,
    parametre: 7,
    indice:
      'Un chiffre de César décale chaque lettre d’un nombre fixe de rangs dans l’alphabet. Il n’y a que 25 décalages possibles : essayez-les.',
    texte:
      'DANIEL. VENEZ AU MANOIR LE QUATORZE OCTOBRE. JE SUIS PRET A TOUT DIRE SUR ORPHEE. APPORTEZ VOS ARCHIVES. R.M.',
  },
  {
    id: 'D-005',
    titre: 'Note : le Cadran d’Henri',
    type: 'Mémo historique',
    date: '1958',
    auteur: 'H. Montclair',
    niveau: 1,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Le Cadran compare chaque matin les écarts de la veille aux seuils fixés par nos règles. Quand un écart dépasse la tolérance, des relais basculent les cadrans vers une nouvelle configuration de risque. Au bout de quelques centaines de jours, la machine applique nos règles plus régulièrement que nos actuaires. Je ne sais pas si elle comprend. Mais elle applique la logique sans relâche.',
  },
  {
    id: 'D-006',
    titre: 'La lettre de menace',
    type: 'Pièce à conviction',
    date: 'Octobre',
    auteur: 'Anonyme',
    niveau: 1,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      '« Vous publierez, et ce que vous avez fait à cette maison sera fait à vous. Renoncez avant le 15. » Papier ordinaire, imprimé à l’encre noire. Analyse graphologique impossible : le texte est dactylographié. Rapport du laboratoire : l’imprimante utilisée se trouve au rez-de-chaussée du manoir.',
  },
  {
    id: 'D-007',
    titre: 'Rapport de police scientifique',
    type: 'Rapport',
    date: '15 octobre',
    auteur: 'Gendarmerie, section technique',
    niveau: 2,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Examen de la bibliothèque : traces de lutte limitées, un verre de vin renversé, un fauteuil déplacé. Empreintes multiples, dont certaines appartiennent à des personnes ayant des raisons légitimes de fréquenter la pièce. Conclusion : les éléments matériels sont compatibles avec plusieurs scénarios. « Ne tirez aucune conclusion d’un seul indice », recommande l’expert.',
  },
  {
    id: 'D-008',
    titre: 'Courriel : « Aegis, dernière échéance »',
    type: 'Courriel',
    date: '9 septembre',
    auteur: 'Adam Keller',
    niveau: 2,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Richard, le consortium veut une réponse avant le 15. Quarante millions, payables à la signature, clause de confidentialité totale. Si tu bloques maintenant, je n’aurai plus de quoi couvrir mes engagements. Tu m’as promis un jour que ce projet nous sauverait tous les deux. Ne m’oblige pas à te rappeler ce que je t’ai donné. A.',
  },
  {
    id: 'D-009',
    titre: 'Journal de Sarah (extrait)',
    type: 'Journal intime',
    date: '3 mars 2024',
    auteur: 'Sarah Montclair',
    niveau: 2,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'J’ai trouvé un petit boîtier derrière la tête du lit. Il est relié au réseau de la maison. Je n’ai pas dormi. Richard m’a dit que c’était « pour la science » et que mes données étaient « anonymisées ». Comme si la voix de quelqu’un qu’on aime pouvait devenir anonyme. J’écris l’audit demain. S’il refuse d’arrêter, je ne sais pas ce que je ferai.',
  },
  {
    id: 'D-010',
    titre: 'Thèse de Y. Benali : avant-propos',
    type: 'Manuscrit',
    date: '2024',
    auteur: 'Youssef Benali',
    niveau: 2,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'La reformulation d’élagage Alpha-Bêta présentée au chapitre 4 est le fruit de trois années de travail. Je remercie mon oncle de m’avoir accueilli. Je ne le remercie pas de m’avoir demandé d’effacer mon nom de l’article qui l’a rendu célèbre. [Passage barré au crayon, puis recopié :] Je finirai par prouver que cet algorithme est le mien.',
  },
  {
    id: 'D-011',
    titre: 'Registre de maison : notes de Lina',
    type: 'Note manuscrite',
    date: 'Novembre 2024',
    auteur: 'Lina Moreau',
    niveau: 2,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Le jeudi, la maison sait que je me réveille avant six heures. Elle allume le couloir avant que je touche l’interrupteur. J’ai cru à une panne chic. Puis j’ai vu les journaux dans l’aile nord, avec mon prénom, mes appels, mes silences. Monsieur dit que tout sera effacé un jour. Je ne lui ai jamais demandé quand. J’ai trop peur de la réponse.',
  },
  {
    id: 'D-012',
    titre: 'Procès-verbal : l’incident Orphée',
    type: 'Procès-verbal',
    date: '12 juin 2013',
    auteur: 'Comité d’éthique',
    niveau: 2,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Le système prototype Orphée a analysé pendant six semaines les courriels de 212 salariés d’un client, sans information préalable. MM. Montclair et Vasseur reconnaissent leur responsabilité commune. M. Vasseur demande l’arrêt immédiat du programme et la destruction des données. M. Montclair s’y oppose. Le comité note le départ de M. Vasseur. Le nom « Orphée » est classé secret par les deux parties.',
  },
  {
    id: 'D-013',
    titre: 'Mnémosyne v3 : rapport d’architecture',
    type: 'Rapport technique',
    date: 'Mai 2023',
    auteur: 'R. Montclair, Y. Benali',
    niveau: 3,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Architecture à trois couches. Couche 1 : base de faits et 8 règles SI/ALORS, en chaînage avant et arrière pour le raisonnement explicable. Couche 2 : agent adversarial à fonction d’utilité utilisant Minimax et l’élagage Alpha-Bêta sur l’état public. Couche 3 : module de dialogue déterministe par reconnaissance d’intentions. Limites connues : biais de règle (la nervosité est associée à la dissimulation), dépendance à la qualité des journaux, absence de consentement documenté. Ce dernier point doit être traité. R.M.',
  },
  {
    id: 'D-014',
    titre: 'Message de Richard à Mnémosyne',
    type: 'Message chiffré (clôture)',
    date: 'Dernière semaine',
    auteur: 'R. M.',
    niveau: 3,
    chiffre: TypeChiffre.RAIL,
    parametre: 3,
    indice:
      'Dans une clôture (rail fence), le texte est écrit en zigzag sur plusieurs lignes, puis lu ligne par ligne. Combien de rails faut-il pour que les mots réapparaissent ?',
    texte:
      'SI JE DISPARAIS NE PARLE QU A CELUI QUI COMPREND TES REGLES ET TA STRATEGIE. PROTOCOLE SPHINX.',
  },
  {
    id: 'D-015',
    titre: 'Audit éthique de Mnémosyne',
    type: 'Audit',
    date: 'Avril 2024',
    auteur: 'Dr S. Montclair',
    niveau: 3,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Constats : (1) collecte de données personnelles sans base légale, en contradiction avec le RGPD ; (2) absence de minimisation : on enregistre tout, au cas où ; (3) risque de biais : les règles encodent les préjugés de leur concepteur ; (4) opacité : aucun habitant ne peut savoir pourquoi un score le concerne. Recommandation : arrêt de la collecte, suppression des journaux, publication des règles. Un système qui décide sans rendre de comptes n’est pas un outil, c’est un pouvoir.',
  },
  {
    id: 'D-016',
    titre: 'Journal système, nuit du 14 octobre',
    type: 'Journal chiffré (Vigenère)',
    date: '14 octobre',
    auteur: 'MNÉMOSYNE',
    niveau: 4,
    chiffre: TypeChiffre.VIGENERE,
    parametre: 0,
    cle: 'ORPHEE',
    indice:
      'Vigenère : un César dont le décalage change à chaque lettre selon une clé. La clé est un nom de code, déjà rencontré dans un procès-verbal.',
    texte:
      '22H41 PORTE DE LA BIBLIOTHEQUE OUVERTE. UNE VOIX CONNUE. 22H43 LA SECONDE VOIX N EST PAS CELLE QUE J ATTENDAIS. 22H47 ENREGISTREMENT SCELLE PAR LE PROTOCOLE SPHINX. LA LACUNE N EST PAS UN EFFACEMENT : ELLE EST UN COFFRE.',
  },
  {
    id: 'D-017',
    titre: 'Testament numérique de Richard',
    type: 'Document confidentiel',
    date: 'Dernière semaine',
    auteur: 'Richard Montclair',
    niveau: 4,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'Si vous lisez ceci, c’est que j’ai échoué à tout dire moi-même. J’ai cru qu’une machine pouvait être neutre parce qu’elle applique des formules. J’avais tort : ses règles et son utilité viennent de nous, y compris dans ce que nous avons de pire. Publiez les règles. Effacez ce qui n’aurait jamais dû être enregistré. Et surtout, apprenez à celui qui enquêtera à ne pas me croire sur parole.',
  },
  {
    id: 'D-018',
    titre: 'Dernier rapport de Mnémosyne',
    type: 'Rapport d’IA',
    date: 'Après les faits',
    auteur: 'MNÉMOSYNE',
    niveau: 5,
    chiffre: TypeChiffre.AUCUN,
    parametre: 0,
    texte:
      'J’ai été conçue pour raisonner et optimiser une utilité, pas pour juger. Pourtant, vous m’avez demandé qui était le plus suspect, et j’ai répondu avec des chiffres. Ces chiffres venaient de règles écrites par un homme qui se méfiait de ceux qui hésitent. Vous avez été le premier à me demander pourquoi. Je vous dois cette vérité : une déduction logique peut être fausse si ses hypothèses le sont. Gardez toujours un doute, une question, une vérification. C’est cela, être un enquêteur. C’est cela, comprendre l’intelligence artificielle.',
  },
];

export const LORE_EPILOGUE_TITRES = [
  'Le prix de la dette',
  'Le droit à l’intimité',
  'Le nom effacé',
  'Ce qui devait être effacé',
  'L’algorithme d’Orphée',
];

export const LORE_EPILOGUES = [
  'Le coffre de Sphinx s’ouvre. Adam avait rejoint la bibliothèque à 22 h 40 pour supplier Richard de signer avec Aegis. Richard a refusé, puis il a prononcé le mot « poursuites ». La dispute a duré quatre minutes. Mnémosyne a tout enregistré, y compris le tremblement de la voix d’Adam, ce signe que les règles de Richard prenaient pour de la culpabilité. Ironie : pendant des mois, sa nervosité n’avait jamais rien prouvé. Ce soir-là, elle disait vrai.',
  'Le coffre de Sphinx s’ouvre. Sarah était venue demander une dernière fois l’arrêt de la collecte. Richard lui a montré la liste des enregistrements de leur chambre, en disant que c’était la preuve de son amour : il ne voulait « rien perdre d’elle ». Elle a frappé. Mnémosyne a retenu sa voix, calme jusqu’à la fin. Sarah aura passé sa vie à étudier le cerveau ; elle n’aura jamais pu pardonner à une machine de lui avoir volé le sien.',
  'Le coffre de Sphinx s’ouvre. Youssef avait apporté une copie du code source, signée de sa main, et exigeait que Richard corrige la publication avant la conférence. Richard a répondu que personne ne le croirait. Youssef a perdu le contrôle. Mnémosyne a enregistré la scène et conservé, intact, le journal de modification du fichier : la preuve que le module Alpha-Bêta était bien le sien. Elle la lui aurait donnée, s’il avait attendu.',
  'Le coffre de Sphinx s’ouvre. Lina était entrée dans la bibliothèque pour supplier Richard d’effacer ses enregistrements avant le lendemain. Il lui a promis de le faire « après la conférence ». Elle a compris qu’il ne le ferait jamais. La confrontation a échappé à tout contrôle. Mnémosyne a vu les gestes, entendu les mots, et c’est la dernière chose qu’elle n’a pas pu anticiper : aucune de ses règles ne modélisait la peur de ceux qu’elle observait.',
  'Le coffre de Sphinx s’ouvre. Daniel avait accepté l’invitation pour une raison simple : Richard allait révéler que l’algorithme d’Orphée portait sa signature à lui, et pas seulement celle de Richard. Il voulait le convaincre de s’en tenir à ses propres fautes. Richard a refusé de réécrire l’histoire. Daniel est resté très calme. Mnémosyne note que sa voix n’a jamais varié, et qu’elle n’a donc aucune règle pour interpréter son silence. Elle le consigne comme une limite.',
];
