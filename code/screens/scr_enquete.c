/* scr_enquete.c - les écrans de l'enquête : carte, indices, suspects, interrogatoire,
   analyse IA (explicable) et accusation finale. */

#include <math.h>
#include <stdio.h>
#include <string.h>
#include "ui.h"

#define FICHIER_PARTIE "suspicion_partie.sav"

static const char *SAISON[NB_PIECES] = {
    "Là où Richard a été retrouvé. Une paroi mobile dissimule un couloir technique qui mène à l’aile nord.",
    "Odeurs de cuisson froide. Lina y passe ses journées : rien ne lui échappe.",
    "La chambre du couple. Un boîtier discret derrière la tête du lit n’a rien à y faire.",
    "Un jardin détrempé, une fontaine muette. Quelqu’un a laissé des traces de pas près de la porte-fenêtre.",
    "Le salon où le dîner s’est terminé trop tôt. Des verres à moitié pleins, des silences."
};

/* ====================================================================
   OUTILS
   ==================================================================== */
static Color mix_neon(float h)
{
    return (Color){ (unsigned char)(60 + 30 * h), (unsigned char)(120 + 105 * h), (unsigned char)(150 + 105 * h), 255 };
}

static char g_hist[NB_SUSPECTS][NB_QUESTIONS][480];
void interro_reset(void) { memset(g_hist, 0, sizeof g_hist); }

void analyse_maj(void)
{
    int stamp = nb_indices_decouverts(&ui.jeu) * 10007 + ui.jeu.questions_posees * 101 + ui.jeu.accusations_restantes * 3 + (int)ui.jeu.etat;
    for (int s = 0; s < NB_SUSPECTS; s++) for (int i = 0; i < NB_INDICES_PARTIE; i++) stamp += ui.jeu.preuves_presentees[s][i] * 7;
    if (stamp != ui.an_stamp) { investigation_analyser(&ui.jeu, &ui.an); ui.an_stamp = stamp; }
}

static void carte_portrait(Rectangle r, int s, int sel, float stress)
{
    float h = hov_anim(r, 1);
    Rectangle p = { r.x, r.y - 6 * h, r.width, r.height - 58 };
    art_portrait(p, s, stress, sel);
    Rectangle plaque = { r.x, p.y + p.height + 4, r.width, 52 };
    cadre_or(plaque, (Color){16, 13, 22, 255}, sel ? C_OR_CLAIR : C_OR_SOMBRE, sel ? 0.8f : h);
    txt_c(F_TITRE, 22, ui.jeu.suspects[s].nom, plaque.x + plaque.width / 2, plaque.y + 6, sel ? C_OR_CLAIR : C_TEXTE);
    txt_c(F_UI_M, 16, nom_personnalite(ui.jeu.suspects[s].personnalite), plaque.x + plaque.width / 2, plaque.y + 31, C_TEXTE_DOUX);
}

/* ====================================================================
   CARTE
   ==================================================================== */
void ecran_carte(void)
{
    fond_ecran(FOND_MANOIR);
    titre_ecran("Carte du Manoir");
    Rectangle plateau = { 40, 96, 640, 530 };
    parchemin(plateau);
    /* boussole */
    float bx = plateau.x + 58, by = plateau.y + 62;
    DrawCircleLines((int)bx, (int)by, 26, C_ENCRE);
    tri((Vector2){bx, by - 30}, (Vector2){bx - 7, by}, (Vector2){bx + 7, by}, C_ENCRE);
    tri((Vector2){bx, by + 30}, (Vector2){bx + 7, by}, (Vector2){bx - 7, by}, Fade(C_ENCRE, 0.45f));
    txt_c(F_TITRE, 14, "N", bx, by - 50, C_ENCRE);

    static const int ORDRE[6] = { BIBLIOTHEQUE, SALON, CHAMBRE, CUISINE, -1, JARDIN };
    for (int k = 0; k < 6; k++) {
        Rectangle r = { plateau.x + 62 + (float)(k % 3) * 188, plateau.y + 118 + (float)(k / 3) * 190, 172, 168 };
        int p = ORDRE[k];
        if (p < 0) {   /* cour centrale avec fontaine */
            DrawRectangleRec(r, (Color){40, 72, 44, 255});
            DrawRectangleLinesEx(r, 2, C_ENCRE);
            for (int i = 0; i < 6; i++) DrawCircle((int)(r.x + 26 + (float)(i % 3) * 60), (int)(r.y + 22 + (float)(i / 3) * 118), 16, (Color){28, 96, 54, 255});
            DrawCircle((int)(r.x + 86), (int)(r.y + 84), 34, (Color){70, 108, 128, 255});
            DrawCircleLines((int)(r.x + 86), (int)(r.y + 84), 34, C_ENCRE);
            DrawCircle((int)(r.x + 86), (int)(r.y + 84), 8, (Color){160, 196, 214, 255});
            continue;
        }
        float h = hov_anim(r, 1);
        int sel = ui.piece_ouverte == p;
        DrawRectangleRec((Rectangle){r.x + 3, r.y + 5, r.width, r.height}, (Color){0, 0, 0, 80});
        DrawRectangleRec(r, sel ? (Color){232, 206, 150, 255} : (Color){206, 178, 128, 255});
        DrawRectangleGradientV((int)r.x, (int)r.y, (int)r.width, (int)r.height, Fade(WHITE, 0.10f * h), Fade(C_OR, 0.22f * h));
        DrawRectangleLinesEx(r, sel ? 4 : 2, sel ? (Color){140, 70, 20, 255} : C_ENCRE);
        art_icone_piece(p, (Rectangle){r.x + 36, r.y + 40, r.width - 72, 70}, C_ENCRE);
        txt_c(F_TITRE, 22, nom_piece((Piece)p), r.x + r.width / 2, r.y + 12, C_ENCRE);
        int trouves = 0;
        for (int i = 0; i < NB_INDICES_PARTIE; i++) if (ui.jeu.indices[i].decouvert && ui.jeu.indices[i].piece == (Piece)p) trouves++;
        char b[40]; snprintf(b, sizeof b, trouves ? "%d indice%s trouvé%s" : "à explorer", trouves, trouves > 1 ? "s" : "", trouves > 1 ? "s" : "");
        txt_c(F_UI_M, 17, b, r.x + r.width / 2, r.y + r.height - 32, trouves ? (Color){120, 50, 20, 255} : (Color){110, 90, 70, 255});
        if (survol(r) && clic()) {
            int n = visiter_piece(&ui.jeu, (Piece)p);
            ui.piece_ouverte = p; son(SND_CLIC);
            if (ui.jeu.difficulte == EASY) {
                char m[100]; snprintf(m, sizeof m, n > 0 ? "%d indice(s) ajouté(s) à l’inventaire (+%d pts) !" : "Rien de nouveau ici.", n, n * SCORE_CLUE_DISCOVERED);
                toast(m, n > 0 ? C_OR_CLAIR : C_GRIS); if (n > 0) { son(SND_OK); ui_verifier_defi_strat(E_CARTE); }
            }
        }
    }
    /* panneau de détail */
    Rectangle pan = { 710, 96, 530, 530 };
    parchemin(pan);
    if (ui.piece_ouverte < 0) {
        txt(F_TITRE, 30, "Enquêter", pan.x + 36, pan.y + 34, C_ENCRE);
        separateur(pan.x + 36, pan.y + 84, pan.width - 72, C_ENCRE);
        para(F_LECTURE, 27, "Choisissez une pièce pour enquêter et rechercher des indices.\n\nChaque pièce garde ses secrets. Ce que vous y trouverez pourra incriminer un suspect, en innocenter un autre, ou n’être qu’une fausse piste.",
             pan.x + 36, pan.y + 106, pan.width - 72, C_ENCRE, 1.3f, -1);
        return;
    }
    int p = ui.piece_ouverte;
    txt(F_TITRE, 32, nom_piece((Piece)p), pan.x + 36, pan.y + 28, C_ENCRE);
    separateur(pan.x + 36, pan.y + 78, pan.width - 72, C_ENCRE);
    float h = para(F_LECTURE, 21, SAISON[p], pan.x + 36, pan.y + 92, pan.width - 72, (Color){90, 60, 40, 255}, 1.25f, -1);
    float y = pan.y + 100 + h + 10;
    if (ui.jeu.difficulte != EASY) {
        txt(F_UI, 21, "Objets à examiner :", pan.x + 36, y, C_ENCRE); y += 32;
        int n = 0;
        for (int i = 0; i < NB_INDICES_PARTIE; i++) {
            if (!indice_disponible(&ui.jeu, i)) continue;
            if (bouton((Rectangle){pan.x + 36, y, pan.width - 72, 40}, ui.jeu.indices[i].nom, 1)) {
                if (collecter_indice(&ui.jeu, i) == 0) {
                    char m[96]; snprintf(m, sizeof m, "Indice collecté (+%d pts) : %s", SCORE_CLUE_DISCOVERED, ui.jeu.indices[i].nom);
                    toast(m, C_OR_CLAIR); son(SND_OK); ui.indice_sel = i;
                    ui_verifier_defi_strat(E_CARTE);
                }
            }
            y += 46; n++;
        }
        if (n == 0) { txt(F_LECTURE, 21, "(plus rien à examiner ici pour le moment)", pan.x + 36, y, (Color){110, 90, 70, 255}); y += 30; }
    }
    y += 6;
    txt(F_UI, 21, "Déjà trouvés ici :", pan.x + 36, y, C_ENCRE); y += 30;
    int n = 0;
    for (int i = 0; i < NB_INDICES_PARTIE; i++)
        if (ui.jeu.indices[i].decouvert && ui.jeu.indices[i].piece == (Piece)p) {
            art_icone_indice(ui.jeu.indices[i].categorie, (Rectangle){pan.x + 40, y - 2, 30, 30}, C_ENCRE);
            txt(F_LECTURE, 23, ui.jeu.indices[i].nom, pan.x + 82, y, C_ENCRE); y += 34; n++;
        }
    if (n == 0) txt(F_LECTURE, 21, "(rien)", pan.x + 40, y, (Color){110, 90, 70, 255});
}

/* ====================================================================
   INDICES
   ==================================================================== */
void ecran_indices(void)
{
    fond_ecran(FOND_SOMBRE);
    titre_ecran("Inventaire des Indices");
    for (int i = 0; i < NB_INDICES_PARTIE; i++) {
        Evidence *e = &ui.jeu.indices[i];
        Rectangle r = { 60 + (float)(i % 4) * 150, 110 + (float)(i / 4) * 160, 136, 146 };
        float h = hov_anim(r, e->decouvert);
        int sel = ui.indice_sel == i;
        cadre_or(r, (Color){18, 14, 26, 255}, sel ? C_OR_CLAIR : (e->decouvert ? C_OR : (Color){60, 56, 70, 255}), sel ? 1.0f : h);
        if (e->decouvert) {
            art_icone_indice(e->categorie, (Rectangle){r.x + 28, r.y + 20, r.width - 56, 66}, sel ? C_OR_CLAIR : C_OR);
            txt_c(F_UI, 19, e->nom, r.x + r.width / 2, r.y + 104, C_TEXTE);
            if (survol(r) && clic()) { ui.indice_sel = i; son(SND_CLIC); }
        } else {
            txt_c(F_TITRE, 54, "?", r.x + r.width / 2, r.y + 34, (Color){70, 64, 84, 255});
            txt_c(F_UI_M, 16, "non découvert", r.x + r.width / 2, r.y + 108, C_GRIS);
        }
    }
    char b[64]; snprintf(b, sizeof b, "%d / %d indices découverts", nb_indices_decouverts(&ui.jeu), NB_INDICES_PARTIE);
    txt(F_UI, 21, b, 60, 446, C_TEXTE_DOUX);
    Rectangle d = { 690, 104, 550, 500 };
    panneau_hud(d, C_OR, "DÉTAIL");
    if (ui.indice_sel < 0 || !ui.jeu.indices[ui.indice_sel].decouvert) {
        para(F_LECTURE, 25, "Sélectionnez un indice pour l’examiner. Les indices trouvés peuvent être présentés aux suspects lors de l’interrogatoire.", d.x + 28, d.y + 36, d.width - 56, C_TEXTE, 1.3f, -1);
    } else {
        Evidence *e = &ui.jeu.indices[ui.indice_sel];
        art_icone_indice(e->categorie, (Rectangle){d.x + 28, d.y + 30, 64, 64}, C_OR);
        txt(F_TITRE, 32, e->nom, d.x + 112, d.y + 36, C_OR_CLAIR);
        snprintf(b, sizeof b, "Trouvé : %s", nom_piece(e->piece)); txt(F_UI_M, 19, b, d.x + 112, d.y + 78, C_TEXTE_DOUX);
        separateur(d.x + 28, d.y + 114, d.width - 56, C_OR);
        para(F_LECTURE, 26, e->description, d.x + 28, d.y + 134, d.width - 56, C_TEXTE, 1.3f, -1);
        if (bouton((Rectangle){d.x + 28, d.y + d.height - 70, d.width - 56, 48}, "Présenter à un suspect", ui_partie_en_cours())) aller(E_SUSPECTS);
    }
}

/* ====================================================================
   SUSPECTS
   ==================================================================== */
void ecran_suspects(void)
{
    fond_ecran(FOND_SOMBRE);
    titre_ecran("Profils des Suspects");
    for (int s = 0; s < NB_SUSPECTS; s++) {
        Rectangle r = { 56 + (float)s * 232, 96, 212, 300 };
        float stress = (float)ui.jeu.suspects[s].pression / (float)(ui.jeu.params.seuil_pression + 1);
        carte_portrait(r, s, ui.suspect_sel == s, stress > 1 ? 1 : stress);
        if (survol(r) && clic()) { ui.suspect_sel = s; son(SND_CLIC); }
    }
    Rectangle d = { 56, 414, 1168, 214 };
    panneau_hud(d, C_OR, ui.suspect_sel >= 0 ? "DOSSIER" : "");
    if (ui.suspect_sel < 0) {
        txt_c(F_LECTURE, 26, "Sélectionnez un suspect pour consulter son dossier et l’interroger.", d.x + d.width / 2, d.y + 90, C_TEXTE_DOUX);
        return;
    }
    int s = ui.suspect_sel, niv = profil_niveau(&ui.profil);
    const Dossier *D = &LORE_DOSSIERS[s];
    txt(F_TITRE, 24, D->nom, d.x + 24, d.y + 18, C_OR_CLAIR);
    txt(F_UI_M, 18, D->role, d.x + 24, d.y + 48, C_TEXTE_DOUX);
    const char *tiers[3] = { D->publique, D->confidentiel, D->secret };
    const int req[3] = { 0, 2, 4 };
    const char *etq[3] = { "PUBLIC", "CONFIDENTIEL", "SECRET" };
    for (int k = 0; k < 3; k++) {
        float x = d.x + 24 + (float)k * 268;
        txt(F_HUD, 12, etq[k], x, d.y + 78, k == 0 ? C_TEXTE_DOUX : (niv >= req[k] ? C_NEON : C_GRIS));
        if (niv >= req[k]) {
            BeginScissorMode((int)x, (int)d.y + 96, 256, 108);
            para(F_UI_M, 17, tiers[k], x, d.y + 96, 252, C_TEXTE, 1.15f, -1);
            EndScissorMode();
        } else {
            DrawRectangle((int)x, (int)d.y + 98, 252, 74, (Color){12, 12, 24, 255});
            DrawRectangleLines((int)x, (int)d.y + 98, 252, 74, C_GRIS);
            DrawRectangleRounded((Rectangle){x + 106, d.y + 124, 40, 30}, 0.2f, 4, C_GRIS);
            DrawRing((Vector2){x + 126, d.y + 124}, 10, 14, 180, 360, 12, C_GRIS);
            char b[48]; snprintf(b, sizeof b, "Habilitation %d requise", req[k]);
            txt_c(F_UI_M, 15, b, x + 126, d.y + 158, C_GRIS);
        }
    }
    /* actions */
    float ax = d.x + d.width - 218;
    int ok = ui_partie_en_cours();
    if (bouton_s((Rectangle){ax, d.y + 26, 194, 54}, "Interroger", ok, STYLE_OR)) { ui.reponse_pour = -1; ui.reponse[0] = '\0'; aller(E_INTERRO); }
    int posees = 0;
    for (int q = 0; q < NB_QUESTIONS; q++) posees += ui.jeu.historique[s][q];
    char b[64];
    snprintf(b, sizeof b, "Questions posées : %d / %d", posees, NB_QUESTIONS);
    txt_c(F_UI_M, 17, b, ax + 97, d.y + 92, C_TEXTE_DOUX);
    float tension = (float)ui.jeu.suspects[s].pression / (float)(ui.jeu.params.seuil_pression + 1);
    txt_c(F_HUD, 11, "TENSION", ax + 97, d.y + 120, C_TEXTE_DOUX);
    barre((Rectangle){ax, d.y + 138, 194, 10}, tension, couleur_suspicion((int)(tension * 100)));
}

/* ====================================================================
   INTERROGATOIRE
   ==================================================================== */
void ecran_interrogatoire(void)
{
    fond_ecran(FOND_SOMBRE);
    titre_ecran("Interrogatoire");
    int s = ui.suspect_sel;
    if (s < 0 || s >= NB_SUSPECTS) { aller(E_SUSPECTS); return; }
    Game *g = &ui.jeu;
    float stress = (float)g->suspects[s].pression / (float)(g->params.seuil_pression + 1);
    if (stress > 1) stress = 1;
    carte_portrait((Rectangle){40, 96, 300, 420}, s, 1, stress);
    txt_c(F_HUD, 11, "TENSION", 190, 530, C_TEXTE_DOUX);
    barre((Rectangle){60, 548, 260, 10}, stress, couleur_suspicion((int)(stress * 100)));

    /* bulle de dialogue */
    Rectangle bulle = { 372, 100, 868, 224 };
    cadre_or(bulle, (Color){20, 16, 30, 252}, C_OR, 0.35f);
    tri((Vector2){bulle.x, bulle.y + 70}, (Vector2){bulle.x - 22, bulle.y + 90}, (Vector2){bulle.x, bulle.y + 110}, (Color){20, 16, 30, 252});
    if (ui.reponse[0]) {
        ui.rep_t += dt_frame() * 70.0f;
        para(F_LECTURE, 28, ui.reponse, bulle.x + 30, bulle.y + 26, bulle.width - 60, C_TEXTE, 1.3f, (int)ui.rep_t);
        if ((int)ui.rep_t < utf8_len(ui.reponse) && (int)(temps() * 40) % 2 == 0 && 0) son(SND_FRAPPE);
    } else {
        para(F_LECTURE, 26, "Choisissez une question, ou présentez un indice découvert. Chaque question augmente la tension : un menteur finira par craquer.", bulle.x + 30, bulle.y + 40, bulle.width - 60, C_TEXTE_DOUX, 1.3f, -1);
    }
    /* questions */
    txt(F_TITRE, 20, "Questions", 372, 338, C_OR);
    for (int q = 0; q < NB_QUESTIONS; q++) {
        Rectangle r = { 372, 370 + (float)q * 52, 470, 46 };
        int deja = g->historique[s][q];
        if (bouton_s(r, texte_question(g, q), 1, deja ? STYLE_NEON : STYLE_OR)) {
            int code = interroger(g, s, q, ui.reponse, sizeof ui.reponse);
            if (code == 0) { snprintf(g_hist[s][q], 480, "%s", ui.reponse); ui.rep_t = 0; son(SND_FRAPPE); }
            else if (code == -3) { snprintf(ui.reponse, sizeof ui.reponse, "%s", g_hist[s][q][0] ? g_hist[s][q] : "(question déjà posée)"); ui.rep_t = 1000; }
            else if (code == -2) { toast("Plus aucune question disponible : il faut accuser.", C_ROUGE); son(SND_ERREUR); }
        }
        if (deja) { DrawLineEx((Vector2){r.x + 12, r.y + 24}, (Vector2){r.x + 18, r.y + 31}, 3, C_NEON); DrawLineEx((Vector2){r.x + 18, r.y + 31}, (Vector2){r.x + 27, r.y + 16}, 3, C_NEON); }
    }
    /* indices à présenter */
    Rectangle pe = { 868, 366, 372, 270 };
    panneau_hud(pe, C_NEON, "PRÉSENTER UN INDICE");
    int n = 0;
    for (int i = 0; i < NB_INDICES_PARTIE; i++) {
        if (!g->indices[i].decouvert) continue;
        Rectangle r = { pe.x + 16 + (float)(n % 4) * 88, pe.y + 24 + (float)(n / 4) * 112, 80, 100 };
        float h = hov_anim(r, 1);
        int deja = g->preuves_presentees[s][i];
        DrawRectangleRec(r, (Color){10, 12, 28, 255});
        DrawRectangleLinesEx(r, 1, deja ? C_GRIS : mix_neon(h));
        art_icone_indice(g->indices[i].categorie, (Rectangle){r.x + 10, r.y + 8, 60, 52}, deja ? C_GRIS : C_NEON);
        txt_c(F_UI_M, 14, g->indices[i].nom, r.x + 40, r.y + 74, deja ? C_GRIS : C_TEXTE);
        if (survol(r) && clic() && !deja) {
            int code = presenter_preuve(g, s, i, ui.reponse, sizeof ui.reponse);
            if (code == 0) { ui.rep_t = 0; son(SND_FRAPPE); }
            else if (code == -2) { toast("Plus aucune question disponible.", C_ROUGE); son(SND_ERREUR); }
        }
        n++;
    }
    if (n == 0) para(F_UI_M, 18, "Aucun indice découvert pour l’instant. Explorez le manoir.", pe.x + 20, pe.y + 40, pe.width - 40, C_TEXTE_DOUX, 1.2f, -1);
    bouton_retour(E_SUSPECTS);
}

/* ====================================================================
   ANALYSE IA : scores, contradictions, raisonnement explicable, conseils, faits
   ==================================================================== */
static void fait_texte(const Fait *f, char *out, size_t n)
{
    const Game *g = &ui.jeu;
    char orig[24];
    if (f->origine == ORIGINE_DEDUIT) snprintf(orig, sizeof orig, "déduit R%d", f->regle);
    else snprintf(orig, sizeof orig, "observé");
    switch (f->type) {
    case FAIT_INDICE_DECOUVERT: snprintf(out, n, "Indice découvert : %s  [%s]", g->indices[f->arg].nom, orig); break;
    case FAIT_ALIBI_DECLARE:    snprintf(out, n, "Alibi déclaré : %s  [%s]", nom_piece((Piece)f->arg), orig); break;
    case FAIT_DECLARATION: {
        static const char *D[] = {"-", "vérité", "mensonge", "aveu"};
        snprintf(out, n, "Question %d : %s  [%s]", f->arg + 1, D[f->valeur & 3], orig); break; }
    case FAIT_EMPREINTES_LIEU:  snprintf(out, n, "Empreintes sur le lieu du crime  [%s]", orig); break;
    case FAIT_MOBILE:           snprintf(out, n, "Mobile identifié  [%s]", orig); break;
    case FAIT_INDICE_ACCABLANT: snprintf(out, n, "Indice accablant  [%s]", orig); break;
    case FAIT_PRESENCE_LIEU:    snprintf(out, n, "Présence sur les lieux  [%s]", orig); break;
    case FAIT_FAUX_ALIBI:       snprintf(out, n, "Faux alibi (un indice le place ailleurs)  [%s]", orig); break;
    case FAIT_CONTRADICTION_ALIBI:    snprintf(out, n, "Contradiction d’alibi  [%s]", orig); break;
    case FAIT_CONTRADICTION_MENSONGE: snprintf(out, n, "Mensonge contredit par l’indice « %s »  [%s]", g->indices[f->arg].nom, orig); break;
    case FAIT_INNOCENCE:        snprintf(out, n, "Preuve d’innocence  [%s]", orig); break;
    default:                    snprintf(out, n, "Fait  [%s]", orig); break;
    }
}

void ecran_analyse(void)
{
    fond_ecran(FOND_NEURAL);
    titre_ecran("Analyse IA");
    Game *g = &ui.jeu;
    analyse_maj();
    const Analyse *a = &ui.an;
    if (a->nb_contradictions > 0) ui_xp(profil_valider_defi(&ui.profil, DEFI_CONTRADICTION), "contradiction détectée");
    int niv = profil_niveau(&ui.profil);

    /* colonne gauche : scores */
    Rectangle L = { 40, 100, 410, 432 };
    panneau_hud(L, C_NEON, "SCORES DE SUSPICION");
    for (int k = 0; k < NB_SUSPECTS; k++) {
        int s = a->rang[k];
        Rectangle row = { L.x + 12, L.y + 22 + (float)k * 80, L.width - 24, 74 };
        float h = hov_anim(row, 1);
        int sel = ui.suspect_sel == s;
        if (sel || h > 0.01f) DrawRectangleRec(row, Fade(C_NEON, sel ? 0.14f : 0.06f * h));
        art_portrait((Rectangle){row.x + 4, row.y + 4, 52, 66}, s, 0, 0);
        txt(F_UI, 22, g->suspects[s].nom, row.x + 68, row.y + 6, C_TEXTE);
        if (g->params.score_visible) {
            int sc = a->scores[s];
            barre((Rectangle){row.x + 68, row.y + 42, row.width - 150, 14}, (float)sc / 100.0f, couleur_suspicion(sc));
            char b[16]; snprintf(b, sizeof b, "%d %%", sc);
            txt_d(F_UI, 21, b, row.x + row.width - 6, row.y + 38, couleur_suspicion(sc));
        } else {
            DrawRectangle((int)row.x + 68, (int)row.y + 42, (int)row.width - 150, 14, (Color){24, 24, 36, 255});
            txt(F_UI_M, 16, "score masqué (difficulté élevée)", row.x + 70, row.y + 40, C_GRIS);
        }
        if (survol(row) && clic()) { ui.suspect_sel = s; son(SND_CLIC); }
    }
    /* colonne droite : onglets */
    Rectangle R = { 470, 100, 770, 432 };
    panneau_hud(R, C_NEON, NULL);
    const char *onglet[] = {"Contradictions", "Raisonnement", "Conseils", "Base de faits"};
    ui.an_tab = onglets((Rectangle){R.x + 10, R.y + 8, R.width - 20, 38}, onglet, 4, ui.an_tab, STYLE_NEON);
    Rectangle z = { R.x + 22, R.y + 64, R.width - 50, R.height - 78 };
    static float scroll = 0; static int tab_prec = -1, sel_prec = -2;
    if (tab_prec != ui.an_tab || sel_prec != ui.suspect_sel) { scroll = 0; tab_prec = ui.an_tab; sel_prec = ui.suspect_sel; }
    float y = 0;
    BeginScissorMode((int)z.x, (int)z.y, (int)z.width, (int)z.height);
    float oy = z.y - scroll;
    if (ui.an_tab == 0) {
        if (a->nb_contradictions == 0) y += para(F_UI_M, 21, "Aucune contradiction détectée pour l’instant. Interrogez les suspects et présentez-leur des indices : l’IA compare leurs déclarations aux faits.", z.x, oy, z.width, C_TEXTE_DOUX, 1.3f, -1);
        for (int i = 0; i < a->nb_contradictions; i++) {
            const Contradiction *c = &a->contradictions[i];
            int doublon = 0;
            for (int k = 0; k < i; k++) if (strcmp(a->contradictions[k].texte, c->texte) == 0) doublon = 1;
            if (doublon) continue;
            Color col = c->grave ? C_ROUGE : C_ORANGE;
            tri((Vector2){z.x + 14, oy + y + 2}, (Vector2){z.x, oy + y + 28}, (Vector2){z.x + 28, oy + y + 28}, col);
            txt(F_UI, 20, "!", z.x + 10, oy + y + 7, C_VIDE);
            float h = para(F_UI_M, 21, c->texte, z.x + 44, oy + y, z.width - 56, C_TEXTE, 1.25f, -1);
            y += fmaxf(h, 32) + 12;
        }
    } else if (ui.an_tab == 1) {
        ui_xp(profil_valider_defi(&ui.profil, DEFI_EXPERT_CHAINAGE), "chaînage expert consulté");
        txt(F_TITRE, 18, "Moteur d’inférence : 8 règles SI / ALORS", z.x, oy + y, C_NEON); y += 32;
        for (int i = 0; i < NB_REGLES; i++) {
            int cnt = 0;
            for (int f = 0; f < g->base.nb; f++)
                if (g->base.faits[f].regle == i + 1 && (ui.suspect_sel < 0 || g->base.faits[f].suspect == ui.suspect_sel)) cnt++;
            float h = para(F_UI_M, 18, ai_texte_regle(i), z.x + 46, oy + y, z.width - 56, cnt ? C_TEXTE : C_GRIS, 1.2f, -1);
            DrawRectangleRounded((Rectangle){z.x, oy + y, 36, 22}, 0.4f, 4, cnt ? Fade(C_NEON, 0.35f) : (Color){30, 30, 44, 255});
            char b[16]; snprintf(b, sizeof b, "x%d", cnt);
            txt_c(F_UI, 16, b, z.x + 18, oy + y + 4, cnt ? C_NEON : C_GRIS);
            y += fmaxf(h, 26) + 8;
        }
        y += 6; DrawLineEx((Vector2){z.x, oy + y}, (Vector2){z.x + z.width, oy + y}, 1, Fade(C_NEON, 0.4f)); y += 12;
        if (ui.suspect_sel >= 0) {
            char b[128]; snprintf(b, sizeof b, "Chaînage arrière : pour conclure que %s est coupable, il faut vérifier…", g->suspects[ui.suspect_sel].nom);
            y += para(F_UI, 19, b, z.x, oy + y, z.width, C_NEON2, 1.25f, -1) + 4;
            Verification v[8]; int nv = ai_chainage_arriere(g, ui.suspect_sel, v, 8);
            if (nv == 0) y += para(F_UI_M, 18, "Tout ce qui est vérifiable l’a déjà été pour ce suspect.", z.x, oy + y, z.width, C_TEXTE_DOUX, 1.2f, -1);
            for (int i = 0; i < nv; i++) {
                DrawPoly((Vector2){z.x + 6, oy + y + 12}, 4, 5, 45, C_NEON2);
                y += para(F_UI_M, 18, v[i].texte, z.x + 20, oy + y, z.width - 30, C_TEXTE, 1.2f, -1) + 6;
            }
        } else y += para(F_UI_M, 18, "Sélectionnez un suspect à gauche pour voir le chaînage arrière : ce qu’il reste à vérifier pour le confondre ou l’innocenter.", z.x, oy + y, z.width, C_TEXTE_DOUX, 1.2f, -1);
    } else if (ui.an_tab == 2) {
        if (a->nb_suggestions == 0) y += para(F_UI_M, 21, "Plus aucune suggestion : quota de questions épuisé, ou tout a été exploré.", z.x, oy, z.width, C_TEXTE_DOUX, 1.3f, -1);
        int maxs = g->params.aide_ia == AIDE_FORTE ? 5 : (g->params.aide_ia == AIDE_MOYENNE ? 3 : 1);
        for (int i = 0; i < a->nb_suggestions && i < maxs; i++) {
            const Suggestion *sg = &a->suggestions[i];
            float h = para(F_UI_M, 20, sg->texte, z.x + 40, oy + y, z.width - 200, C_TEXTE, 1.22f, -1);
            txt(F_HUD, 20, i == 0 ? "1" : (i == 1 ? "2" : "3"), z.x + 6, oy + y + 2, C_NEON);
            if (!sg->est_preuve || 1) {
                if (bouton_s((Rectangle){z.x + z.width - 130, oy + y - 4, 124, 38}, "Aller", ui_partie_en_cours(), STYLE_NEON)) {
                    ui.suspect_sel = sg->suspect; ui.reponse[0] = '\0'; aller(E_INTERRO);
                }
            }
            y += fmaxf(h, 40) + 14;
        }
        y += para(F_UI_M, 16, "Les suggestions viennent d’une fonction de pertinence qui trie questions et preuves selon les scores et les faits manquants.", z.x, oy + y, z.width, C_GRIS, 1.2f, -1);
    } else {
        char b[320]; int n = 0;
        for (int f = 0; f < g->base.nb; f++) {
            const Fait *ft = &g->base.faits[f];
            if (ui.suspect_sel >= 0 && ft->suspect != ui.suspect_sel) continue;
            fait_texte(ft, b, sizeof b);
            if (ui.suspect_sel < 0) { char c[400]; snprintf(c, sizeof c, "%s : %s", g->suspects[ft->suspect >= 0 ? ft->suspect : 0].nom, b); snprintf(b, sizeof b, "%.300s", c); }
            txt(F_MONO, 16, b, z.x, oy + y, ft->origine == ORIGINE_DEDUIT ? C_NEON2 : C_TEXTE); y += 22; n++;
        }
        if (n == 0) y += para(F_UI_M, 20, "La base de faits est vide : rien n’a encore été observé.", z.x, oy, z.width, C_TEXTE_DOUX, 1.3f, -1);
        y += 14;
        para(F_UI_M, 16, "Violet = fait déduit par une règle. Blanc = fait observé.", z.x, oy + y, z.width, C_GRIS, 1.2f, -1); y += 24;
    }
    EndScissorMode();
    defilement(z, &scroll, y + 4);

    /* conclusion + avertissement de biais */
    Rectangle c = { 40, 548, 1200, 84 };
    cadre_or(c, (Color){22, 16, 10, 255}, C_OR, 0.5f);
    txt(F_TITRE, 18, "Conclusion", c.x + 20, c.y + 8, C_OR);
    para(F_UI, 22, a->conclusion, c.x + 20, c.y + 34, 760, C_OR_CLAIR, 1.2f, -1);
    if (g->params.score_visible && niv >= 2 && g->suspects[a->rang[0]].personnalite == NERVEUX && a->scores[a->rang[0]] > 0) {
        Rectangle w = { c.x + 800, c.y + 10, 384, 64 };
        DrawRectangleRec(w, (Color){50, 20, 12, 255});
        DrawRectangleLinesEx(w, 1, C_ORANGE);
        para(F_UI_M, 16, "Alerte biais : ce suspect est du type nerveux, que les règles de Mnémosyne tendent à surévaluer. Vérifiez par des preuves.", w.x + 10, w.y + 6, w.width - 20, C_ORANGE, 1.15f, -1);
    }
}

/* ====================================================================
   ACCUSATION
   ==================================================================== */
void ecran_accusation(void)
{
    static int confirmer = 0; static float choc = 0;
    fond_ecran(FOND_SOMBRE);
    titre_ecran("Accusation Finale");
    Game *g = &ui.jeu;
    txt_c(F_TITRE, 28, "Qui pensez-vous être le coupable ?", 640, 96, C_OR_CLAIR);
    float dx = choc > 0 ? sinf(temps() * 60) * choc * 8 : 0;
    if (choc > 0) choc -= dt_frame() * 2;
    for (int s = 0; s < NB_SUSPECTS; s++) {
        Rectangle r = { 56 + (float)s * 232 + dx, 140, 212, 330 };
        carte_portrait(r, s, ui.suspect_sel == s, 0);
        if (!confirmer && survol(r) && clic()) { ui.suspect_sel = s; son(SND_CLIC); }
    }
    char b[160];
    snprintf(b, sizeof b, "Accusations restantes : %d", g->accusations_restantes);
    txt_c(F_UI, 22, b, 640, 490, g->accusations_restantes <= 1 ? C_ORANGE : C_TEXTE);
    if (bouton_s((Rectangle){540, 532, 200, 60}, "Accuser", ui.suspect_sel >= 0 && !confirmer, STYLE_DANGER)) confirmer = 1;
    if (confirmer) {
        theme_bloquer(0);
        DrawRectangle(0, 0, LARGEUR, HAUTEUR, (Color){0, 0, 6, 200});
        Rectangle m = { 400, 220, 480, 250 };
        cadre_or(m, (Color){24, 12, 16, 255}, C_ROUGE, 1.0f);
        snprintf(b, sizeof b, "Accuser %s ?", g->suspects[ui.suspect_sel].nom);
        txt_c(F_TITRE, 30, b, 640, 248, C_OR_CLAIR);
        para(F_UI_M, 20, "Cette décision est définitive. Une erreur coûte une accusation, et la dernière met fin à l’enquête.", 430, 304, 420, C_TEXTE, 1.25f, -1);
        if (bouton((Rectangle){430, 398, 200, 50}, "Annuler", 1)) confirmer = 0;
        if (bouton_s((Rectangle){650, 398, 200, 50}, "Je l’accuse", 1, STYLE_DANGER)) {
            confirmer = 0;
            int ok = accuser(g, ui.suspect_sel);
            ui.an_stamp = -1;
            if (g->etat != PARTIE_EN_COURS) {
                investigation_analyser(g, &ui.an);
                ui.ia_top = ui.an.rang[0];
                if (g->etat == PARTIE_VICTOIRE) ui_xp(profil_valider_defi(&ui.profil, DEFI_VICTOIRE_COMPET), "victoire compétitive");
                ui.xp_partie = profil_fin_partie(&ui.profil, (int)g->difficulte, g->etat == PARTIE_VICTOIRE, g->coupable_id);
                ui_xp(ui.xp_partie, g->etat == PARTIE_VICTOIRE ? "enquête résolue" : "enquête terminée");
                remove(FICHIER_PARTIE);
                aller(E_RESULTAT);
            } else if (!ok) {
                toast("Ce n’est pas le coupable. Il vous reste des accusations.", C_ROUGE);
                son(SND_ERREUR); choc = 1.0f; ui.suspect_sel = -1;
                partie_sauver(g, FICHIER_PARTIE);
            }
        }
    }
}
