#!/usr/bin/env bash
# run_all.sh — every gate in this folder, not a hand-picked list.
#
# Sequential on purpose: these gates simulate careers, and running a dozen of them
# at once starves the box and makes honest gates look like hangs.
# A full sweep is longer than one shell call is allowed, so progress is written to
# a state file and a second run continues where the last one stopped. The sweep is
# only "green" when every gate has a recorded exit 0 — run it again until it says so.
#
#   ./run_all.sh            run (or continue) the sweep
#   ./run_all.sh --reset    forget recorded results and start over
set -u
cd "$(dirname "$0")" || exit 1
shopt -s nullglob
STATE=${RUN_ALL_STATE:-/tmp/run_all.state}
if [ "${1:-}" = "--reset" ]; then rm -f "$STATE"; fi
touch "$STATE"
GATES=(audit_opts.js check_plurals.js gate_files.js $(printf '%s\n' test_*.js | sort))
total=0; done_=0; fails=0; first=""; pending=0
for g in "${GATES[@]}"; do
  [ -f "$g" ] || continue
  total=$((total+1))
  rec=$(grep -m1 "^$g " "$STATE" 2>/dev/null | awk '{print $2}')
  if [ -n "${rec:-}" ]; then
    done_=$((done_+1))
    if [ "$rec" != "0" ]; then fails=$((fails+1)); [ -z "$first" ] && first="$g"; fi
    continue
  fi
  out=$(node "$g" 2>&1); rc=$?
  printf '%s %s\n' "$g" "$rc" >> "$STATE"
  done_=$((done_+1))
  if [ $rc -ne 0 ]; then
    fails=$((fails+1)); [ -z "$first" ] && first="$g"
    printf 'FAIL %s (exit %s)\n' "$g" "$rc"
    printf '%s\n' "$out" | tail -n 25
    printf -- '---\n'
  else
    printf 'ok   %s\n' "$g"
  fi
done
if [ "$done_" -lt "$total" ]; then
  pending=$((total-done_))
  printf 'run_all: %s/%s gates run, %s still to go — run it again to continue\n' "$done_" "$total" "$pending"
  exit 0
fi
if [ "$fails" -gt 0 ]; then
  printf 'run_all: %s/%s gates passed, %s failed — first failure: %s\n' "$((total-fails))" "$total" "$fails" "$first"
  printf 'failed: '; grep -v ' 0$' "$STATE" | awk '{printf "%s ", $1}'; printf '\n'
  exit 1
fi
printf 'run_all: all %s gates passed\n' "$total"
