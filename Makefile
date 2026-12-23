# ============================================================
# Root Makefile - Suspicion : The AI Detective
# Délègue toutes les cibles vers code/Makefile
# ============================================================

.PHONY: all console run gui run-gui tests check test strategy-tests debug release rebuild clean help

.DEFAULT_GOAL := all

all console run gui run-gui tests check test strategy-tests debug release rebuild clean help:
	$(MAKE) -C code $@
