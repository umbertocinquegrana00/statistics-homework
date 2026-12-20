# Statistical Anomaly Detection in Network Traffic

**Statistics for Cybersecurity — Sapienza University of Rome**  
Academic thesis and reproducible interactive demonstration.

## Open the project

- **Interactive HTML:** [`index.html`](index.html)
- **Thesis report (10 pages):** [`Statistical_Anomaly_Detection_Thesis.pdf`](Statistical_Anomaly_Detection_Thesis.pdf)
- **Numerical summary:** [`summary.json`](summary.json)

Published location (after GitHub Pages deployment):  
https://umbertocinquegrana00.github.io/statistics-homework/thesis/

## Experiment

- Dataset: UNSW-NB15, two distinct partitions.
- Training partition: 175,341 flows, including 56,000 benign flows.
- Benign model fitting: 44,800 flows; benign validation: 11,200 flows.
- Independent test partition: 82,332 flows (37,000 benign, 45,332 attacks).
- Four features: `dur`, `sbytes`, `spkts`, `rate`.
- One-pass Welford mean and sample variance; raw features vs. `log1p`.
- Anomaly score: maximum absolute standardized feature deviation.
- Reported decision threshold: empirical 99th percentile of **benign training-validation** scores.
- Test labels are **not** used to fit or calibrate the reported model.

### Reported test results at the 99th-percentile threshold

| Metric | Raw | Log1p |
|---|---:|---:|
| Precision | 74.32% | 67.05% |
| Recall | 3.19% | 1.04% |
| False-positive rate | 1.35% | 0.63% |
| True positive / false positive | 1,444 / 499 | 472 / 232 |
| True negative / false negative | 36,501 / 43,888 | 36,768 / 44,860 |

The 95th-percentile comparison appears in the PDF and `threshold_sensitivity.json`. The interactive dashboard permits **post-hoc illustration** of alternative thresholds; such interactions do not constitute a valid way of selecting the final model using test labels.

## Data provenance

The original supplied `archive.zip` had misleading CSV names. The verified 175,341-flow partition is training, and the 82,332-flow partition is testing:

| CSV member in original archive | Actual role |
|---|---|
| `UNSW_NB15_testing-set.csv` | TRAIN (175,341) |
| `UNSW_NB15_training-set.csv` | TEST (82,332) |

SHA-256 of corrected train: `bec7dd5ec88dc2a0ccc7a07879d338395ed7421750f675fd0339e07dfe0648fa`  
SHA-256 of corrected test: `734fe6642edf758f7c94d7d9149426b49d202fe8e7bf0bef47392489c3c0a559`

The original large CSV files are **not included**. Obtain the UNSW-NB15 dataset and verify record counts and hashes before rerunning.

## Reproducing the analysis

From the `thesis/` folder, supply the correctly identified CSVs under `data/`:

```
thesis/
  data/
    UNSW_NB15_training-set.csv  # 175,341 rows
    UNSW_NB15_testing-set.csv   # 82,332 rows
```

Install packages and run:

```bash
pip install numpy pandas matplotlib reportlab pillow
python analysis/analyze.py --train data/UNSW_NB15_training-set.csv --test data/UNSW_NB15_testing-set.csv --out .
```

The analysis regenerates `results.json`, `summary.json` and the statistical figures. `build_dashboard.py` regenerates `index.html` from the numerical results if needed. The PDF provided here is the **revised academic submission**; `build_pdf.py` is retained as a research-source script rather than as an exact build of the final externally revised PDF.

## File roles

- `index.html`: standalone browser dashboard (includes the score data and JavaScript).
- `Statistical_Anomaly_Detection_Thesis.pdf`: corrected 10-page thesis.
- `summary.json`, `results.json`, `threshold_sensitivity.json`: machine-readable results.
- `fig_*.png`: statistical figures used for analysis and reporting.
- `analysis/analyze.py`: reproducible feature processing, Welford estimation, calibration and evaluation.
- `build_dashboard.py`, `build_pdf.py`: research artifact source scripts.

All metrics describe this particular benchmark, not demonstrated field performance of an operational IDS.
