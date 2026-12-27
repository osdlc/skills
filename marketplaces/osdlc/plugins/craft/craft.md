---
description: "Script-free skills for the software development lifecycle: each one a terse description of one process, done the way we want it done. Portable to any harness and any repo; sdlc links them in and adds the deterministic tail."
version: 0.10.2
cursor:
  naming: bare
---

The method lives here once, in prose. Each skill names one process, its scope, its inputs and
outputs, numbered steps, and optionally how to grade a result, and how to set up a test
environment.

Nothing here depends on `sdlc`, on a project's toolchain, or on anything a harness does not
already provide — that is what makes these skills portable. A skill may carry a peer script when
a step is deterministic and repeated and the script is self-contained: plain Node or Python, no
dependencies, no build step, runnable as it ships. A step that needs the repository's own tooling
earns an `sdlc` wrapper instead, and the skill keeps working without it.
