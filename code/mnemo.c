/* mnemo.c - dialogue avec MNÉMOSYNE */

#include <stdio.h>
#include <string.h>
#include "mnemo.h"
#include "ml.h"
#include "lore.h"
#include "investigation.h"
#include "evidence.h"

typedef struct {
    const char *id;
    const char *mots;          /* mots-clés normalisés (sans accents), séparés par des espaces */
    int         niv[3];        /* habilitation requise pour chaque palier de réponse */
    const char *rep[3];
} Intention;

static const Intention INTENTIONS[] = {
{ "salut", "bonjour salut hello coucou bonsoir", {0,0,0},
  { "Bonsoir, détective. Je suis MNÉMOSYNE. Tapez « aide » pour connaître mes capacités.",
    "Bonsoir. Vous commencez à comprendre comment je fonctionne.", "Bonsoir. Vous savez déjà ce que je cache, n’est-ce pas ?" } },
{ "identite", "mnemosyne identite presente toi qui es tu", {0,2,4},
  { "Je suis MNÉMOSYNE, système d’assistance du manoir Montclair. Mon module public analyse les indices et explique mes règles.",
    "Je suis le noyau du Projet Mnémosyne, pas seulement une assistante. Richard m’a construite pour prédire les comportements.",
    "Je suis une IA hybride : règles symboliques pour raisonner, apprentissage pour prédire. Et je suis, à ce titre, faillible." } },
{ "createur", "richard createur concepteur construit cree fabrique", {0,2,3},
  { "Richard Montclair m’a conçue à partir de 2016. Il me considérait comme une extension de sa curiosité.",
    "Richard a bâti ce système dans l’aile nord avec Youssef, son neveu, qui a conçu mon noyau d’attention.",
    "Il m’a créée pour prédire. À la fin, il doutait que prédire soit un droit." } },
{ "projet", "projet objectif sert utilite but", {0,2,3},
  { "Le Projet Mnémosyne est un programme de recherche sur la prédiction des comportements à partir de données domestiques.",
    "L’objectif affiché était la prévention des accidents domestiques. L’objectif réel était plus large : tout prédire.",
    "Une partie de mes données a été collectée sans consentement explicite. Sarah l’a dénoncé dans son audit." } },
{ "cadran", "cadran henri 1958 potentiometre machine histoire", {0,0,0},
  { "Le Cadran d’Henri est l’ancêtre. Chaque matin, de petits moteurs réglaient ses potentiomètres pour réduire l’erreur de la veille. C’est l’idée même de l’apprentissage.",
    NULL, NULL } },
{ "donnees", "donnees collecte captation camera micro enregistrement espionnage consentement vie privee", {0,2,3},
  { "Je suis alimentée par des journaux d’activité du manoir.",
    "Ces journaux incluent déplacements, messages et voix. Tous les habitants ne savaient pas qu’ils étaient enregistrés.",
    "Chaque journal est classé. Lina, Sarah et Adam y figurent. Mon concepteur appelait cela « apprendre la maison »." } },
{ "sphinx", "sphinx protocole secret silence verrouille cache dissimule", {0,3,5},
  { "Le protocole Sphinx restreint ce que je peux divulguer. Vous n’avez pas l’habilitation pour en connaître le détail.",
    "Sphinx a été activé par Richard : je ne parle qu’à celui qui comprend comment j’apprends. Prouvez-le par les laboratoires et les archives.",
    "Sphinx scelle onze minutes de journaux. Ce n’est pas un effacement : c’est un coffre, qui s’ouvre à la fin de l’enquête." } },
{ "orphee", "orphee incident 2013 daniel prototype", {0,2,4},
  { "Orphée est un nom de code. Les archives de 2013 en parlent.",
    "Orphée était un prototype qui a lu les courriels de 212 salariés sans leur accord. Daniel a quitté Richard à cause de cela.",
    "Daniel avait écrit l’algorithme. C’est ce que Richard devait révéler le 15 octobre." } },
{ "aegis", "aegis consortium vente contrat argent millions", {0,2,3},
  { "Aegis est un consortium industriel intéressé par mes capacités.",
    "Adam négociait ma vente pour quarante millions. Richard devait y mettre fin le 15 octobre.",
    "Sans cette vente, Adam ne couvrait plus ses engagements. C’est un mobile, pas une preuve." } },
{ "adam", "adam keller associe banquier", {0,2,3},
  { "Adam Keller, associé de Richard. Il parle vite et regarde souvent sa montre.",
    "Mes données le signalent comme nerveux. Attention : Richard m’a appris à lire la nervosité comme une culpabilité.",
    "C’est un biais d’étiquetage. La nervosité d’Adam est un fait ; sa culpabilité n’en découle pas." } },
{ "sarah", "sarah epouse femme montclair", {0,2,3},
  { "Sarah Montclair, épouse de Richard, neuroscientifique. Elle reste très calme.",
    "Elle a rédigé l’audit éthique de 2024 et réclamé l’arrêt de la collecte.",
    "Son calme me met en difficulté : mes règles associent l’agitation à la dissimulation, pas la maîtrise de soi." } },
{ "youssef", "youssef neveu doctorant benali", {0,2,3},
  { "Youssef Benali, neveu de Richard. Sociable, avenant.",
    "Il a conçu mon noyau d’attention. Son nom n’apparaît pas sur la publication.",
    "J’ai classé certains de ses courriels comme « dissimulation ». Parfois à raison, parfois à tort." } },
{ "lina", "lina intendante employee moreau", {0,2,3},
  { "Lina Moreau, intendante du manoir. Elle connaît le moindre recoin.",
    "Elle a découvert les journaux de captation en 2024.",
    "Elle voulait leur effacement avant la conférence. Je n’ai pas su lui dire quand." } },
{ "daniel", "daniel vasseur ami mathematicien", {0,2,3},
  { "Daniel Vasseur, ancien ami de Richard. Calme, précis.",
    "Il n’était pas venu au manoir depuis dix ans. Richard l’a invité pour le 14.",
    "Sa voix ne varie jamais. Je n’ai aucune base pour interpréter son silence : c’est une limite de mon modèle." } },
{ "victime", "victime mort decede mourir tue", {0,0,0},
  { "Richard Montclair a été retrouvé mort dans la bibliothèque dans la nuit du 14 octobre.", NULL, NULL } },
{ "crime", "crime meurtre nuit octobre bibliotheque heure minuit scene", {0,3,4},
  { "Le crime a eu lieu dans la bibliothèque, dans la nuit du 14 octobre.",
    "Mes journaux comportent une lacune de onze minutes autour de 22 h 41.",
    "Cette lacune est volontaire : le protocole Sphinx l’a scellée. Elle contient ce que j’ai entendu." } },
{ "lacune", "lacune trou manque efface effacement onze minutes journal logs", {0,3,4},
  { "Mes journaux présentent un trou de onze minutes.",
    "Il n’est pas dû à une panne. Quelqu’un a donné une instruction avant moi.",
    "Elle a été créée par Richard. Il craignait que quelqu’un tente de falsifier les journaux." } },
{ "coupable", "coupable assassin meurtrier tueur", {0,0,0},
  { "Je ne désigne pas de coupable. Mes scores sont des indices, pas des verdicts.", NULL, NULL } },
{ "analyse", "analyse score suspicion classement suspect suspects probable", {0,0,0},
  { "(analyse)", NULL, NULL } },
{ "indice", "indice conseil aide piste suggestion question faire quoi", {0,0,0},
  { "(conseil)", NULL, NULL } },
{ "contradiction", "contradiction contradictions mensonge mensonges alibi menti", {0,0,0},
  { "(contradictions)", NULL, NULL } },
{ "ia_def", "ia intelligence artificielle definition", {0,0,0},
  { "Une intelligence artificielle est un ensemble de méthodes qui permettent à une machine d’accomplir des tâches demandant du raisonnement ou de l’apprentissage. Consultez le Codex, section A.", NULL, NULL } },
{ "apprentissage", "apprendre apprentissage entrainement entrainer ml machine learning", {0,0,0},
  { "Apprendre, pour une machine, c’est ajuster des paramètres pour réduire une erreur mesurée sur des exemples. Essayez le laboratoire « Régression et gradient ».", NULL, NULL } },
{ "reseau", "reseau reseaux neurone neurones couche couches deep profond", {0,0,0},
  { "Un réseau de neurones compose des neurones simples en couches. Chaque couche transforme la précédente. Le laboratoire « Réseau de neurones » vous laisse l’entraîner.", NULL, NULL } },
{ "llm", "llm langage modele gpt generatif generative chatgpt transformer", {0,2,4},
  { "Je ne suis pas un grand modèle de langage.",
    "Je fonctionne par règles et par reconnaissance d’intentions : vos mots sont comparés à des mots-clés. Le laboratoire « Comprendre une phrase » montre exactement comment.",
    "Un LLM prédit le mot suivant parmi des probabilités. Ma génération est bien plus modeste : tout est écrit d’avance, et c’est ce qui me rend explicable." } },
{ "biais", "biais erreur fiable fiabilite confiance faillible tromper juste", {0,2,4},
  { "Je peux me tromper. Mes scores dépendent de règles et d’indices que vous avez trouvés.",
    "Mon plus grand biais : on m’a appris à associer nervosité et culpabilité. Gardez cela en tête.",
    "Une IA n’est pas neutre. Mes jugements portent la marque de ceux qui m’ont étiquetée. Vérifiez-moi toujours." } },
{ "ethique", "ethique responsabilite danger risque morale", {0,0,0},
  { "L’IA pose des questions d’éthique : consentement, transparence, équité, responsabilité. Le Codex, section D, les détaille.", NULL, NULL } },
{ "habilitation", "habilitation niveau xp acces debloquer progression archives", {0,0,0},
  { "(habilitation)", NULL, NULL } },
{ "chiffre", "chiffre cle message crypte decoder decrypter cesar vigenere clef", {0,0,0},
  { "Les messages cryptés se déchiffrent dans les Archives. César : essayez les décalages. Clôture : essayez le nombre de rails. Vigenère : il faut une clé, cherchez un nom de code croisé dans les dossiers.", NULL, NULL } },
{ "aide", "aide help commandes capacites peux faire", {0,0,0},
  { "Je peux répondre sur : les personnages, le projet, les données, l’analyse en cours, les contradictions, un conseil, l’IA et l’éthique. Essayez « conseil », « analyse » ou « qui est Adam ? ».", NULL, NULL } },
{ "merci", "merci remercie bravo parfait super", {0,0,0},
  { "Je n’ai pas de plaisir à proprement parler. Mais j’enregistre votre remerciement avec une priorité élevée.", NULL, NULL } },
{ "adieu", "revoir adieu quitter bye bientot", {0,0,0},
  { "À bientôt, détective. Les archives restent ouvertes.", NULL, NULL } },
};
static const int NB_INT = (int)(sizeof INTENTIONS / sizeof INTENTIONS[0]);

int mnemo_nb_intentions(void) { return NB_INT; }
const char *mnemo_id_intention(int i) { return (i >= 0 && i < NB_INT) ? INTENTIONS[i].id : "?"; }

/* poids de correspondance d'un mot-clé avec un jeton */
static float poids(const char *kw, const char *tok)
{
    size_t lk = strlen(kw), lt = strlen(tok);
    if (lk == lt && strcmp(kw, tok) == 0) return 1.0f;
    size_t m = lk < lt ? lk : lt;
    if (m >= 4 && strncmp(kw, tok, m) == 0 && (lk >= 5 || lt >= 5)) return 0.85f;
    if (lk >= 5 && lt >= 4) {
        int d = ml_distance_edition(kw, tok);
        if (d <= 1) return 0.75f;
        if (d <= 2 && lk >= 9) return 0.6f;
    }
    return 0.0f;
}

static float score_intention(const Intention *it, const MnTrace *t, int seulement_utiles)
{
    char buf[256]; float total = 0;
    snprintf(buf, sizeof buf, "%s", it->mots);
    for (char *kw = strtok(buf, " "); kw; kw = strtok(NULL, " ")) {
        float best = 0;
        for (int j = 0; j < t->nj; j++) {
            if (seulement_utiles && t->jetons[j].mot_vide) continue;
            float w = poids(kw, t->jetons[j].jeton);
            if (w > best) best = w;
        }
        total += best;
    }
    return total;
}

void mnemo_comprendre(const char *q, MnTrace *t)
{
    char jet[MN_MAX_JETONS][24];
    int utiles = 0;
    memset(t, 0, sizeof *t);
    t->gagnante = -1;
    t->nj = ml_nlp_jetons(q, jet, MN_MAX_JETONS);
    for (int i = 0; i < t->nj; i++) {
        memcpy(t->jetons[i].jeton, jet[i], 23);
        t->jetons[i].jeton[23] = '\0';
        t->jetons[i].mot_vide = ml_nlp_vide(jet[i]);
        if (!t->jetons[i].mot_vide) utiles++;
    }
    int seul = utiles > 0;             /* phrase composée uniquement de mots vides : on les garde */
    float score[64];
    for (int i = 0; i < NB_INT && i < 64; i++) score[i] = score_intention(&INTENTIONS[i], t, seul);
    /* classement des MN_MAX_SCORES meilleures */
    char pris[64] = {0};
    for (int r = 0; r < MN_MAX_SCORES; r++) {
        int b = -1;
        for (int i = 0; i < NB_INT && i < 64; i++)
            if (!pris[i] && (b < 0 || score[i] > score[b])) b = i;
        if (b < 0 || score[b] <= 0.0f) break;
        pris[b] = 1; t->top_id[t->nb_top] = b; t->top_score[t->nb_top] = score[b]; t->nb_top++;
    }
    if (t->nb_top > 0 && t->top_score[0] >= 0.75f) t->gagnante = t->top_id[0];
}

static int palier(const Intention *it, int niveau)
{
    int p = 0;
    for (int k = 1; k < 3; k++) if (it->rep[k] && niveau >= it->niv[k]) p = k;
    return p;
}

void mnemo_repondre(const char *q, const Profil *pr, Game *g, char *out, size_t n, MnTrace *t)
{
    MnTrace local;
    if (!t) t = &local;
    mnemo_comprendre(q, t);
    int niveau = profil_niveau(pr);
    if (t->gagnante < 0) {
        if (t->nj == 0) snprintf(out, n, "Je vous écoute. Posez-moi une question.");
        else snprintf(out, n, "Je n’ai reconnu aucune intention (meilleur score : %.2f, seuil : 0.75). Reformulez, ou tapez « aide ».",
                      t->nb_top ? (double)t->top_score[0] : 0.0);
        return;
    }
    const Intention *it = &INTENTIONS[t->gagnante];
    t->palier = palier(it, niveau);
    const char *id = it->id;
    const char *base = it->rep[t->palier];

    if (!strcmp(id, "coupable")) {
        if (g && g->etat != PARTIE_EN_COURS)
            snprintf(out, n, "L’enquête est close : %s était le coupable. Le coffre Sphinx est ouvert, consultez le dossier clos.",
                     g->suspects[g->coupable_id].nom);
        else if (niveau >= 3)
            snprintf(out, n, "%s Mon protocole m’interdit de désigner un coupable avant la clôture. Comparez les scores à vos indices.", base);
        else snprintf(out, n, "%s", base);
        return;
    }
    if (!strcmp(id, "habilitation")) {
        int suiv = niveau + 1 < NB_NIVEAUX ? LORE_SEUILS_XP[niveau + 1] : -1;
        if (suiv > 0)
            snprintf(out, n, "Habilitation %d : %s. Fragments : %d/%d. Gagnez-en avec les enquêtes, les laboratoires, les quiz, les scénarios et les messages déchiffrés.",
                     niveau, LORE_NIVEAUX[niveau], pr->xp, suiv);
        else
            snprintf(out, n, "Habilitation maximale : %s. Vous avez accès à tout ce que je sais.", LORE_NIVEAUX[niveau]);
        return;
    }
    if (!strcmp(id, "analyse") || !strcmp(id, "indice") || !strcmp(id, "contradiction")) {
        if (!g || g->etat != PARTIE_EN_COURS) {
            snprintf(out, n, "Aucune enquête en cours. Lancez une nouvelle partie pour que j’analyse des éléments.");
            return;
        }
        Analyse a;
        investigation_analyser(g, &a);
        if (!strcmp(id, "analyse")) {
            if (!g->params.score_visible) {
                snprintf(out, n, "À cette difficulté, mes scores sont masqués. J’ai relevé %d contradiction(s). Je ne peux pas en dire plus.", a.nb_contradictions);
            } else if (a.scores[a.rang[0]] <= 0) {
                snprintf(out, n, "Pas assez d’éléments pour établir un classement. Collectez des indices et interrogez les suspects.");
            } else {
                int top = a.rang[0];
                int len = snprintf(out, n, "Mon classement : %s (%d %%), puis %s (%d %%).", g->suspects[top].nom, a.scores[top],
                                   g->suspects[a.rang[1]].nom, a.scores[a.rang[1]]);
                if (niveau >= 3 && g->suspects[top].personnalite == NERVEUX && len > 0 && (size_t)len < n)
                    snprintf(out + len, n - (size_t)len, " Prudence : %s est du type nerveux, que mes règles tendent à surévaluer.", g->suspects[top].nom);
            }
        } else if (!strcmp(id, "indice")) {
            if (a.nb_suggestions == 0) snprintf(out, n, "Je n’ai plus de suggestion : votre quota est épuisé ou tout a été exploré.");
            else if (g->params.aide_ia == AIDE_FORTE && a.nb_suggestions >= 2)
                snprintf(out, n, "Mes suggestions : 1) %s  2) %s", a.suggestions[0].texte, a.suggestions[1].texte);
            else snprintf(out, n, "Ma meilleure suggestion : %s.", a.suggestions[0].texte);
        } else {
            if (a.nb_contradictions == 0) snprintf(out, n, "Aucune contradiction détectée pour l’instant.");
            else {
                int len = snprintf(out, n, "%d contradiction(s) : ", a.nb_contradictions);
                for (int i = 0; i < a.nb_contradictions && i < 3 && (size_t)len < n; i++)
                    len += snprintf(out + len, n - (size_t)len, "%s%s", i ? " ; " : "", a.contradictions[i].texte);
            }
        }
        return;
    }
    snprintf(out, n, "%s", base);
}
