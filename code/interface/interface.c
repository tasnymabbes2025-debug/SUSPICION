/* interface.c - boucle principale, navigation, transitions et écrans « cadre » :
   menu, instructions, difficulté, résultat, pause. */

#include <math.h>
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "interface.h"
#include "raylib.h"
#include "rlgl.h"
#include "ui.h"

Ui ui;
void interface_qa(const char *dir, RenderTexture2D c);

#define FICHIER_PROFIL (ui_chemin_profil())
#define FICHIER_PARTIE (ui_chemin_partie())

static char g_chemin_profil[1024];
static char g_chemin_partie[1024];
static int  g_chemins_init = 0;

static void joindre_chemin(char *out, size_t n, const char *dir, const char *nom)
{
    size_t len = dir ? strlen(dir) : 0;
    if (!dir || len == 0 || (len == 1 && dir[0] == '.')) {
        snprintf(out, n, "%s", nom);
        return;
    }
    char sep = (dir[len - 1] == '/' || dir[len - 1] == '\\') ? '\0' :
#ifdef _WIN32
               '\\';
#else
               '/';
#endif
    if (sep) snprintf(out, n, "%s%c%s", dir, sep, nom);
    else     snprintf(out, n, "%s%s", dir, nom);
}

static void migrer_fichier_si_absent(const char *dest, const char *nom, const char *app_dir, int est_partie)
{
    FILE *f = fopen(dest, "rb");
    if (f) { fclose(f); return; }

    char src[1024];
    const char *bases[2] = { app_dir, "." };
    for (int i = 0; i < 2; i++) {
        if (!bases[i] || !bases[i][0]) continue;
        joindre_chemin(src, sizeof src, bases[i], nom);
        if (strcmp(src, dest) == 0) continue;
        if (!est_partie) {
            Profil tmp;
            if (profil_charger(&tmp, src)) {
                profil_sauver(&tmp, dest);
                return;
            }
        } else {
            Game tmp;
            if (partie_charger(&tmp, src)) {
                partie_sauver(&tmp, dest);
                return;
            }
        }
    }
}

static void init_chemins_sauvegarde(void)
{
    if (g_chemins_init) return;
    g_chemins_init = 1;

    const char *app_dir = GetApplicationDirectory();
    char dir[960];
    profil_preparer_dossier_utilisateur(dir, sizeof dir, app_dir);
    joindre_chemin(g_chemin_profil, sizeof g_chemin_profil, dir, "suspicion_profil.txt");
    joindre_chemin(g_chemin_partie, sizeof g_chemin_partie, dir, "suspicion_partie.sav");

    if (!getenv("SUSPICION_SHOTS")) {
        char marker[1024];
        joindre_chemin(marker, sizeof marker, dir, ".migrated");
        FILE *mf = fopen(marker, "rb");
        if (!mf) {
            migrer_fichier_si_absent(g_chemin_profil, "suspicion_profil.txt", app_dir, 0);
            migrer_fichier_si_absent(g_chemin_partie, "suspicion_partie.sav", app_dir, 1);
            mf = fopen(marker, "wb");
            if (mf) fclose(mf);
        } else {
            fclose(mf);
        }
    }
}

const char *ui_chemin_profil(void)
{
    init_chemins_sauvegarde();
    return g_chemin_profil;
}

const char *ui_chemin_partie(void)
{
    init_chemins_sauvegarde();
    return g_chemin_partie;
}

/* ====================================================================
   NAVIGATION
   ==================================================================== */
static int   g_qa = 0;              /* mode QA : aucune sauvegarde sur disque */
static int   g_cible = -1;          /* écran demandé, appliqué quand le fondu est noir */
static float g_fondu = 0;           /* 0 = visible, 1 = noir */

void aller(int e)
{
    if (e == ui.ecran || g_cible >= 0) return;
    g_cible = e;
}

int ui_partie_en_cours(void) { return ui.partie_active && ui.jeu.etat == PARTIE_EN_COURS; }

void ui_sauver(void) { if (!g_qa) profil_sauver(&ui.profil, FICHIER_PROFIL); }

void ui_xp(int gain, const char *raison)
{
    char b[160];
    if (gain <= 0) return;
    int n = profil_niveau(&ui.profil);
    if (n > ui.niveau_vu) {
        snprintf(b, sizeof b, "Habilitation %d : %s débloquée !", n, LORE_NIVEAUX[n]);
        toast(b, C_NEON); son(SND_NIVEAU);
    } else {
        snprintf(b, sizeof b, "+%d fragments : %s", gain, raison);
        toast(b, C_OR_CLAIR); son(SND_OK);
    }
    ui.niveau_vu = n;
    ui_sauver();
}

void ui_demarrer_partie(void)
{
    init_game(&ui.jeu, (Difficulte)ui.diff, 0);
    ui.partie_active = 1; ui.piece_ouverte = -1; ui.indice_sel = -1; ui.suspect_sel = -1;
    interro_reset();
    ui.reponse[0] = '\0'; ui.fin_enregistree = 0; ui.an_stamp = -1; ui.depuis_partie = 1;
    if (!g_qa) partie_sauver(&ui.jeu, FICHIER_PARTIE);
}

void bouton_retour(int cible)
{
    if (bouton((Rectangle){24, 652, 160, 48}, "Retour", 1)) aller(cible);
}

Color couleur_suspicion(int s) { return s >= 60 ? C_ROUGE : (s >= 30 ? C_ORANGE : C_VERT); }
const char *nom_personnalite(int p)
{
    static const char *n[] = {"Nerveux", "Calme", "Menteur", "Honnête", "Intelligent"};
    return (p >= 0 && p < 5) ? n[p] : "?";
}

void badge_habilitation(float x, float y)
{
    int n = profil_niveau(&ui.profil);
    Rectangle r = { x, y, 196, 50 };
    panneau_hud(r, C_NEON, NULL);
    char b[64]; snprintf(b, sizeof b, "HAB. %d", n);
    txt(F_UI, 18, b, x + 12, y + 7, C_NEON);
    { int tl = 16; while (txt_w(F_UI_M, tl, LORE_NIVEAUX[n]) > 108 && tl > 10) tl--;
      txt(F_UI_M, tl, LORE_NIVEAUX[n], x + 80, y + 7, C_TEXTE); }
    float v = 1.0f;
    if (n + 1 < NB_NIVEAUX) {
        int a = LORE_SEUILS_XP[n], c = LORE_SEUILS_XP[n + 1];
        v = (float)(ui.profil.xp - a) / (float)(c - a);
    }
    barre((Rectangle){x + 12, y + 32, 172, 8}, v, C_NEON);
}

/* ====================================================================
   BARRE DE NAVIGATION DU JEU
   ==================================================================== */
void barre_navigation(void)
{
    DrawRectangle(0, 644, LARGEUR, 76, (Color){4, 4, 10, 235});
    DrawLine(0, 644, LARGEUR, 644, Fade(C_OR, 0.5f));
    static const struct { const char *l; int e; } B[] = {
        {"Carte", E_CARTE}, {"Indices", E_INDICES}, {"Suspects", E_SUSPECTS},
        {"Analyse", E_ANALYSE}, {"Stratégie", E_STRATEGIE}, {"Mnémosyne", E_MNEMO}, {"Accuser", E_ACCUSATION}
    };
    float x = 16;
    for (int i = 0; i < 7; i++) {
        Rectangle r = { x, 654, 126, 46 };
        int actif = ui.ecran == B[i].e || (ui.ecran == E_INTERRO && B[i].e == E_SUSPECTS);
        int style = (B[i].e == E_ANALYSE || B[i].e == E_STRATEGIE || B[i].e == E_MNEMO) ? STYLE_NEON : (B[i].e == E_ACCUSATION ? STYLE_DANGER : STYLE_OR);
        if (bouton_s(r, B[i].l, !actif, style)) aller(B[i].e);
        x += 132;
    }
    char b[96];
    int mm = ui.jeu.seconds_remaining / 60, ss = ui.jeu.seconds_remaining % 60;
    snprintf(b, sizeof b, "%02d:%02d  ·  D:%d  M:%d", mm, ss, ui.jeu.player_score, ui.jeu.mnemosyne_score);
    txt_d(F_MONO, 19, b, 1260, 652, ui.jeu.seconds_remaining <= 60 ? C_ROUGE : C_OR_CLAIR);
    snprintf(b, sizeof b, "Q:%d/%d · Acc:%d · Défis:%d/3", ui.jeu.questions_restantes, ui.jeu.params.max_questions, ui.jeu.accusations_restantes, ui.jeu.defis_strat_declenches);
    txt_d(F_UI_M, 17, b, 1260, 678, C_TEXTE_DOUX);
}

/* ====================================================================
   MENU
   ==================================================================== */
static void titre_logo(float cx, float y)
{
    lueur(cx, y + 50, 280, C_OR, 0.16f + 0.04f * sinf(temps() * 1.3f));
    txt_c(F_LOGO, 72, "SUSPICION", cx + 3, y + 5, (Color){0, 0, 0, 220});
    txt_c(F_LOGO, 72, "SUSPICION", cx, y, C_OR_CLAIR);
    separateur(cx - 190, y + 90, 380, C_OR);
}

void ecran_menu(void)
{
    fond_ecran(FOND_MANOIR);
    /* manoir à gauche, colonne du menu à droite (comme la version React) */
    art_manoir(70, 250, 1.35f, temps());
    lueur(300, 700, 420, C_VIOLET_VIF, 0.06f);

    txt_c(F_TITRE, 14, "MANOIR MONTCLAIR  ·  1965 — 2025", 930, 36, C_OR);
    titre_logo(930, 62);
    txt_c(F_LECTURE, 24, "Un meurtre… cinq suspects… une IA adversaire.", 930, 170, C_TEXTE);
    txt_c(F_HUD, 14, "DÉTECTIVE  VS  MNÉMOSYNE", 930, 208, C_NEON2);

    int peut_continuer = ui_partie_en_cours() || FileExists(FICHIER_PARTIE);
    float bx = 750, bw = 360, bh = 56, gap = 14;
    float y0 = peut_continuer ? 250.0f : 285.0f;
    float y = y0;

    if (bouton_s((Rectangle){bx, y, bw, bh}, "Nouvelle Enquête", 1, STYLE_OR)) {
        ui.diff = MEDIUM;
        aller(E_DIFFICULTE);
    }
    y += bh + gap;

    if (peut_continuer) {
        if (bouton_s((Rectangle){bx, y, bw, bh}, "Continuer", 1, STYLE_OR)) {
            if (!ui_partie_en_cours()) {
                if (partie_charger(&ui.jeu, FICHIER_PARTIE)) {
                    ui.partie_active = 1;
                    ui.an_stamp = -1;
                    ui.piece_ouverte = -1;
                } else {
                    toast("Aucune partie sauvegardée.", C_ROUGE);
                }
            }
            if (ui_partie_en_cours()) aller(E_CARTE);
        }
        y += bh + gap;
    }

    if (bouton_s((Rectangle){bx, y, bw, bh}, "Histoire", 1, STYLE_OR)) {
        ui.page = 0; ui.page_t = 0; ui.depuis_menu = 1;
        aller(E_HISTOIRE);
    }
    y += bh + gap;

    if (bouton_s((Rectangle){bx, y, bw, bh}, "Explorer", 1, STYLE_NEON)) {
        aller(E_EXPLORER);
    }
    y += bh + gap;

    if (bouton_s((Rectangle){bx, y, bw, 48}, "Quitter", 1, STYLE_DANGER)) ui.quitter = 1;
    int son = ui.profil.son;
    if (interrupteur((Rectangle){850, 668, 160, 26}, "Son", &son)) { ui.profil.son = son; son_actif(son); ui_sauver(); }
    badge_habilitation(24, 660);
    txt_d(F_UI_M, 15, "F11 : plein écran", 1256, 704, C_GRIS);
}

/* ====================================================================
   INSTRUCTIONS
   ==================================================================== */
void ecran_instructions(void)
{
    static int tab = 0;
    fond_ecran(FOND_SOMBRE);
    titre_ecran("Instructions");
    const char *onglet[] = {"Mener l’enquête", "Comprendre l’IA", "Progression", "Raccourcis"};
    tab = onglets((Rectangle){120, 94, 1040, 44}, onglet, 4, tab, STYLE_OR);
    Rectangle p = { 120, 150, 1040, 480 };
    cadre_or(p, (Color){14, 12, 24, 245}, C_OR, 0.2f);
    const char *t[4] = {
        "BUT : un meurtre, cinq suspects, un seul coupable (tiré au sort). Pour gagner, vous devez accuser le vrai coupable AVANT la fin des 600 secondes ET avec un score STRICTEMENT supérieur à celui de MNÉMOSYNE.\n\n"
        "1. Carte du manoir : visitez les pièces et collectez des indices (+10 pts par indice). Tous les 2 nouveaux indices, MNÉMOSYNE déclenche un défi stratégique (3 maximum par partie).\n"
        "2. Suspects : posez des questions ou présentez un indice (+5 pts une fois par indice). La pression fait craquer les menteurs.\n"
        "3. Contradictions : chaque nouvelle contradiction détectée par le système expert rapporte +10 pts.\n"
        "4. Accusation : égalité au score, score inférieur, mauvaise accusation ou chrono à 0 = défaite.",
        "MNÉMOSYNE est un agent intelligent fondé sur un modèle et une utilité (aucun apprentissage automatique).\n\n"
        "• Analyse IA (Système expert) : base de faits, 8 règles SI/ALORS, chaînage avant et chaînage arrière pour expliquer chaque soupçon.\n"
        "• IA Stratégique (Minimax & Alpha-Bêta) : MNÉMOSYNE n’accède qu’à l’état public (jamais au coupable secret) et choisit le meilleur défi à profondeur 6.\n"
        "• Arbre de décision : inspectez le vrai flux logique qui décide si un suspect dit la vérité, ment ou avoue.\n"
        "• Terminal MNÉMOSYNE : dialogue déterministe par jetons, mots vides et distance d’édition.",
        "Vous gagnez des FRAGMENTS (points d’habilitation) en : remportant des enquêtes compétitives, déjouant les pièges et énigmes de MNÉMOSYNE, consultant le chaînage expert, réussissant des quiz/scénarios et déchiffrant des messages.\n\n"
        "Six niveaux d’habilitation (du Visiteur au Confident de Mnémosyne) débloquent les archives classifiées, les dossiers des personnages et les réponses les plus profondes de l’IA.\n\n"
        "Votre progression est sauvegardée automatiquement, ainsi que la partie en cours.",
        "Échap : pause / retour          F11 : plein écran          M : couper ou remettre le son\n"
        "Clic : sélectionner               Molette : faire défiler les textes longs\n"
        "Entrée : envoyer un message à Mnémosyne           Espace : page suivante du dossier\n\n"
        "La fenêtre est redimensionnable : l’interface conserve ses proportions."
    };
    BeginScissorMode((int)p.x + 10, (int)p.y + 10, (int)p.width - 20, (int)p.height - 20);
    para(F_UI_M, 23, t[tab], p.x + 34, p.y + 30, p.width - 68, C_TEXTE, 1.32f, -1);
    EndScissorMode();
    bouton_retour(E_MENU);
}

/* ====================================================================
   DIFFICULTÉ
   ==================================================================== */
static void une_etoile(float x, float y, float R, Color c)
{
    Vector2 p[10];
    for (int i = 0; i < 10; i++) {
        float a = (-90.0f + (float)i * 36.0f) * 3.14159f / 180.0f, r = (i % 2) ? R * 0.42f : R;
        p[i] = (Vector2){ x + cosf(a) * r, y + sinf(a) * r };
    }
    for (int i = 0; i < 10; i++) tri((Vector2){x, y}, p[i], p[(i + 1) % 10], c);
}

static void etoiles(float cx, float y, int n, Color c)
{
    for (int i = 0; i < n; i++) {
        float x = cx + ((float)i - (float)(n - 1) / 2.0f) * 46;
        lueur(x, y, 30, c, 0.35f);
        une_etoile(x, y, 19, c);
    }
}

void ecran_difficulte(void)
{
    fond_ecran(FOND_MANOIR);
    titre_ecran("Choisissez la difficulté");
    ParamsDifficulte p;
    const char *noms[3] = {"Facile", "Moyenne", "Difficile"};
    const char *aide[3] = {"Forte", "Moyenne", "Faible"};
    const char *desc[3] = {"Les indices apparaissent seuls. L’IA vous guide.",
                           "Fouillez vous-même. L’IA suggère, sans insister.",
                           "Scores masqués, indices en chaîne, une seule chance."};
    for (int i = 0; i < 3; i++) {
        params_difficulte((Difficulte)i, &p);
        Rectangle r = { 95 + (float)i * 380, 104, 330, 430 };
        float h = hov_anim(r, 1);
        int sel = ui.diff == i;
        cadre_or(r, sel ? (Color){40, 28, 14, 255} : (Color){18, 14, 26, 255}, sel ? C_OR_CLAIR : C_OR_SOMBRE, sel ? 1.0f : h);
        etoiles(r.x + r.width / 2, r.y + 52, i + 1, sel ? C_OR_CLAIR : C_OR);
        txt_c(F_TITRE, 38, noms[i], r.x + r.width / 2, r.y + 90, sel ? C_OR_CLAIR : C_TEXTE);
        separateur(r.x + 40, r.y + 146, r.width - 80, C_OR);
        char b[64];
        snprintf(b, sizeof b, "%d questions", p.max_questions);   txt(F_UI, 24, b, r.x + 58, r.y + 172, C_TEXTE);
        snprintf(b, sizeof b, "%d accusation%s", p.max_accusations, p.max_accusations > 1 ? "s" : ""); txt(F_UI, 24, b, r.x + 58, r.y + 210, C_TEXTE);
        snprintf(b, sizeof b, "Aide IA : %s", aide[i]);           txt(F_UI, 24, b, r.x + 58, r.y + 248, C_TEXTE);
        for (int k = 0; k < 3; k++) {   /* coches */
            float cy = r.y + 186 + (float)k * 38;
            DrawLineEx((Vector2){r.x + 30, cy}, (Vector2){r.x + 36, cy + 7}, 3, C_VERT);
            DrawLineEx((Vector2){r.x + 36, cy + 7}, (Vector2){r.x + 46, cy - 6}, 3, C_VERT);
        }
        para(F_UI_M, 19, desc[i], r.x + 30, r.y + 296, r.width - 60, C_TEXTE_DOUX, 1.25f, -1);
        snprintf(b, sizeof b, "1re victoire : +%d fragments", 50 + 20 * i);
        txt_c(F_UI_M, 17, b, r.x + r.width / 2, r.y + 356, C_NEON);
        /* chapeau */
        float hx = r.x + r.width / 2, hy = r.y + 394;
        DrawEllipse((int)hx, (int)hy + 4, 44, 9, sel ? C_OR : (Color){70, 60, 70, 255});
        DrawRectangle((int)hx - 24, (int)hy - 18, 48, 22, sel ? C_OR : (Color){70, 60, 70, 255});
        if (survol(r) && clic()) { ui.diff = i; son(SND_CLIC); }
    }
    bouton_retour(E_MENU);
    if (bouton_s((Rectangle){1096, 652, 160, 48}, "Confirmer", 1, STYLE_OR)) {
        ui_demarrer_partie();
        ui.page = 0; ui.page_t = 0; ui.depuis_menu = 0;
        aller(E_HISTOIRE);
    }
}

/* ====================================================================
   RÉSULTAT
   ==================================================================== */
static void feuille(float x, float y, float ang, float L, Color c)
{
    float ca = cosf(ang), sa = sinf(ang);
    Vector2 p0 = {x, y}, p1 = {x + ca * L * 0.5f - sa * L * 0.2f, y + sa * L * 0.5f + ca * L * 0.2f};
    Vector2 p2 = {x + ca * L, y + sa * L}, p3 = {x + ca * L * 0.5f + sa * L * 0.2f, y + sa * L * 0.5f - ca * L * 0.2f};
    tri(p0, p1, p2, c); tri(p0, p2, p3, c);
}

static void laurier(float cx, float cy, float rx, float ry)
{
    for (int s = -1; s <= 1; s += 2)
        for (int i = 0; i < 11; i++) {
            float phi = (22.0f + (float)i * 13.5f) * 3.14159f / 180.0f;
            float x = cx + (float)s * sinf(phi) * rx, y = cy + cosf(phi) * ry;
            float tang = atan2f(-sinf(phi) * ry, (float)s * cosf(phi) * rx);
            feuille(x, y, tang - (float)s * 0.7f, 30, Fade(C_OR, 0.95f));
            feuille(x, y, tang + (float)s * 0.7f, 24, Fade(C_OR_SOMBRE, 0.95f));
        }
}

void ecran_resultat(void)
{
    const Game *g = &ui.jeu;
    int vic = g->etat == PARTIE_VICTOIRE;
    fond_ecran(vic ? FOND_MANOIR : FOND_SOMBRE);
    titre_ecran("Résultat");
    Color c = vic ? C_OR_CLAIR : C_ROUGE;
    txt_lueur(F_LOGO, 80, vic ? "VICTOIRE !" : "DÉFAITE", LARGEUR / 2.0f, 92, c, vic ? C_OR : C_ROUGE);
    const char *sous_titre = vic ? "Vous avez démasqué le coupable et battu MNÉMOSYNE !"
        : (g->timeout_defeat ? "Temps écoulé : le chronomètre a atteint 00:00."
        : (g->score_defeat ? "Bon coupable accusé, mais votre score ne dépasse pas celui de MNÉMOSYNE."
        : "Le coupable vous a échappé…"));
    txt_c(F_LECTURE, 28, sous_titre, LARGEUR / 2.0f, 186, C_TEXTE);

    Rectangle pr = { 110, 238, 230, 270 };
    laurier(pr.x + pr.width / 2, pr.y + pr.height / 2, 150, 140);
    art_portrait(pr, g->coupable_id, 0.0f, 1);
    cadre_or((Rectangle){360, 238, 380, 270}, (Color){16, 13, 24, 245}, C_OR, 0.3f);
    char b[200];
    snprintf(b, sizeof b, "Coupable : %s", g->suspects[g->coupable_id].nom);
    txt(F_TITRE, 26, b, 384, 256, C_OR_CLAIR);
    snprintf(b, sizeof b, "%s (%s)", g->suspects[g->coupable_id].role, nom_personnalite(g->suspects[g->coupable_id].personnalite));
    txt(F_UI_M, 19, b, 384, 292, C_TEXTE_DOUX);
    snprintf(b, sizeof b, "Score Détective : %d", g->player_score); txt(F_UI, 22, b, 384, 330, C_VERT);
    snprintf(b, sizeof b, "Score MNÉMOSYNE : %d", g->mnemosyne_score); txt(F_UI, 22, b, 384, 360, C_NEON2);
    snprintf(b, sizeof b, "Temps restant : %02d:%02d", g->seconds_remaining / 60, g->seconds_remaining % 60); txt(F_UI, 22, b, 384, 390, C_TEXTE);
    snprintf(b, sizeof b, "Indices : %d/%d  ·  Défis : %d/%d", nb_indices_decouverts(g), NB_INDICES_PARTIE, g->defis_strat_declenches, STRATEGY_MAX_ROUNDS); txt(F_UI_M, 19, b, 384, 422, C_TEXTE_DOUX);
    snprintf(b, sizeof b, "+%d fragments d’habilitation", ui.xp_partie);
    txt(F_UI, 21, b, 384, 456, C_NEON);

    /* verdict sur l'IA : un enseignement sur la confiance */
    Rectangle ia = { 770, 238, 400, 270 };
    panneau_hud(ia, C_NEON, "BILAN DE L'IA");
    int juste = ui.ia_top == g->coupable_id;
    txt(F_UI, 21, "Dernier classement de Mnémosyne :", ia.x + 20, ia.y + 24, C_TEXTE_DOUX);
    snprintf(b, sizeof b, "%s  (%d %%)", g->suspects[ui.ia_top].nom, g->suspects[ui.ia_top].score_suspicion);
    txt(F_TITRE, 24, b, ia.x + 20, ia.y + 56, C_NEON);
    txt(F_TITRE, 22, juste ? "Elle avait raison." : "Elle s’est trompée.", ia.x + 20, ia.y + 100, juste ? C_VERT : C_ORANGE);
    para(F_UI_M, 18, juste ? "Les indices réunis pointaient dans la bonne direction. Mais même alors, un score n’est pas une preuve."
                            : "Ses règles ont surévalué un innocent : un score élevé mesure des indices et des biais, pas la vérité. C’est pourquoi on garde l’esprit critique.",
         ia.x + 20, ia.y + 138, ia.width - 40, C_TEXTE, 1.25f, -1);
    if (bouton_s((Rectangle){ia.x + 20, ia.y + ia.height - 58, ia.width - 40, 44}, "Lire le dossier clos", 1, STYLE_NEON)) { ui.arch_tab = 3; aller(E_ARCHIVES); }

    if (bouton((Rectangle){330, 566, 200, 52}, "Rejouer", 1)) { ui.diff = (int)g->difficulte; aller(E_DIFFICULTE); }
    if (bouton((Rectangle){550, 566, 220, 52}, "Menu Principal", 1)) { ui.partie_active = 0; remove(FICHIER_PARTIE); aller(E_MENU); }
    if (bouton_s((Rectangle){790, 566, 220, 52}, "IA Stratégique", 1, STYLE_NEON)) aller(E_STRATEGIE);
}

/* ====================================================================
   PAUSE
   ==================================================================== */
static void ecran_pause(void)
{
    DrawRectangle(0, 0, LARGEUR, HAUTEUR, (Color){0, 0, 6, 190});
    Rectangle r = { 440, 150, 400, 420 };
    cadre_or(r, (Color){14, 12, 26, 250}, C_OR, 0.8f);
    txt_c(F_TITRE, 36, "Pause", 640, 176, C_OR_CLAIR);
    separateur(480, 230, 320, C_OR);
    if (bouton((Rectangle){480, 252, 320, 50}, "Reprendre", 1)) ui.pause = 0;
    if (bouton((Rectangle){480, 314, 320, 50}, "Sauvegarder la partie", ui_partie_en_cours())) {
        toast(partie_sauver(&ui.jeu, FICHIER_PARTIE) ? "Partie sauvegardée." : "Échec de la sauvegarde.", C_VERT);
    }
    int son = ui.profil.son;
    if (interrupteur((Rectangle){500, 386, 220, 26}, "Son et ambiance", &son)) { ui.profil.son = son; son_actif(son); ui_sauver(); }
    if (bouton((Rectangle){480, 428, 320, 50}, "Menu principal", 1)) {
        if (ui_partie_en_cours()) partie_sauver(&ui.jeu, FICHIER_PARTIE);
        ui.pause = 0; aller(E_MENU);
    }
    if (bouton_s((Rectangle){480, 490, 320, 50}, "Quitter le jeu", 1, STYLE_DANGER)) {
        if (ui_partie_en_cours()) partie_sauver(&ui.jeu, FICHIER_PARTIE);
        ui.quitter = 1;
    }
}

/* ====================================================================
   BOUCLE PRINCIPALE
   ==================================================================== */
static int est_ecran_jeu(int e) { return e >= E_CARTE && e <= E_ACCUSATION; }

static void dispatch(void)
{
    switch (ui.ecran) {
    case E_MENU: ecran_menu(); break;
    case E_INSTRUCTIONS: ecran_instructions(); break;
    case E_HISTOIRE: ecran_histoire(); break;
    case E_DIFFICULTE: ecran_difficulte(); break;
    case E_CARTE: ecran_carte(); break;
    case E_INDICES: ecran_indices(); break;
    case E_SUSPECTS: ecran_suspects(); break;
    case E_INTERRO: ecran_interrogatoire(); break;
    case E_ANALYSE: ecran_analyse(); break;
    case E_ACCUSATION: ecran_accusation(); break;
    case E_RESULTAT: ecran_resultat(); break;
    case E_ARCHIVES: ecran_archives(); break;
    case E_MNEMO: ecran_mnemo(); break;
    case E_CODEX: ecran_codex(); break;
    case E_DEFIS: ecran_defis(); break;
    case E_QUIZ: ecran_quiz(); break;
    case E_SCENARIOS: ecran_scenarios(); break;
    case E_STRATEGIE: ecran_strategie(); break;
    case E_DEFI_STRAT: ecran_defi_strat(); break;
    case E_EXPLORER: ecran_explorer(); break;
    default: ecran_menu(); break;
    }
    if ((est_ecran_jeu(ui.ecran) || ui.ecran == E_INTERRO || ui.ecran == E_MNEMO || ui.ecran == E_STRATEGIE) && ui_partie_en_cours()) barre_navigation();
    if (ui.ecran != E_MENU && ui.ecran != E_RESULTAT) badge_habilitation(1076, 18);
}

static void touche_retour(void)
{
    switch (ui.ecran) {
    case E_MENU: break;
    case E_INTERRO: aller(E_SUSPECTS); break;
    case E_DEFI_STRAT: break; /* un défi stratégique actif doit être résolu */
    case E_QUIZ: case E_SCENARIOS: aller(E_DEFIS); break;
    case E_CARTE: case E_INDICES: case E_SUSPECTS: case E_ANALYSE: case E_ACCUSATION: case E_STRATEGIE:
        ui.pause = 1; break;
    case E_MNEMO: if (ui_partie_en_cours()) ui.pause = 1; else aller(E_MENU); break;
    case E_DIFFICULTE: case E_INSTRUCTIONS: case E_EXPLORER: aller(E_MENU); break;
    case E_HISTOIRE: aller(ui.depuis_menu ? E_MENU : E_CARTE); break;
    default: aller(E_MENU); break;
    }
}


/* ====================================================================
   MODE QA : captures d'écran automatiques (SUSPICION_SHOTS=dossier)
   ==================================================================== */
static void qa_rendre(RenderTexture2D c, int frames)
{
    for (int f = 0; f < frames; f++) {
        theme_frame(1.0f / 30.0f);
        BeginTextureMode(c);
        ClearBackground(C_VIDE);
        theme_bloquer(ui.pause);
        dispatch();
        theme_bloquer(0);
        if (ui.pause) ecran_pause();
        toast_dessin();
        EndTextureMode();
        BeginDrawing(); ClearBackground(BLACK); EndDrawing();
    }
}

static void qa_photo(RenderTexture2D c, const char *dir, const char *nom)
{
    char p[300];
    Image img = LoadImageFromTexture(c.texture);
    ImageFlipVertical(&img);
    ImageFormat(&img, PIXELFORMAT_UNCOMPRESSED_R8G8B8);
    snprintf(p, sizeof p, "%s/%s.png", dir, nom);
    ExportImage(img, p);
    UnloadImage(img);
}

void interface_qa(const char *dir, RenderTexture2D c)
{
    char tmp[480];
    ui.profil.xp = 0;
    ui.ecran = E_MENU; qa_rendre(c, 20); qa_photo(c, dir, "01_menu");
    ui.ecran = E_INSTRUCTIONS; qa_rendre(c, 5); qa_photo(c, dir, "02_instructions");
    ui.ecran = E_HISTOIRE; ui.page = 0; ui.page_t = 0; ui.depuis_menu = 1; qa_rendre(c, 150); qa_photo(c, dir, "03_histoire_p1");
    ui.page = 3; ui.page_t = 0; qa_rendre(c, 200); qa_photo(c, dir, "04_histoire_p4");
    ui.ecran = E_DIFFICULTE; ui.diff = MEDIUM; qa_rendre(c, 5); qa_photo(c, dir, "05_difficulte");
    ui.diff = EASY; ui_demarrer_partie();
    ui.ecran = E_CARTE; qa_rendre(c, 3); visiter_piece(&ui.jeu, BIBLIOTHEQUE); visiter_piece(&ui.jeu, CHAMBRE); visiter_piece(&ui.jeu, SALON);
    ui.piece_ouverte = BIBLIOTHEQUE; qa_rendre(c, 5); qa_photo(c, dir, "06_carte");
    ui.ecran = E_INDICES; ui.indice_sel = 0; qa_rendre(c, 5); qa_photo(c, dir, "07_indices");
    ui.ecran = E_SUSPECTS; ui.suspect_sel = 0; qa_rendre(c, 5); qa_photo(c, dir, "08_suspects");
    ui.ecran = E_INTERRO; ui.suspect_sel = 0;
    interroger(&ui.jeu, 0, Q_LIEU, ui.reponse, sizeof ui.reponse); ui.rep_t = 0; qa_rendre(c, 90); qa_photo(c, dir, "09_interrogatoire");
    interroger(&ui.jeu, 1, Q_LIEU, tmp, sizeof tmp); interroger(&ui.jeu, 2, Q_LIEU, tmp, sizeof tmp); interroger(&ui.jeu, 0, Q_RELATION, tmp, sizeof tmp);
    presenter_preuve(&ui.jeu, 0, 0, tmp, sizeof tmp);
    ui.ecran = E_ANALYSE; ui.an_stamp = -1; ui.suspect_sel = 0; ui.an_tab = 0; qa_rendre(c, 5); qa_photo(c, dir, "10_analyse_contradictions");
    ui.an_tab = 1; qa_rendre(c, 5); qa_photo(c, dir, "11_analyse_raisonnement");
    ui.an_tab = 2; qa_rendre(c, 5); qa_photo(c, dir, "12_analyse_conseils");
    ui.ecran = E_ACCUSATION; ui.suspect_sel = 3; qa_rendre(c, 5); qa_photo(c, dir, "13_accusation");
    accuser(&ui.jeu, ui.jeu.coupable_id); investigation_analyser(&ui.jeu, &ui.an); ui.ia_top = ui.an.rang[0]; ui.xp_partie = 70;
    ui.ecran = E_RESULTAT; qa_rendre(c, 10); qa_photo(c, dir, "14_resultat");
    ui.pause = 0; ui.profil.xp = 0;
    ui.ecran = E_ARCHIVES; ui.arch_tab = 0; ui.arch_doc = 5; qa_rendre(c, 5); qa_photo(c, dir, "15_archives_verrouille");
    ui.profil.xp = 600; ui.arch_doc = 3; qa_rendre(c, 5); qa_photo(c, dir, "16_archives_chiffre");
    ui.arch_doc = 11; qa_rendre(c, 5); qa_photo(c, dir, "17_archives_lecture");
    ui.arch_tab = 1; qa_rendre(c, 5); qa_photo(c, dir, "18_archives_chrono");
    ui.arch_tab = 2; qa_rendre(c, 5); qa_photo(c, dir, "19_archives_personnes");
    ui.profil.fins_vues = 1u << ui.jeu.coupable_id; ui.arch_tab = 3; qa_rendre(c, 5); qa_photo(c, dir, "20_archives_clos");
    ui.profil.xp = 250; ui.partie_active = 0; ui.ecran = E_MNEMO; qa_rendre(c, 3); qa_photo(c, dir, "21_mnemo");
    ui.ecran = E_CODEX; ui.codex_cat = 0; ui.codex_fiche = 7; qa_rendre(c, 5); qa_photo(c, dir, "22_codex");
    ui.ecran = E_DEFIS; qa_rendre(c, 5); qa_photo(c, dir, "23_defis");
    ui.ecran = E_QUIZ; qa_rendre(c, 5); qa_photo(c, dir, "24_quiz");
    ui.ecran = E_SCENARIOS; qa_rendre(c, 5); qa_photo(c, dir, "25_scenarios");
    ui.ecran = E_STRATEGIE; ui.strat_tab = 0; qa_rendre(c, 5); qa_photo(c, dir, "26_strategie_minimax");
    ui.strat_tab = 1; qa_rendre(c, 5); qa_photo(c, dir, "27_strategie_arbre");
    ui.ecran = E_MENU; ui.pause = 1; qa_rendre(c, 5); qa_photo(c, dir, "40_pause");
}

int interface_lancer(void)
{
    SetConfigFlags(FLAG_WINDOW_RESIZABLE | FLAG_VSYNC_HINT);
    InitWindow(LARGEUR, HAUTEUR, "Suspicion – The AI Detective");
    if (!IsWindowReady()) {
        fprintf(stderr, "SUSPICION: impossible d'initialiser la fenetre graphique (OpenGL).\n");
        return 1;
    }
    SetWindowMinSize(640, 360);
    SetTargetFPS(60);
    SetExitKey(KEY_NULL);
    theme_init();
    RenderTexture2D cible = LoadRenderTexture(LARGEUR, HAUTEUR);
    SetTextureFilter(cible.texture, TEXTURE_FILTER_BILINEAR);

    memset(&ui, 0, sizeof ui);
    ui.piece_ouverte = -1; ui.indice_sel = -1; ui.suspect_sel = -1; ui.diff = MEDIUM; ui.an_stamp = -1;
    profil_charger(&ui.profil, FICHIER_PROFIL);
    son_actif(ui.profil.son);
    ui.niveau_vu = profil_niveau(&ui.profil);

    const char *dossier_shots = getenv("SUSPICION_SHOTS");   /* mode QA : captures automatiques */

    if (dossier_shots) { g_qa = 1; interface_qa(dossier_shots, cible); goto fin; }

    while (!WindowShouldClose() && !ui.quitter) {
        theme_frame(GetFrameTime());
        ambiance_maj();
        if (IsKeyPressed(KEY_F11)) ToggleBorderlessWindowed();
        if (IsKeyPressed(KEY_M) && !(ui.ecran == E_MNEMO || ui.ecran == E_DEFI_STRAT)) { ui.profil.son = !ui.profil.son; son_actif(ui.profil.son); ui_sauver(); }
        if (IsKeyPressed(KEY_ESCAPE)) { if (ui.pause) ui.pause = 0; else touche_retour(); }

        /* chronomètre compétitif continu : en pause uniquement si ui.pause */
        if (ui_partie_en_cours() && ui.ecran != E_MENU && ui.ecran != E_RESULTAT) {
            if (game_tick_timer(&ui.jeu, dt_frame(), ui.pause)) {
                investigation_analyser(&ui.jeu, &ui.an);
                ui.ia_top = ui.an.rang[0];
                ui.xp_partie = profil_fin_partie(&ui.profil, (int)ui.jeu.difficulte, 0, ui.jeu.coupable_id);
                remove(FICHIER_PARTIE);
                aller(E_RESULTAT);
            }
        }

        /* transition : fondu au noir, changement d'écran, fondu retour */
        if (g_cible >= 0) {
            g_fondu += dt_frame() * 7.0f;
            if (g_fondu >= 1.0f) {
                g_fondu = 1.0f; ui.ecran = g_cible; g_cible = -1;
                theme_verrou(0.22f);
                if (ui.ecran == E_ANALYSE) ui.an_stamp = -1;
            }
        } else if (g_fondu > 0) g_fondu -= dt_frame() * 5.0f;
        if (g_fondu < 0) g_fondu = 0;

        /* mise à l'échelle : on garde les proportions 16:9, souris recalée */
        float sw = (float)GetScreenWidth(), sh = (float)GetScreenHeight();
        float k = fminf(sw / LARGEUR, sh / HAUTEUR);
        float ox = (sw - LARGEUR * k) / 2, oy = (sh - HAUTEUR * k) / 2;
        SetMouseOffset((int)-ox, (int)-oy);
        SetMouseScale(1.0f / k, 1.0f / k);

        BeginTextureMode(cible);
        ClearBackground(C_VIDE);
        theme_bloquer(ui.pause);
        dispatch();
        theme_bloquer(0);
        if (ui.pause) ecran_pause();
        toast_dessin();
        if (g_fondu > 0) DrawRectangle(0, 0, LARGEUR, HAUTEUR, Fade(C_VIDE, g_fondu));
        EndTextureMode();

        BeginDrawing();
        ClearBackground(BLACK);
        rlSetBlendFactors(RL_ONE, RL_ZERO, RL_FUNC_ADD);       /* copie RVB opaque : l'alpha du tampon est ignoré */
        BeginBlendMode(BLEND_CUSTOM);
        DrawTexturePro(cible.texture, (Rectangle){0, 0, LARGEUR, -HAUTEUR}, (Rectangle){ox, oy, LARGEUR * k, HAUTEUR * k},
                       (Vector2){0, 0}, 0, WHITE);
        EndBlendMode();
        EndDrawing();
    }
fin:
    if (!dossier_shots) {                       /* le mode QA ne doit jamais toucher aux sauvegardes du joueur */
        if (ui_partie_en_cours()) partie_sauver(&ui.jeu, FICHIER_PARTIE);
        ui_sauver();
    }
    UnloadRenderTexture(cible);
    theme_fin();
    CloseWindow();
    return 0;
}
