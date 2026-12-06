# Homework 9 — Poisson Processes, Quadratic Regression and Cauchy–Schwarz

Interactive statistics homework for **Statistics for Cybersecurity**, Sapienza University of Rome. A single webpage covers both assigned exercises and the additional mathematical proof **1.B**.

## Run locally

Open `index.html` in a browser. No build tools, external libraries, tracking, APIs, or network access are required. The website works offline. On GitHub Pages, place the folder at `statistics-homework/homework-9/` and open:

https://umbertocinquegrana00.github.io/statistics-homework/homework-9/

## Exercise 1 — Homogeneous Poisson process

- Specify the intensity `λ`, number of independent simulated paths, arrival index `k`, observation horizon `t`, and PRNG seed.
- Generates independent exponential waiting times using inverse-transform sampling: `W = -log(1-U)/λ`.
- Separately compares empirical distributions of **interarrival times** `W` with `Exp(λ)` and **kth arrival times** `T_k` with `Gamma(k, rate=λ)` (Erlang for integer k).
- Displays empirical and theoretical CDFs, means, variances, and empirical Kolmogorov–Smirnov distances, and a sample counting path `N(t)`.
- Verifies mean and variance of the count `N(t)` against the Poisson theoretical value `λt`.
- Includes theoretical proofs: `P(W>t)=P(N(t)=0)=exp(-λt)`; memorylessness/independent increments for successive exponential gaps; convolution or `P(T_k≤t)=P(N(t)≥k)` for Erlang arrivals.
- **Sampling-design note:** first 12 interarrival times from every independent path are used for the interarrival-time CDF. This fixed-position design avoids bias caused by pooling only waits whose completed arrival falls before the counting horizon.

## Exercise 2 — Quadratic regression

- Paste any dataset consisting of numeric `x,y` pairs with at least three distinct x-values.
- Fit **both** `y=a+bx` and `y=a+bx+cx²` by ordinary least squares with an intercept.
- Solve the polynomial normal equations after centering and scaling x, using Gaussian elimination with partial pivoting, then transform the parameters back to the original x scale.
- Plot observations, linear and quadratic fits; display coefficients, predictions, residuals, SSE, Pearson `r`, and `R²`.
- Derive `R²_linear = r²` for simple linear OLS with an intercept and positive variances. Since the quadratic model nests the linear model, `R²_quadratic ≥ R²_linear`. Equality holds when the quadratic term contributes zero additional explained variance (with full column rank, fitted `c=0`).
- Define `R² = 1 − SSE/SST` where `SST>0`; show undefined rather than misleading values when the response is constant.

## Additional requirement 1.B — Cauchy–Schwarz

Provides a formal proof via the nonnegative quadratic `||u-tv||²`, then derives `|r|≤1` by applying Cauchy–Schwarz to centered sample vectors. Includes the optional statement of Hölder's inequality.

## Code and validation

- `index.html` — mathematical explanations, controls, plots, proof.
- `styles.css` — presentation consistent with the earlier homework dashboards.
- `script.js` — simulation, CDFs, numerical fitting, SVG charts, 23 self-tests.
- Press **Run all tests**. Tests use known closed-form CDFs, the seeded PRNG, theoretical moments, simple regression cases, nested-model relations, normal-equation residual orthogonality, rank deficiency, and Cauchy–Schwarz.

The random generator is deterministic for reproducible coursework, **not cryptographically secure**. Empirical results are Monte Carlo approximations; mathematical identities and proofs do not depend on simulated agreement. The quadratic least-squares model is fitted to the provided data for descriptive/inferential study; it does not establish a causal relationship.
