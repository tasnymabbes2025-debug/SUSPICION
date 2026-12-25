# ============================================================
# Makefile - Suspicion : The AI Detective
# Architecture modulaire C11 (Windows MSYS2 UCRT64 + Linux)
# ============================================================

CC       = gcc
CFLAGS   = -Wall -Wextra -std=c11 -O2
INCDIRS  = -Icore -Iai -Iinvestigation -Iinterface -Isystems
CPPFLAGS = $(INCDIRS)
LDFLAGS  =
LDLIBS   = -lm

LOGIQUE = \
	core/game.c \
	core/evidence.c \
	core/interrogation.c \
	ai/ai.c \
	ai/minimax.c \
	ai/strategy_game.c \
	ai/mnemo.c \
	investigation/investigation.c \
	systems/text_utils.c \
	systems/crypto.c \
	systems/profil.c \
	systems/lore.c \
	systems/codex.c

GUI_UI = \
	interface/interface.c \
	interface/theme.c \
	interface/art.c \
	screens/scr_enquete.c \
	screens/scr_lore.c \
	screens/scr_codex.c \
	screens/scr_strategie.c \
	screens/scr_explorer.c

STRATEGY_TEST_SRC = \
	tests/tests_strategy.c \
	ai/strategy_game.c \
	ai/minimax.c \
	systems/text_utils.c \
	core/game.c \
	core/evidence.c \
	core/interrogation.c \
	ai/ai.c \
	investigation/investigation.c

STRATEGY_TEST_HDR = \
	ai/strategy_game.h \
	ai/minimax.h \
	ai/ai.h \
	systems/text_utils.h \
	core/structures.h \
	core/game.h \
	core/evidence.h \
	core/interrogation.h \
	investigation/investigation.h

BUILD = build

# Configuration Windows / Linux
ifeq ($(OS),Windows_NT)
    EXE    = .exe
    GUI_PLATFORM_SRC = interface/glfw_static_shim.c
    RAYLIB = -Wl,-Bstatic -lraylib -lglfw3 -Wl,-Bdynamic -lopengl32 -lgdi32 -lwinmm -lshell32 -luser32
    CLEAN_CMD = rm -rf $(BUILD) suspicion_console.exe suspicion.exe suspicion_tests.exe strategy_tests.exe debug.exe release.exe
else
    EXE    =
    GUI_PLATFORM_SRC =
    RAYLIB = -lraylib -lGL -lm -lpthread -ldl -lrt -lX11
    CLEAN_CMD = rm -rf $(BUILD) suspicion_console suspicion suspicion_tests strategy_tests debug release
endif

# Fichiers objets (la hiérarchie des modules est reproduite sous build/)
CONSOLE_OBJ = $(addprefix $(BUILD)/console/,$(LOGIQUE:.c=.o))
TEST_OBJ    = $(addprefix $(BUILD)/tests/,$(LOGIQUE:.c=.o))
GUI_OBJ     = $(addprefix $(BUILD)/gui/,$(LOGIQUE:.c=.o) $(GUI_UI:.c=.o) $(GUI_PLATFORM_SRC:.c=.o))
DEBUG_OBJ   = $(addprefix $(BUILD)/debug/,$(LOGIQUE:.c=.o))
RELEASE_OBJ = $(addprefix $(BUILD)/release/,$(LOGIQUE:.c=.o))

TEST_BIN = suspicion_tests$(EXE)

.PHONY: all console run tests check test strategy-tests gui run-gui debug release rebuild clean help

.DEFAULT_GOAL := all

all: console

# ============================================================
# CREATION DES DOSSIERS DE BUILD
# ============================================================

$(BUILD)/console $(BUILD)/tests $(BUILD)/gui $(BUILD)/debug $(BUILD)/release:
	mkdir -p "$@"

# ============================================================
# VERSION CONSOLE
# ============================================================

console: suspicion_console$(EXE)

suspicion_console$(EXE): $(BUILD)/console/main.o $(CONSOLE_OBJ)
	$(CC) $(LDFLAGS) -o $@ $^ $(LDLIBS)

$(BUILD)/console/%.o: %.c | $(BUILD)/console
	@mkdir -p "$(dir $@)"
	$(CC) $(CPPFLAGS) $(CFLAGS) -MMD -MP -c $< -o $@

run: console
	./suspicion_console$(EXE)

# ============================================================
# TESTS
# ============================================================

tests: $(TEST_BIN)
	./$(TEST_BIN)

# Tests du moteur strategique Minimax / Alpha-Beta et de son integration Game
strategy-tests: strategy_tests$(EXE)
	./strategy_tests$(EXE)

strategy_tests$(EXE): $(STRATEGY_TEST_SRC) $(STRATEGY_TEST_HDR)
	$(CC) $(CPPFLAGS) $(CFLAGS) -o $@ $(STRATEGY_TEST_SRC) $(LDLIBS)

check test: tests

$(TEST_BIN): $(BUILD)/tests/tests/tests.o $(TEST_OBJ)
	$(CC) $(LDFLAGS) -o $@ $^ $(LDLIBS)

$(BUILD)/tests/%.o: %.c | $(BUILD)/tests
	@mkdir -p "$(dir $@)"
	$(CC) $(CPPFLAGS) $(CFLAGS) -MMD -MP -c $< -o $@

# ============================================================
# VERSION GRAPHIQUE - RAYLIB
# ============================================================

gui: suspicion$(EXE)

suspicion$(EXE): $(BUILD)/gui/main.o $(GUI_OBJ)
	$(CC) $(LDFLAGS) -o $@ $^ $(RAYLIB) $(LDLIBS)

$(BUILD)/gui/main.o: main.c | $(BUILD)/gui
	@mkdir -p "$(dir $@)"
	$(CC) $(CPPFLAGS) $(CFLAGS) -DUSE_GUI -MMD -MP -c $< -o $@

$(BUILD)/gui/%.o: %.c | $(BUILD)/gui
	@mkdir -p "$(dir $@)"
	$(CC) $(CPPFLAGS) $(CFLAGS) -MMD -MP -c $< -o $@

run-gui: gui
	./suspicion$(EXE)

# ============================================================
# VERSION DEBUG
# ============================================================

debug: $(BUILD)/debug/main.o $(DEBUG_OBJ)
	$(CC) $(LDFLAGS) -g -O0 -o debug$(EXE) $^ $(LDLIBS)

$(BUILD)/debug/%.o: %.c | $(BUILD)/debug
	@mkdir -p "$(dir $@)"
	$(CC) $(CPPFLAGS) -g -O0 -Wall -Wextra -std=c11 -MMD -MP -c $< -o $@

# ============================================================
# VERSION RELEASE
# ============================================================

release: $(BUILD)/release/main.o $(RELEASE_OBJ)
	$(CC) $(LDFLAGS) -O2 -DNDEBUG -o release$(EXE) $^ $(LDLIBS)

$(BUILD)/release/%.o: %.c | $(BUILD)/release
	@mkdir -p "$(dir $@)"
	$(CC) $(CPPFLAGS) -O2 -DNDEBUG -Wall -Wextra -std=c11 -MMD -MP -c $< -o $@

# ============================================================
# NETTOYAGE
# ============================================================

clean:
	$(CLEAN_CMD)

rebuild:
	$(MAKE) clean
	$(MAKE) console

# ============================================================
# AIDE
# ============================================================

help:
	@echo "============================================"
	@echo "       SUSPICION - THE AI DETECTIVE"
	@echo "============================================"
	@echo "make               : compiler la console"
	@echo "make console       : compiler la console"
	@echo "make run           : compiler et lancer la console"
	@echo "make gui           : compiler la version Raylib"
	@echo "make run-gui       : compiler et lancer le GUI"
	@echo "make tests         : lancer la suite principale (tests/tests.c)"
	@echo "make strategy-tests: tester Minimax / Alpha-Beta (tests/tests_strategy.c)"
	@echo "make check         : verifier les tests"
	@echo "make debug         : compiler en mode debug"
	@echo "make release       : compiler en mode release"
	@echo "make rebuild       : nettoyer et recompiler"
	@echo "make clean         : supprimer les fichiers generes"
	@echo "============================================"

# ============================================================
# DEPENDANCES AUTOMATIQUES DES HEADERS
# ============================================================

-include $(CONSOLE_OBJ:.o=.d) $(BUILD)/console/main.d \
         $(TEST_OBJ:.o=.d) $(BUILD)/tests/tests/tests.d \
         $(GUI_OBJ:.o=.d) $(BUILD)/gui/main.d \
         $(DEBUG_OBJ:.o=.d) $(BUILD)/debug/main.d \
         $(RELEASE_OBJ:.o=.d) $(BUILD)/release/main.d
