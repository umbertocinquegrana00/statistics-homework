# Statistics for Cybersecurity — Homework Portfolio

Interactive homework projects for the **Statistics for Cybersecurity** course at **Sapienza University of Rome** (academic year 2026/27).

The portfolio presents mathematical derivations, client-side JavaScript implementations, interactive simulations, charts, discussions, and automated reference checks.

**[Open the interactive homepage](https://umbertocinquegrana00.github.io/statistics-homework/)**

## Homeworks

There are **10 numbered homeworks and 11 links**: Homework 1 has two separate exercises (1.1 and 1.2), while Homework 4 has two exercises accessible from one landing page.

| Homework | Topic | Live website |
| --- | --- | --- |
| **1.1** | Elliptic Curve Cryptography — private key to public key on a toy curve | [Open HW 1.1](https://umbertocinquegrana00.github.io/statistics-homework/homework-1/exercise-1/) |
| **1.2** | Ethereum wallet pipeline — mnemonic, hierarchical keys, Keccak-256 and checksum | [Open HW 1.2](https://umbertocinquegrana00.github.io/statistics-homework/homework-1/exercise-2/) |
| **2** | ECC vs Caesar cipher — encryption, decryption and cryptanalysis | [Open HW 2](https://umbertocinquegrana00.github.io/statistics-homework/homework-2/) |
| **3** | Random walks — Bernoulli and Rademacher models, LLN and CLT | [Open HW 3](https://umbertocinquegrana00.github.io/statistics-homework/homework-3/) |
| **4** | Welford’s recurrence formulas; sampling mean and variance (exercises 4.1 and 4.2) | [Open HW 4](https://umbertocinquegrana00.github.io/statistics-homework/homework-4/) |
| **5** | Riemann and Lebesgue integration; numerical normal CDF | [Open HW 5](https://umbertocinquegrana00.github.io/statistics-homework/homework-5/) |
| **6** | Statistical independence — contingency tables and chi-square tests on UNSW-NB15 | [Open HW 6](https://umbertocinquegrana00.github.io/statistics-homework/homework-6/) |
| **7** | Modes of convergence and Bayesian inference | [Open HW 7](https://umbertocinquegrana00.github.io/statistics-homework/homework-7/) |
| **8** | Pearson correlation, two regression lines and independence versus uncorrelation | [Open HW 8](https://umbertocinquegrana00.github.io/statistics-homework/homework-8/) |
| **9** | Poisson process, quadratic regression, and Cauchy–Schwarz inequality | [Open HW 9](https://umbertocinquegrana00.github.io/statistics-homework/homework-9/) |
| **10** | Geometric Brownian motion, Ornstein–Uhlenbeck processes, Poisson limit, Markov and Chebyshev inequalities | [Open HW 10](https://umbertocinquegrana00.github.io/statistics-homework/homework-10/) |

## Repository structure

```text
statistics-homework/
├── index.html                 # Main portfolio homepage
├── README.md                  # This file
├── homework-1/
│   ├── shared.css
│   ├── exercise-1/             # ECC scalar multiplication (HW 1.1)
│   └── exercise-2/             # Ethereum wallet pipeline (HW 1.2)
├── homework-2/                # ECC and Caesar cipher
├── homework-3/                # Random walks, LLN and CLT
├── homework-4/
│   ├── index.html             # Landing page linking exercises 4.1 and 4.2
│   ├── exercise-1/             # Welford recurrences
│   └── exercise-2/             # Sampling mean and variance
├── homework-5/                # Integration and normal CDF
├── homework-6/                # Statistical independence (UNSW-NB15)
├── homework-7/                # Convergence and Bayesian inference
├── homework-8/                # Correlation and regression
├── homework-9/                # Poisson process and quadratic regression
└── homework-10/               # GBM, OU, Poisson limit, inequalities
```

Individual homework folders contain their own `index.html`, scripts, styles, and documentation as applicable. Exact file organization varies by project.

## Technology and design

- **HTML5** for page structure and mathematical explanations.
- **CSS3** for the responsive dark-theme dashboard, with cyan and violet accents.
- **Vanilla JavaScript** for calculations, simulation, and interaction; no application backend is required.
- **SVG / Canvas or JavaScript-rendered charts**, depending on the exercise.
- **Markdown** for documentation and **GitHub Pages** for static hosting.

The root homepage is self-contained with embedded CSS. Each exercise can be accessed independently through its own URL. Reference checks and theoretical comparisons are included where appropriate; computational demonstrations do not replace mathematical proofs.

## Dataset note — Homework 6

Homework 6 uses the **UNSW-NB15** network-intrusion benchmark produced by UNSW Canberra. The dashboard loads a publicly hosted copy of the official test split, or accepts a manually provided CSV, and computes results from the records actually loaded. The intended test split contains **82,332 records**; verify the loaded row count in the interface before interpreting results.

The dataset was generated in a controlled environment and should not be treated as representative of all Internet traffic. Statistical association alone does not demonstrate causation.

- [Official UNSW-NB15 project page](https://research.unsw.edu.au/projects/unsw-nb15-dataset)

## Local use and GitHub Pages deployment

1. Clone or download the repository.
2. Open the root `index.html` to browse the homepage locally. Its links point to the exercises' `index.html` files.
3. Open an exercise and use its interactive controls and reference tests to verify operation.
4. For GitHub Pages, navigate to **Settings → Pages**, select **Deploy from a branch**, set branch `main` and folder `/(root)`.
5. After deployment, visit the [homepage](https://umbertocinquegrana00.github.io/statistics-homework/) or any direct homework link in the table above.

Homework 6 may need an Internet connection or a local copy of the CSV dataset. Some other exercises may load external fonts or other static resources, but their core calculations run in the browser.

## Educational scope

These projects are intended for statistical and cryptographic education. Toy elliptic curves, restricted key spaces, and public test mnemonics must **not** be used to protect real data, private keys, or funds. Numerical experiments are subject to model assumptions and finite-sample error; use the mathematical explanations and reference tests to interpret their results.
