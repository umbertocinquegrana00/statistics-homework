# Homework 8 — Correlation, Regression and Independence

Interactive statistics homework for *Statistics for Cybersecurity*. Pure HTML, CSS, SVG and vanilla JavaScript; no external services, build tools, frameworks or third-party libraries.

## Homework requirements

- Explain Pearson correlation and its relationship with least-squares regression.
- Derive the intercept and slope for the regression of Y on X and for X on Y.
- Load or enter any paired numerical dataset, compute both regressions, and visualize them.
- Verify the identity `b_Y|X · b_X|Y = r²`. **For negative correlation, the correct identity is `r = sign(b_Y|X) √(b_Y|X · b_X|Y)`**, not `r = √(product)` without the sign.
- Prove that independence implies zero covariance, hence zero correlation when both variances are finite and strictly positive.
- Show that the converse fails via `X ∈ {-1,0,1}` uniform and `Y=X²`.

## Usage

Open `index.html` directly in a browser or publish this folder as `homework-8/` inside the existing GitHub Pages repository. Paste one `x,y` pair per line, optionally prefaced by `x,y`, then click **Fit regression lines**. Use the preset buttons for positive, negative, nonlinear and degenerate examples. The graph shows both regressions in the usual X-horizontal/Y-vertical axes; the X-on-Y line is rearranged for display, and is vertical if its slope d=0.

Run **Run all tests** to check the code. The table and chart are computed from the supplied dataset; no precalculated results are substituted for the selected data.

## Core equations

Let `Sxx=Σ(xᵢ−x̄)²`, `Syy=Σ(yᵢ−ȳ)²`, `Sxy=Σ(xᵢ−x̄)(yᵢ−ȳ)`.

- `r = Sxy / √(Sxx Syy)`
- `Y on X: b=Sxy/Sxx; a=ȳ−bx̄; ŷ=a+bx`
- `X on Y: d=Sxy/Syy; c=x̄−dȳ; x̂=c+dy`
- `bd=r²`; `r=sign(b)√(bd)` if `b ≠ 0`; when `b=d=0`, `r=0`.

These quantities are undefined where their denominator is zero; constant inputs are handled without numerical division by zero.

## Mathematical notes

Independence of X and Y, together with finite second moments, implies `E[XY]=E[X]E[Y]`; thus `Cov(X,Y)=0`. Correlation is then zero if both variances are positive. Independence is a population property; a finite sample of independent observations can have nonzero sample correlation. Conversely, uncorrelated variables need not be independent.

OLS regression describes linear association, not causation. The two regressions generally are not inverse lines. This dashboard uses the conventional regression **with an intercept**.

## Validation

The page includes 18 automatic checks covering perfect positive/negative relationships, coefficients, residual orthogonality, the signed geometric-mean identity, a nonlinear uncorrelated counterexample, constant-variable edge cases and input validation. All tests operate on independently defined example datasets.

## Deploy

Upload `index.html`, `styles.css`, `script.js` and `README.md` into `statistics-homework/homework-8/` on GitHub. Then open:

`https://umbertocinquegrana00.github.io/statistics-homework/homework-8/`

This does not change any previously published homework paths.
