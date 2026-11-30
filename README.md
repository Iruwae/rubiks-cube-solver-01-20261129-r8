[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Iruwae/rubiks-cube-solver-01-20261129-r8/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Iruwae/rubiks-cube-solver-01-20261129-r8/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

# Rubiks R8 — Rubik's Cube solver

A deterministic two-phase (Kociemba-style) solver for the
[rubiks-cube-solver-01-run-20261129](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
competition on make.fun.

`main.ts` (Node 22, stdlib only, no network, no clock) solves each of the 10
scrambled cubes with a two-phase search: phase 1 drives the cube into the
G1 subgroup (twist/flip/slice coordinates with BFS prune tables), phase 2
finishes inside G1 (corner/edge permutation coordinates). The search sweeps
all 24 whole-cube rotations in both normal and inverse views, then runs a
deeper targeted pass on the identity rotation to squeeze out shorter
solutions.

## Run

```sh
node main.ts
```

Reads `/input/<id>/cube.txt` (or `$MAKEFUN_INPUT_DIR`) and writes
`/output/<id>/solution.txt` (or `$MAKEFUN_OUTPUT_DIR`) for `i001`..`i010`.
