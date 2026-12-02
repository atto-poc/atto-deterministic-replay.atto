# atto-deterministic-replay.atto

Atto-native demonstration of replaying concurrent execution using the tooling recorder.

## Proof of concept

Reproduce an application failure from a saved ordering of messages and inputs.

## Status

This repository currently documents the proposed scope.

<!-- atto-poc-roadmap-v1 -->
## Implementation roadmap

**First executable demonstration:** Record and reproduce a seeded multi-actor trace.

### Architecture
- event recorder
- virtual clock
- scheduler adapter
- trace verifier

Keep state in explicit owners; use typed operations and bounded queues, with deterministic fixtures before real I/O.

### Milestones
1. Define state, operations, errors and a reference oracle; create an Atto package and runnable entry point if absent.
2. Implement the listed components and compare the demo with the oracle.
3. Add applicable actor isolation, cancellation, resource limits, and negative cases for invalid input, overload and duplicates.
4. Add applicable persistence and transport; test interruption, recovery, and deterministic replay.
5. Check the invariant below via property tests and bounded model checking/SMT where practical; document assumptions and counterexamples.
6. Qualify real guest execution and benchmark the fixed workload (throughput, p50/p95/p99 latency, peak memory, allocations).

### Acceptance criteria
- Replay rejects missing/inconsistent events and preserves final state.
- Explicitly distinguish planned, implemented, and executed behavior; do not claim production readiness.
- Qualify applicable Java, Rust, LLVM, Forge, Cranelift, .NET, WASM and JS targets separately; AOT and zero-guest-GC where supported. Record pinned source/compiler SHA, command, runner and outcome; zero-step CI is NOT_EXECUTED and host-only tests do not certify guests.
- Keep negative tests, formal assumptions and reproducible workload fixtures. Report compiler/runtime/library gaps to canonical repositories.

Suggested layout: `src/` domain and adapters; `tests/` reference fixtures; `formal/` models; `bench/` workloads; `docs/` evidence. See [Atto specification](https://github.com/atto-lang/atto-spec) and [POC conformance](https://github.com/atto-poc/atto-poc-conformance).
<!-- /atto-poc-roadmap-v1 -->

<!-- atto-poc-implementation-v2 -->
## Detailed implementation design (proposed)

### Component ownership and interfaces
Trace event codec; scheduler hooks; virtual clock; input adapter; state digest comparator. Define typed operations and explicit success/error results; keep mutable domain state actor-local. Interfaces are planned, not claims of existing APIs.

### Implementation algorithm and sequencing
Define a versioned trace with actor IDs, monotonically numbered events, message identity, timer values and external input results. Capture nondeterministic decisions at the runtime boundary; replay via an injected scheduler/clock, never real external side effects. Compare state digests at checkpoints.

### Reproducible acceptance scenario
Record a seeded three-actor race with timer and messages; replay 100 times, assert same event sequence and final digest. Truncate or reorder trace, mutate input and reject at first mismatch.

### Formal verification obligations
Model trace prefix validity and event consumption; show deterministic state transition given an identical initial state and complete event sequence, explicitly excluding unrecorded effects. Record the state space, fairness and failure assumptions, solver version, and counterexample traces. Model checking does not certify the compiled implementation without refinement evidence.

### Performance experiment
Measure event bytes, recording overhead, replay speed and divergence detection point. Compare against a deterministic single-process baseline using identical inputs; report raw samples, warmup, resource ceilings and exact source/compiler hashes.

### Delivery gates
- P1: implement a pure deterministic Atto fixture with a failing negative test and a package entry point.
- P2: connect the actual actor/runtime adapter and run the scenario above; no host-only substitution.
- P3: add fault injection and bounded formal checks; qualify applicable backends independently, then publish AOT/zero-guest-GC evidence only when measured.
- Record unsupported capabilities in canonical compiler/runtime issues. Existing README status remains authoritative.
<!-- /atto-poc-implementation-v2 -->

## Executable foundation (PR qualification pending)

Bounded three-logical-actor counter trace with sequence admission, replayed witnesses, capacity and malformed-input rejection. 216 event histories. No real actor scheduler, clock, runtime capture, external effects, persistence or cryptographic integrity claim.

Pinned Java guest and independent SMT workflow; not native AOT evidence.
