# Homework 7 — Modes of Convergence & Bayesian Inference

An interactive educational homework for the *Statistics for Cybersecurity* course. Written in plain HTML, CSS and JavaScript, without external runtime libraries.

## How to run

Open `index.html` in a modern web browser. No server, installation, API key, remote dataset or internet connection is required. For the public site, upload this folder into the root of the `statistics-homework` repository at `homework-7/`.

**URL after publishing:** https://umbertocinquegrana00.github.io/statistics-homework/homework-7/

## Scope of the assignment

### Part 1 — Modes of convergence

The page defines four modes:

- **In probability:** `P(|X_n − X| > ε) → 0` for every `ε > 0`.
- **Almost surely:** `P(lim X_n = X) = 1`.
- **In quadratic mean (L²):** `E[(X_n − X)²] → 0`.
- **In distribution:** `F_n(t) → F(t)` at the continuity points of the limiting cdf.

It describes the implications `a.s. ⇒ in probability ⇒ in distribution` and `L² ⇒ in probability`. None of the reverse implications is true in full generality; convergence in distribution to a **constant** does imply convergence in probability to that constant. The strong LLN is associated with almost sure convergence, the weak LLN with convergence in probability, and the CLT with convergence in distribution after appropriate normalization.

### Why sqrt(n)?

For i.i.d. observations with finite variance `σ²`, `Var(S_n) = nσ²`, `Var(X̄_n) = σ²/n`, and the standard error of the mean is `σ/√n`. Standardizing `S_n` by subtracting `nμ` and dividing by `σ√n` gives variance one. With dependence, covariance terms enter `Var(S_n)` and the classical square-root scaling need not apply. The finite-sample demonstration uses independent Bernoulli variables with probability `p`.

The Monte Carlo demo displays six trajectories of running averages, empirical/theoretical mean-square error, a tail event and its Chebyshev upper bound, and a standardized histogram against the standard normal density. It is illustrative; finite simulation does not prove a convergence theorem.

### Part 2 — Conditional probability and Bayesian inference

The page distinguishes prior, likelihood, evidence and posterior, demonstrates Bayes' theorem for a binary security-alert example, and implements conjugate Beta–Binomial updating. The default IDS rates are **illustrative assumptions**, not measured UNSW-NB15 values. The two likelihoods are `P(alert | attack)` and `P(alert | benign)`, and the posterior accounts for prevalence.

For a `Beta(α,β)` prior, after `s` successes and `f` failures under a conditionally i.i.d. Bernoulli likelihood, the posterior is `Beta(α+s,β+f)`. The page graphs actual Beta prior and posterior densities, computes their means and the posterior variance, and discusses sensitivity to priors, likelihood misspecification, independence assumptions and limitations of the inference.

## Files

- `index.html`: educational text and interactive controls.
- `styles.css`: self-contained dark dashboard styling.
- `script.js`: simulation, Bayes computations, Beta densities, rendering and reference tests.
- `test.js`: Node.js assertions for deterministic mathematical tests.

## Validation

Run `node test.js` with Node.js, or use **Run all tests** on the web page. There are 20 deterministic reference checks, including standard Beta density values, analytical Bernoulli variance, Bayes' theorem, the base-rate effect and seeded reproducibility.

The checks cover known identities and implementations; they do not constitute formal proofs of LLN/CLT or universal correctness of every floating-point calculation.

## Academic and computational notes

- The pseudorandom generator is deterministic and **not cryptographically secure**.
- Results are calculated dynamically in JavaScript. No experiment results are hard-coded.
- The `Beta` chart evaluates densities over `0 < θ < 1` using a Lanczos log-gamma implementation for numerical stability.
- The default parameter choices keep browser execution fast, reproducible and suited to classroom demonstrations.
- All security examples use hypothetical rates; the page makes no operational claim about real intrusion-detection performance.

## References

- Billingsley, *Probability and Measure*, 3rd ed., Wiley (1995), convergence and limit theorems.
- Casella & Berger, *Statistical Inference*, 2nd ed., Duxbury (2002), conditional distributions and Bayesian inference.
- OpenStax, *Introductory Statistics*, https://openstax.org/details/books/introductory-statistics-2e (probability and sampling concepts).
