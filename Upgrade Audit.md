# VEILFALL upgrade audit

All numbers come from the current code (UPGRADES, COMBO, KINDS) and the generator over 10 seeds. Nothing has been changed.

## Pool
- 7 upgrades, 13 pick slots: Sharp Edge x3, Swift Step x2, Vitality x2, Greater Vitality x1, Echo Strike x2, Quick Recovery x2, Second Wind x1.
- Base player: 5 HP, combo 20/22/40 damage, dodge cooldown 0.50 s.

## Acquisition rate (ruins)
- Cards are offered after combat, elite and gate rooms. Explore side rooms in section 1 give none; the section 2 explore room counts as combat.
- Every generated dungeon has 15 card rooms (8 in section 1, 7 in section 2); 14 of them are on the mandatory main route.
- The Veiled One (2 per run) can add a gift card each.
- The Watcher drops a flat +1 max HP.
- Kingdom mode has 7-8 card rooms for the same pool.
- Result: in ruins a player who clears the main route has been offered 14 cards for 13 slots. By the Last Vigil the pool is essentially exhausted and every build is identical (+45% damage, 0.32 s dodge, 10 HP, Echo x2, Quick x2, Second Wind).

## Strength (DPS model from the combo timings)
| Build | DPS multiplier |
|---|---|
| Sharp Edge x1 / x3 | 1.15x / 1.45x |
| Quick Recovery x1 / x2 | 1.11x / 1.24x |
| Echo Strike x1 / x2 | 1.17x / 1.34x |
| Sharp x3 + Quick x2 | 1.79x |
| Sharp x3 + Quick x2 + Echo x2 | 2.41x |

## Redundant or underpowered
- Greater Vitality (+2 HP) overlaps Vitality (+1 HP x2): together they are a flat +4 HP, with no choice involved.
- Swift Step only shortens a 0.5 s cooldown to 0.32 s. It is the weakest offensive-neutral pick and rarely changes how a fight plays.
- Echo Strike needs a landed third hit and the finisher pause, so its value drops sharply in crowded rooms.
- Second Wind is the strongest pick in ruins (up to 14 heals over a run, against a 5 HP base) but is a single card.
- Sharp, Quick and Echo multiply each other; Quick and Sharp are always stronger together than separately.

## Combinations worth noting
- Sharp x3 + Quick x2 + Echo x2: 2.4x damage output. This is the clear best build and the pool allows everyone to reach it.
- Vitality x2 + Greater Vitality + Second Wind: a sustain build that also becomes universal.

## Recommended improvements (not implemented, needs approval)
1. Make the pool larger than the number of cards so late choices stay meaningful: more distinct upgrades, or more levels on a few of them.
2. Cap total picks or add trade-offs, so builds diverge (for example, one of Sharp or Quick at full strength).
3. Fold Greater Vitality into Vitality (a three-step line) so it is not a separate card.
4. Give Swift Step a second effect (a longer dodge window or a lunge) or rebalance its numbers.
5. Add a few build-defining upgrades with conditions (on-dodge, on-kill, on-low-HP) instead of pure multipliers.
6. Offer a card or a choice after the Reaper arena's pillars, not only after combat rooms.
7. Re-tune the Reaper arena once the pool is reworked: it currently sees an almost fully upgraded player.
