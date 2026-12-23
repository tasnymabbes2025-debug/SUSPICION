/* scr_explorer.c - hub secondaire Explorer regroupant les contenus hors partie. */

#include "ui.h"

typedef struct {
    const char *titre;
    const char *desc;
    const char *etiquette;
    const char *action;
    Color       accent;
    int         style;
} CarteExplorer;

static void icone_explorer(int idx, float cx, float cy, Color c)
{
    switch (idx) {
    case 0: /* Dossier Montclair */
        DrawRectangleLinesEx((Rectangle){cx - 22, cy - 16, 44, 32}, 2, c);
        DrawLineEx((Vector2){cx - 22, cy - 8}, (Vector2){cx - 4, cy - 8}, 2, c);
        DrawLineEx((Vector2){cx - 12, cy + 2}, (Vector2){cx + 12, cy + 2}, 2, Fade(c, 0.75f));
        DrawLineEx((Vector2){cx - 12, cy + 9}, (Vector2){cx + 8, cy + 9}, 2, Fade(c, 0.6f));
        break;
    case 1: /* Instructions */
        DrawCircleLines((int)cx, (int)cy, 20.0f, c);
        txt_c(F_TITRE, 24, "i", cx, cy - 12, c);
        break;
    case 2: /* Codex de l'IA */
        DrawRectangleLinesEx((Rectangle){cx - 20, cy - 17, 19, 34}, 2, c);
        DrawRectangleLinesEx((Rectangle){cx + 1, cy - 17, 19, 34}, 2, c);
        DrawLineEx((Vector2){cx - 14, cy - 6}, (Vector2){cx - 6, cy - 6}, 2, Fade(c, 0.7f));
        DrawLineEx((Vector2){cx + 6, cy - 6}, (Vector2){cx + 14, cy - 6}, 2, Fade(c, 0.7f));
        DrawLineEx((Vector2){cx - 14, cy + 4}, (Vector2){cx - 6, cy + 4}, 2, Fade(c, 0.7f));
        DrawLineEx((Vector2){cx + 6, cy + 4}, (Vector2){cx + 14, cy + 4}, 2, Fade(c, 0.7f));
        break;
    case 3: /* Défis, Quiz & Scénarios */
        DrawLineEx((Vector2){cx - 20, cy + 14}, (Vector2){cx, cy - 14}, 2.5f, c);
        DrawLineEx((Vector2){cx, cy - 14}, (Vector2){cx + 20, cy + 14}, 2.5f, c);
        DrawCircle((int)cx, (int)cy - 14, 6, C_OR_CLAIR);
        DrawCircle((int)cx - 20, (int)cy + 14, 5, c);
        DrawCircle((int)cx + 20, (int)cy + 14, 5, C_NEON);
        break;
    default: /* Archives & Mnémosyne */
        DrawCircleLines((int)cx, (int)cy, 20.0f, c);
        DrawCircleLines((int)cx, (int)cy, 11.0f, Fade(c, 0.75f));
        DrawCircle((int)cx, (int)cy, 4, c);
        break;
    }
}

static void ouvrir_carte_explorer(int idx)
{
    switch (idx) {
    case 0:
        ui.page = 0;
        ui.page_t = 0;
        ui.depuis_menu = 1;
        aller(E_HISTOIRE);
        break;
    case 1:
        aller(E_INSTRUCTIONS);
        break;
    case 2:
        aller(E_CODEX);
        break;
    case 3:
        aller(E_DEFIS);
        break;
    case 4:
        ui.arch_tab = 0;
        aller(E_ARCHIVES);
        break;
    default:
        break;
    }
}

void ecran_explorer(void)
{
    const CarteExplorer CARTES[5] = {
        {
            "Dossier Montclair",
            "Découvrir l'histoire du meurtre et les personnages.",
            "DOSSIER",
            "Ouvrir le dossier",
            C_OR,
            STYLE_OR
        },
        {
            "Instructions",
            "Apprendre les règles du jeu et comprendre les mécanismes de l'IA.",
            "GUIDE",
            "Lire les règles",
            C_OR,
            STYLE_OR
        },
        {
            "Codex de l'IA",
            "Explorer les concepts et les modules de l'intelligence artificielle.",
            "COURS IA",
            "Ouvrir le codex",
            C_NEON,
            STYLE_NEON
        },
        {
            "Défis, Quiz & Scénarios",
            "Tester ses connaissances et découvrir les scénarios de décision.",
            "ÉVALUATION",
            "Accéder aux défis",
            C_NEON2,
            STYLE_NEON
        },
        {
            "Archives & Mnémosyne",
            "Consulter les archives classifiées et accéder au terminal de MNÉMOSYNE.",
            "ARCHIVES",
            "Ouvrir les archives",
            C_NEON,
            STYLE_NEON
        }
    };

    fond_ecran(FOND_NEURAL);
    titre_ecran("EXPLORER");
    txt_c(F_LECTURE, 22, "Dossiers, règles, savoirs IA et archives classifiées.", LARGEUR / 2.0f, 88, C_TEXTE_DOUX);

    /* Rangée supérieure : 3 cartes (largeur 368, espacement 28, marges 60) */
    /* Rangée inférieure  : 2 cartes centrées (largeur 440, espacement 40, marges 180) */
    const Rectangle rects[5] = {
        {  60, 146, 368, 218 },
        { 456, 146, 368, 218 },
        { 852, 146, 368, 218 },
        { 180, 392, 440, 218 },
        { 660, 392, 440, 218 }
    };

    for (int i = 0; i < 5; i++) {
        Rectangle r = rects[i];
        const CarteExplorer *c = &CARTES[i];
        float h = hov_anim(r, 1);

        panneau_hud(r, c->accent, c->etiquette);
        if (h > 0.01f) {
            lueur(r.x + r.width / 2.0f, r.y + r.height / 2.0f, 200.0f, c->accent, 0.14f * h);
        }

        icone_explorer(i, r.x + 48.0f, r.y + 62.0f, c->accent);
        {
            int taille_titre = 24;
            float max_w = r.width - 108.0f;
            while (txt_w(F_TITRE, taille_titre, c->titre) > max_w && taille_titre > 16) {
                taille_titre -= 2;
            }
            txt(F_TITRE, taille_titre, c->titre, r.x + 88.0f, r.y + 46.0f, C_TEXTE);
        }
        separateur(r.x + 26.0f, r.y + 92.0f, r.width - 52.0f, Fade(c->accent, 0.55f));
        para(F_UI_M, 20, c->desc, r.x + 26.0f, r.y + 104.0f, r.width - 52.0f, C_TEXTE_DOUX, 1.24f, -1);

        Rectangle btn = { r.x + 26.0f, r.y + r.height - 54.0f, r.width - 52.0f, 38.0f };
        int clic_btn = bouton_s(btn, c->action, 1, c->style);
        if (clic_btn || (!survol(btn) && carte_cliquable(r))) {
            ouvrir_carte_explorer(i);
        }
    }

    if (bouton_s((Rectangle){60, 650, 220, 48}, "Retour au menu", 1, STYLE_OR)) {
        aller(E_MENU);
    }
}
