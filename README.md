# Thinking Instead of Words (TIOW)

**A new information layer that replaces documentation and comments — kill text rot.**

**Runnable demo (Node.js, no dependencies):** `node demo/run.mjs`

English | [中文](README.zh-CN.md)

![TIOW — kill text rot](assets/01-kill-text-rot.png)

## 1. Q: Why replace documentation and comments?

**A: Kill text rot.**

Every sentence that describes what code does is a copy of that behavior. Copies drift. When a comment, wiki page, or hand-maintained reference falls out of sync with the code, nothing fails: the stale sentence still reads as confidently as the true one. The closer the text sits to the code — inline comments, function headers — the faster it rots.

Making text easier to store, format, or retrieve does not fix this. Docs-as-code, generated API references, linters, and RAG all keep behavior claims as prose. They can check that a sentence is well-formed or fetch it efficiently; none can tell that the sentence has become false.

Agents raise the cost because they act on whatever text looks authoritative. So the target is not prose in general; it is prose's authority over behavior. Remove the copy, and a stale claim can no longer hide as plausible text.

## 2. Q: What does TIOW propose to do?

**A: Keep only the necessary operating rules; let the agent itself and executable assertions carry the rest.**

**In FLC, TIOW's tower implementation is an assertion system with an extremely simple kernel.**

![What is here — a behavior is bound to a function name](assets/02-what-is-here.png)

Take one function: `buf_init` in `src/codegen.c`. Its behavior is not written as prose. Instead, a single bit names it:

```text
// bit0 src/codegen.c buf_init
```

That line sits at the top of an ordinary runnable test program — FLC calls it a tower. The program runs a check for `buf_init`; if the check passes, it sets bit 0. It does the same for the other functions in the header, then prints the mask. If every bit is set (for six bits, `m == 63`), the program exits with 42. Otherwise it exits with the mask, showing exactly which functions failed.

A runner compiles each tower and accepts only exit 42. So “is this behavior still true?” has a mechanical answer: run it. Green means the checks for the declared functions actually ran and passed. One failed function leaves its bit unset, the exit code is not 42, and the check is red.

![Is it healthy — a run result, not a promise](assets/03-is-it-healthy.png)

That is the whole kernel:

- A behavior is bound to a function name.
- The binding is checked by running code.
- A failed bit is visible; all-pass is a fixed, checkable exit code.
- Before a check is trusted, breaking its target must make it fail.

![Can it fail — a check is trusted only after it can go red](assets/04-can-it-fail.png)

The system neither knows nor describes what `buf_init` is supposed to do. The check is written by the agent; the system records where it is and whether it passes right now. That is the difference from a comment: a comment can go stale without anything noticing; the bit and its run cannot. Rename the function or change its behavior, and the check fails or the binding no longer resolves.

Public [FLC repository](https://github.com/LinLVEO/FLINT_CHAN): [test/facts/f177_buf_le_writer.fl](https://github.com/LinLVEO/FLINT_CHAN/blob/main/test/facts/f177_buf_le_writer.fl) and [test/tower-verify.ps1](https://github.com/LinLVEO/FLINT_CHAN/blob/main/test/tower-verify.ps1). This cannot be explained clearly in two or three sentences; for the details, go directly to the [FLC repository](https://github.com/LinLVEO/FLINT_CHAN).

## Try the demo

Node.js only, no dependencies:

```sh
node demo/run.mjs
```

This is a small JavaScript replica of the kernel, not FLC itself. It copies a three-bit tower and its source file to a temporary directory, runs a healthy baseline, injects three failures, then restores the source. Actual output:

| Case | Result |
|---|---|
| Healthy source | `MASK 7`, exit `42` |
| One line changed in `appendByte` | `MASK 5`, exit `5` (bit 1 dark) |
| `initBuffer` renamed | `BITFIELD-INVALID bit0 DEF-COUNT=0`, exit `255` |
| Source file removed | three × `FILE-MISSING`, exit `255` |
| Source restored | `MASK 7`, exit `42` |

The tower is [demo/tower.mjs](demo/tower.mjs): it reads its own `// bitN file function` header, checks that each declared function exists exactly once, then sets one bit per passing snapshot check. All bits set exits `42`; otherwise the exit code is the mask itself. [demo/run.mjs](demo/run.mjs) expects exactly those results and prints `DEMO-PASS`.

## 3. Q: How was TIOW born, and on what is it based?

**A: It was born from being driven mad by text rot — and shaped by what agents actually do in AI coding.**

TIOW did not begin as a theory. It was hammered out while building [FLC](https://github.com/LinLVEO/FLINT_CHAN). The same scene repeated: code changed; comments and docs stayed behind; rewriting them was laborious; even when rewritten, they were incomplete; and the stale sentences were still read as true. Text rot was not an occasional annoyance; it became the dominant maintenance cost. The design response came out of that exhaustion: remove behavior descriptions from prose so they can no longer rot there.

The basis is behavioral, not speculative. In AI coding:

- context is finite: stale prose consumes attention that belongs to code;
- agents do not proactively update docs or comments;
- when told to update them, agents do so incompletely;
- agents trust the text they read, so a stale sentence becomes a working premise.

These facts make prose a cache of behavior with no invalidation. TIOW does not ask agents to maintain that cache. It replaces the cache with executable assertions bound to symbols: truth is recomputed by running them, not remembered.

That changes where the agent's knowledge comes from. It reads the source and the tower samples: the source is the implementation, and the sample shows how the behavior is exercised and checked. There is no trusted description in between. Its picture of the project is therefore drawn directly from the code — 100% correct unless the code itself is wrong. This is what makes the context high-quality, and high-quality context is what allows reasoning and design work to be strong.

## License

MIT License © 2026 _Lin_chan. See [LICENSE](LICENSE).
