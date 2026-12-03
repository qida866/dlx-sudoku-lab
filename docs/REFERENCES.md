# References and provenance

1. Donald E. Knuth. **Dancing links** (2000). arXiv:cs/0011047. https://arxiv.org/abs/cs/0011047 ; DOI https://doi.org/10.48550/arXiv.cs/0011047 . The original arXiv record was accessed December 3, 2026 and verified title, author, submission date (November 15, 2000), and the abstract's reversible-list method. Its listed proceedings reference is *Millenial Perspectives in Computer Science*, 2000, pp. 187–214 (spelling as displayed by the record). The complete PDF was not audited line by line during this build; verify quotations/page references manually before academic submission. This project paraphrases the mechanism and includes no long quotations.

## Data provenance
The benchmark dataset is generated locally by scripts/dataset.ts with seed 20261203. It is not represented as a downloaded public dataset, and no third-party dataset license is asserted. Committed puzzles and answers are validated by solution counting and an independent Sudoku validator. Solver preset fixtures are mathematical demonstration inputs, not a sourced difficulty benchmark or a claim of original puzzle authorship; their historical provenance/difficulty ratings were not established. Use the generated, documented dataset for reported experiments.

## Software
React, TypeScript, Vite, Vitest, Playwright, ESLint and Prettier are installed from npm with resolved versions recorded in package-lock.json. SVG charts are implemented locally, not fabricated static chart images. Consult installed package license files before redistributing bundled dependencies. No paid API, external AI service call, backend or database is required at runtime.
