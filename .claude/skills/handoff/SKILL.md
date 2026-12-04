---
name: handoff
description: Handoff rozmowy, czyli zapis bieżącego stanu pracy, żeby kontynuować w nowej, czystej rozmowie. Użyj, gdy użytkownik wpisze /handoff albo poprosi o handoff, przekazanie lub zapisanie stanu. Użyj też bez pytania: gdy rozmowa robi się długa lub kosztowna, przeskoczyła przez kilka niezwiązanych tematów albo dalsza praca nie wymaga już wcześniejszej historii, sam zaproponuj handoff jednym zdaniem i zrób go po zgodzie użytkownika.
---

# Handoff

Celem jest zapisanie stanu tak, żeby nowa rozmowa (lokalna albo w chmurze) mogła ruszyć bez tej historii.

## Kiedy

- **Na polecenie:** użytkownik wpisał `/handoff` lub prosi o handoff. Wykonaj od razu, bez dopytywania.
- **Z własnej inicjatywy:** rozmowa jest długa, wielowątkowa albo każda odpowiedź zauważalnie drożeje. Zaproponuj handoff jednym zdaniem i poczekaj na zgodę. Nie czekaj, aż użytkownik sam zauważy problem.

## Co zebrać

1. Stan gita w każdym repozytorium, nad którym pracowano: gałąź, niezacommitowane zmiany, niewypchnięte commity (`git status -sb`, `git log --oneline -5`). Jeśli są niezapisane zmiany, zapytaj, czy je zacommitować i wypchnąć, zanim uznasz handoff za gotowy. W sesji chmurowej niewypchnięta praca przepada razem z kontenerem.
2. Co zrobiono w tej rozmowie, w punktach, z konkretnymi plikami i decyzjami.
3. Co jest otwarte: następny krok, blokady, rzeczy czekające na decyzję użytkownika.
4. Problemy ze środowiskiem, które nowa rozmowa powinna znać (np. niedziałający serwer MCP, brak dostępu do hosta).
5. Tylko fakty sprawdzone w tej rozmowie. Domysły oznacz jako domysły.

## Gdzie zapisać

Format wpisu:

```
## Handoff YYYY-MM-DD HH:MM (<lokalnie | chmura>, repo/gałąź)
**Zrobione:** …
**Otwarte / następny krok:** …
**Środowisko:** …
**Jak kontynuować:** …
```

Miejsce zapisu zależy od tego, gdzie działa sesja:

1. **Jest dostęp do `D:\Projects\_stan\`** (sesja na komputerze użytkownika albo podłączony folder):
   - Sprawdź rozmiar `HANDOFF.md` przed odczytem.
   - Zrób kopię do `D:\Projects\_stan\kopie\`. Trzymaj najwyżej 3 kopie tego pliku; najstarszą usuń dopiero za zgodą użytkownika.
   - Dopisz nowy wpis na górze pliku. Nie przepisuj ani nie usuwaj starszych wpisów.
2. **Sesja w chmurze bez dostępu do dysku użytkownika:**
   - Nie zapisuj handoffu w repozytorium, chyba że użytkownik o to poprosi (repozytorium może być publiczne).
   - Zapisz wpis w scratchpadzie sesji i podaj pełną ścieżkę.
   - Pokaż wpis w odpowiedzi, gotowy do skopiowania, i zaproponuj podłączenie komputera użytkownika, żeby dopisać go do `HANDOFF.md`.

## Zakończenie

Napisz krótko, gdzie zapisano wpis, a potem jak kontynuować:

- z chmury do terminala lokalnego: `claude --teleport` (w katalogu repozytorium, na czystym drzewie roboczym);
- w nowej rozmowie: zacznij od przeczytania `HANDOFF.md` albo wklej wpis.
