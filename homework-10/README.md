# Homework 10 — Stochastic Processes and Probability Bounds

**Statistics for Cybersecurity — Sapienza University of Rome**  
One independently deployable GitHub Pages site, in English.

## Assignment

1. Modify the previous simulation to generate (1) **Geometric Brownian Motion (GBM)** and (2) **mean-reverting Ornstein–Uhlenbeck (OU)** processes, and compare their trajectories.
2. Show that the **Poisson distribution** is the limiting distribution of the **multinomial distribution** as `n → ∞`, keeping `λ` fixed.
3. Prove **Markov's** and **Chebyshev's inequalities**, optionally extending the arguments to continuous distributions.

## Implementation

- `index.html` — accessible single-page dashboard, theoretical explanations, and proofs.
- `styles.css` — shared dark visual language consistent with the earlier statistics homework sites.
- `script.js` — models, simulations, SVG charts, and deterministic reference checks. No external JavaScript libraries or APIs.

Open `index.html` directly in a modern browser, or upload the whole folder `homework-10/` to the root of the `statistics-homework` GitHub repository.

Public URL after publishing:

https://umbertocinquegrana00.github.io/statistics-homework/homework-10/

## Model 1 — GBM and OU

For standard Brownian motion `W_t`, the dashboard considers:

- GBM: `dS_t = μ S_t dt + σ S_t dW_t`, with `S_0 > 0`.
- OU: `dX_t = θ(m - X_t) dt + η dW_t`, with `θ > 0`.

Both models use their **exact transition distributions** (not Euler approximations). Corresponding GBM and OU paths use the **same Gaussian increment**, giving a controlled comparison of their dynamics. The simulation includes 12 trajectories per model and independently computed theoretical terminal mean and standard deviation. The seed can be changed to reproduce the experiment.

GBM has multiplicative noise and a positive, lognormal marginal distribution; OU has additive noise, Gaussian marginals, and a stationary mean and variance when `θ > 0`. Comparing a finite number of plotted paths is illustrative, not a proof.

## Model 2 — Rare multinomial counts and their Poisson limit

For each n, let `(K_1, K_2, K_0)` have a multinomial distribution with `n` trials and cell probabilities

`p_1 = λ_1/n`, `p_2 = λ_2/n`, `p_0 = 1 - (λ_1 + λ_2)/n`.

**Important qualification:** The rare event probabilities must shrink as `1/n`; if `p` remains fixed as `n` grows, no finite-mean Poisson limit is obtained. The joint vector of rare counts `(K_1, K_2)` converges to **independent** `Poisson(λ_1)` and `Poisson(λ_2)` variables, while the residual category count is of order `n` and does not have a fixed Poisson limit.

The site compares:

- the exact marginal `Binomial(n, λ_1/n)` PMF;
- the limiting `Poisson(λ_1)` PMF;
- empirical multinomial simulation frequencies;
- an exact joint mass `P(K_1=2,K_2=1)` against the independent Poisson product;
- finite-sample covariance `Cov(K_1,K_2) = -λ_1 λ_2/n`.

The website includes a proof of the limit using the multinomial PMF and the exponential limit `(1 - c/n)^n → e^{-c}`.

## Theorems — Markov and Chebyshev

**Markov**: for a nonnegative integrable random variable `Y` and `a > 0`, `P(Y ≥ a) ≤ E[Y]/a`. The proof uses `Y ≥ a 1_{Y≥a}` and monotonicity of expectation.

**Chebyshev**: for finite mean `μ` and variance `σ²`, `P(|X-μ| ≥ ε) ≤ σ²/ε²`. Apply Markov to `Y=(X-μ)²` with threshold `ε²`. Both proofs apply to discrete and continuous probability laws.

The interactive examples show the exact exponential upper tail versus Markov's bound, and the exact normal upper tail versus Chebyshev's bound. The normal tail uses an explicit approximation to `erf`, suitable for demonstration, and is labelled approximate.

## Verification

Click **Run all tests**. The project includes **26 checks**, covering exact transition identities, theoretical GBM/OU moments, seeded reproducibility, binomial and Poisson probabilities, a multinomial joint count computed independently from the formula, rare-event convergence, Monte Carlo validity and repeatability, and selected Markov/Chebyshev examples.

These are deterministic tests of the implemented formulas, not exhaustive verification of every possible parameter. Simulation graphs and finite samples do not constitute a mathematical proof. Analytical proofs are provided separately in the Theory section.

## Sources for mathematical theory

- NYU lecture notes on stochastic processes: https://math.nyu.edu/~goodman/teaching/LimitTheorems2000/processes.pdf
- UC Berkeley EECS 70 notes, Poisson as a limit of the binomial: https://fa23.eecs70.org/assets/pdf/notes/n19.pdf
- Pennsylvania State University, *Binomial and Multinomial Inference*: https://online.stat.psu.edu/stat504/Lesson02
- Probability theory textbook exposition of the Poisson limit: https://www.probabilitycourse.com/chapter3/3_1_5_special_discrete_distr.php

The example parameter values and simulation visualizations are original educational choices. No private information or external dataset is required.
