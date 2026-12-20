# Thinking Instead of Words (TIOW)

**A method for carrying behavior judgements through executable structure instead of prose.**

TIOW is a method, not a product name. It does not prescribe one implementation; a repository that implements it remains an implementation of the method.

## The problem

A sentence that describes what code does is a copy of that behavior. The copy drifts. When an inline comment, wiki page, or reference document falls out of sync with the code, nothing fails: the stale sentence still reads as confidently as the true one. Agents make this worse because they act on whatever text looks authoritative.

Making prose easier to store, format, or retrieve does not fix this. The authority over behavior has to move from prose into something that is recomputed by tooling.

## The method

1. **Prose carries intent and scope.** It explains why a boundary exists and what an area is for. It is not the authority for whether an implementation still satisfies that intent.
2. **Conclusions are carried by executable structure.** Function declarations, identifiers, hashes, links, probes, logs, and compiler provenance are checked by tools and produce evidence.
3. **A check must be able to disagree.** A property that never produces a red result is not a check. Tooling must be able to fail when the source moves.
4. **Change history is append-only.** Current state is derived; history records each field change instead of overwriting the previous answer.

TIOW is about where a conclusion comes from. It does not claim that every kind of knowledge can be reduced to a check.

## Current implementation

The active implementation is in [FLINT_CHAN](https://github.com/LinLVEO/FLINT_CHAN), under `tools/`. It is a native FLC validation chain built by `hlc.exe`.

- Every function in `src/` C sources and `lib/` FLC sources carries a declaration: function version, text hash, and permanent coordinate.
- `function-scan.exe` checks declarations, text hashes, missing coordinates, and duplicate coordinates.
- `probe.exe` reports declaration integrity per target.
- `bitmap/bitmap.json` projects current function records.
- `logs/修改日志.jsonl` records every declaration and version-stamp field change.
- `hlc.exe` embeds compiler provenance in `.flcstmp`; JSON provenance is opt-in with `-stamp-json`.
- `validate.exe` chains provenance checks and probes.

The current chain has no sample layer and does not depend on the old tower system. Its checks cover structure and provenance, not semantic or behavioral equivalence. Behavioural coverage is provided by the repository's boot verification and samples.

Operating contract: [Chinese](https://github.com/LinLVEO/FLINT_CHAN/blob/main/skill/SKILL.md) · [English](https://github.com/LinLVEO/FLINT_CHAN/blob/main/skill/SKILL.en.md)

## Relation to FLINT_CHAN

FLINT_CHAN is one implementation of the method. TIOW is the name of the method, not a separate system name. The implementation can change without changing the method.

## License

MIT License © 2026 _Lin_chan. See [LICENSE](LICENSE).
