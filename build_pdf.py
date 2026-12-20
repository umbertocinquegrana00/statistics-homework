from pathlib import Path
import json,math
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak, KeepTogether
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER,TA_JUSTIFY
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
R=Path(__file__).parent
p=R/'Statistical_Anomaly_Detection_Revised.pdf';d=json.loads((R/'summary.json').read_text());raw=d['models']['raw'];log=d['models']['log1p'];count=d['counts'];sense=json.loads((R/'threshold_sensitivity.json').read_text())
for name,file in [('DejaVu','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'),('DejaVuBold','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')]:pdfmetrics.registerFont(TTFont(name,file))
navy=colors.HexColor('#12243f');cyan=colors.HexColor('#157d83');gray=colors.HexColor('#455369');pale=colors.HexColor('#edf3f7')
styles={
 'cover':ParagraphStyle('cover',fontName='DejaVuBold',fontSize=22,leading=29,textColor=navy,spaceAfter=12),
 'h':ParagraphStyle('h',fontName='DejaVuBold',fontSize=16,leading=21,textColor=navy,spaceAfter=13),
 'sh':ParagraphStyle('sh',fontName='DejaVuBold',fontSize=10.4,leading=15,textColor=cyan,spaceBefore=9,spaceAfter=5),
 'body':ParagraphStyle('body',fontName='DejaVu',fontSize=9.0,leading=14.9,textColor=navy,spaceAfter=9,alignment=TA_JUSTIFY),
 'sm':ParagraphStyle('sm',fontName='DejaVu',fontSize=8.2,leading=12.8,textColor=gray,spaceAfter=7),
 'caption':ParagraphStyle('caption',fontName='DejaVu',fontSize=7.7,leading=11.4,textColor=gray,spaceAfter=8),
 'eq':ParagraphStyle('eq',fontName='DejaVu',fontSize=10.1,leading=18,textColor=navy,spaceBefore=7,spaceAfter=9,leftIndent=22),
 'label':ParagraphStyle('label',fontName='DejaVuBold',fontSize=8,leading=12,textColor=cyan,spaceAfter=8),
 'center':ParagraphStyle('center',fontName='DejaVu',fontSize=10,leading=16,alignment=TA_CENTER),
}
P=lambda t,style='body':Paragraph(t,styles[style])
S=lambda n=7:Spacer(1,n)
story=[]
def add(*elems):story.extend(elems)
def section(title):add(P(title,'h'))
def sub(title):add(P(title,'sh'))
def page():add(PageBreak())
def par(*paras):
 for x in paras:add(P(x))
def eq(s):add(P(s,'eq'))
def table(rows,widths=None):
 t=Table([[P(str(x),'sm') for x in row] for row in rows],colWidths=widths,repeatRows=1,hAlign='LEFT')
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),pale),('VALIGN',(0,0),(-1,-1),'TOP'),('LINEBELOW',(0,0),(-1,0),0.8,cyan),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#f6f9fc')]),('BOTTOMPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),7),('LEFTPADDING',(0,0),(-1,-1),7)]));add(t,S(9))
def figure(name,wd=163*mm):
 from PIL import Image as PIL
 x=R/name;im=PIL.open(x);w,h=im.size
 add(Image(str(x),width=wd,height=wd*h/w),S(3))
def page_deco(canvas,doc):
 canvas.saveState();w,h=A4;canvas.setStrokeColor(colors.HexColor('#dce5eb'));canvas.line(20*mm,18*mm,w-20*mm,18*mm);canvas.setFont('DejaVu',7.4);canvas.setFillColor(gray);canvas.drawString(20*mm,13*mm,'STATISTICS FOR CYBERSECURITY  /  OFFICIAL TRAIN/TEST EVALUATION');canvas.drawRightString(w-20*mm,13*mm,f'{doc.page} / 10');canvas.restoreState()

# 1
add(S(43),P('STATISTICS FOR CYBERSECURITY  /  RESEARCH THESIS','label'),S(18),P('Statistical Anomaly Detection in Network Traffic','cover'),P('From Online Estimation to Intrusion Detection','h'),S(18),P('An empirical study of Welford’s algorithm, standardized anomaly scores and network-flow alert thresholds.','body'),S(14))
table([['DOCUMENT STATUS','DATA PROVENANCE','IMPLEMENTATION'],['Official distinct train/test partition evaluation','UNSW-NB15: 175,341 training / 82,332 testing','Python analysis + standalone HTML dashboard']],[51*mm,62*mm,51*mm])
sub('Abstract')
par('This study evaluates whether simple, interpretable statistical estimators can detect unusual network traffic. Four numerical features of UNSW-NB15 network flows are summarized with Welford’s one-pass mean and sample variance. For each flow, a maximum absolute z-score is compared to a threshold calibrated on separate benign validation traffic. Both untransformed features and the log(1+x) transformation are investigated.','The source archive contains both official-size dataset partitions, but their filenames are swapped. After verifying and assigning the 175,341-row partition to training and the 82,332-row partition to testing, the empirical 99th-percentile benign validation threshold yields attack recall of 3.19% for raw features and 1.04% for log-transformed features. Both results demonstrate the limitations of marginal anomaly scoring.')
sub('Scope and contribution')
par('The original contribution is a documented, reproducible pipeline with verified data provenance, numerical comparison of online and batch estimation, threshold calibration on held-out benign training records, evaluation on an independent test partition, and a standalone interactive threshold dashboard.')
page()
# 2
section('1. Introduction and research question')
par('Intrusion detection systems (IDS) monitor host or network activity for signs of abuse. Signature-based detection matches known patterns, while anomaly-based detection compares behavior against a model of normal activity. A deviation may reflect a cyberattack, but can also originate from legitimate configuration changes, rare applications or measurement noise [1, 2]. The difference between an unusual observation and a malicious observation is central to this study.','Many modern approaches rely on complex learned decision functions. The approach considered here is intentionally modest: a fixed set of descriptive numerical statistics and a transparent score. This is appropriate for a short academic study because each mathematical operation can be derived, tested and interpreted. It is not expected to compete with trained intrusion-classification systems.')
sub('Research question and hypotheses')
par('<b>Research question.</b> Can a one-pass benign traffic reference model and a fixed false-alarm calibration rule provide useful detection of attack-labeled network flows?','<b>H1.</b> Welford’s algorithm produces numerical moments equivalent to a conventional batch computation, aside from floating-point rounding. <b>H2.</b> The transformation log(1+x) materially changes the score distribution because the raw network features are right-skewed. <b>H3.</b> A low threshold exceedance rate on benign validation traffic does not necessarily imply good detection recall on attack traffic.')
sub('Why this matters in operational cybersecurity')
par('In a real security operations center, false alerts consume analyst time and can conceal truly important events. An alert rule can be mathematically valid and still be operationally poor if attacks are not outliers on the chosen features. An IDS must therefore be evaluated with attack recall, false positive rate and precision jointly, rather than by a single headline accuracy figure [1, 5].','The approach here uses flow-level observations. The labels identify whether the dataset marks a record as attack-related; the procedure does not reconstruct incidents, attribute adversaries or infer attack causality from a single z-score. It is a transparent baseline for further research.')
page()
# 3
section('2. Dataset provenance and integrity')
par('UNSW-NB15 is a network intrusion detection dataset created in the UNSW Canberra Cyber Range. Its documentation describes both legitimate traffic and synthetic attack behaviors, including nine attack families. The official partition contains 175,341 records for training and 82,332 for testing [4, 6, 7]. The partition examined in this study has 45 columns, including a binary label and an attack category.')
sub('Verified partition recovery')
par('The first two uploaded inputs were identical copies of the 82,332-row test set, as demonstrated by matching row counts and SHA-256 digests. They were <b>rejected as a training/test pair</b> to prevent leakage. A later source archive contained two distinct, official-size partitions, although their filenames were inverted. The 175,341-row member was assigned to training and the 82,332-row member to testing according to their contents, not their names.')
par('<b>Final evaluated inputs.</b> Training SHA-256: bec7dd5ec88dc2a0ccc7a07879d338395ed7421750f675fd0339e07dfe0648fa. Test SHA-256: 734fe6642edf758f7c94d7d9149426b49d202fe8e7bf0bef47392489c3c0a559. Distinct digests and verified class counts support the final partition mapping. All empirical results in this thesis are computed from this corrected <b>training/test evaluation</b>, not the superseded exploratory pilot.')
sub('Four numerical features')
table([['Name','Interpretation','Reason for inclusion'],['dur','Flow duration','Duration anomalies and very brief connections'],['sbytes','Source bytes','Unusually large or small source transmissions'],['spkts','Source packets','Unusual source packet counts'],['rate','Packets per second','Extremely high or low activity intensity']],[21*mm,48*mm,95*mm])
par('These variables are nonnegative in the inspected data, making log(1+x) well-defined. Including only four variables makes the mathematical logic inspectable, but may discard information that is crucial for identifying attacks, such as protocol, state, service and time-dependent behavior.')
page()
# 4
section('3. Mathematical foundations: Welford')
par('Suppose benign samples x1, ..., xn are observed sequentially. A direct variance formula subtracting a squared mean from a second raw moment can suffer cancellation when the scale of the observations is large. Welford’s recurrence updates the mean and the corrected sum of squared deviations without storing the preceding samples [3].')
sub('Online mean')
eq('mu_n = mu_(n−1) + (x_n − mu_(n−1)) / n')
par('To derive this, write n mu_n = (n−1) mu_(n−1) + x_n, subtract n mu_(n−1) from both sides, and divide by n. The result is exact in real arithmetic.')
sub('Corrected sum of squares')
eq('delta = x_n − mu_(n−1) ;   mu_n = mu_(n−1) + delta/n')
eq('M2_n = M2_(n−1) + delta · (x_n − mu_n)')
par('For proof, note that x_i − mu_n = (x_i − mu_(n−1)) − delta/n for i &lt; n. Expanding the first n−1 centered squares, the cross-term vanishes because their deviations sum to zero. The change in their total is (n−1)delta²/n². The new observation contributes delta²(n−1)²/n². The sum equals delta²(n−1)/n, which is exactly delta (x_n−mu_n).')
eq('s²_n = M2_n / (n−1), for n ≥ 2')
sub('Validation and interpretation')
par('For each of four features, the implementation computes Welford statistics on benign fitting data and independently computes ordinary batch means and sample standard deviations. Automated assertions verify numerical agreement within tight floating-point tolerances. The resulting moments are then <b>frozen</b> before validation and testing; blindly updating them on possibly hostile observations could contaminate the normal baseline.')
figure('fig_welford_convergence.png',140*mm)
add(P('<b>Figure 1.</b> Online estimates for log(1 + source bytes) on benign fitting records, compared with complete-fitting-set batch moments.','caption'))
page()
# 5
section('4. Anomaly score and statistical assumptions')
par('The experiment evaluates two feature transformations: g(x)=x (raw measurements) and g(x)=log(1+x). The log form compresses heavy right tails in nonnegative traffic quantities; it does not make the variables Gaussian, nor does it remove inter-feature dependence. Each transformed feature is standardized against benign fitting statistics.')
eq('z_j(x) = [g(x_j) − mu_j] / s_j')
eq('A(x) = max over j∈{1,...,4} of |z_j(x)|')
eq('Alert(x) = 1 if A(x) &gt; tau; else 0')
sub('Interpreting the score')
par('The maximum absolute z-score detects deviations from any one of the four marginal reference distributions. It is not a multivariate probability or a calibrated p-value; correlations among features are not modeled. Because of skewness, a conventional three-standard-deviation rule is not automatically associated with a Gaussian tail probability. For this reason, thresholds are selected empirically using separate benign validation scores.')
sub('Validation quantile')
par('Let A1, ..., Am denote benign validation scores, sorted in increasing order. The threshold is defined as the empirical 0.99 quantile according to NumPy’s default linear interpolation convention. A test observation is flagged only for A(x) &gt; tau. Ties at the cutoff can make the observed false positive fraction differ from exactly 1%.')
sub('The meaning of accuracy in anomaly detection')
par('The sensitivity or recall of an alarm rule is TP/(TP+FN). Its false positive rate is FP/(FP+TN). Precision is TP/(TP+FP) and F1 is the harmonic mean of precision and recall. Precision depends on attack prevalence: a classifier tested on an artificially balanced sample will generally have a different precision in production [5]. These quantities must be interpreted together.')
page()
# 6
section('5. Experimental protocol')
par('A reproducible NumPy random generator is initialized with seed 20261220. The 175,341-row training partition and 82,332-row testing partition are distinct files. Benign training flows alone are randomly divided into fitting and validation roles; all 82,332 test flows remain untouched until evaluation.')
table([['Study role','Number of rows','How it is used'],['Benign fitting set',f"{count['normal_train']:,}",'Estimates Welford means and variances'],['Benign validation',f"{count['normal_val']:,}",'Calibrates the score threshold (99th percentile)'],['Benign official test',f"{count['test_normal']:,}",'Measures false alerts on the independent test'],['Attack official test',f"{count['test_attack']:,}",'Measures recall on the independent test']],[47*mm,32*mm,85*mm])
sub('Step-by-step procedure')
par('<b>1.</b> Validate required columns, binary labels, finite values and nonnegative feature values. <b>2.</b> Detect identical source files using SHA-256 and explicitly reject this configuration in the official two-file evaluation mode. <b>3.</b> Select only benign flows from the training partition. <b>4.</b> Divide these flows into fitting (80%) and validation (20%), leaving the official test partition intact.','<b>5.</b> Fit four independent Welford moment estimators on benign fitting rows only. <b>6.</b> Compute scores on the benign validation data, choose the 99th-percentile cutoff, and freeze the threshold. <b>7.</b> Classify each independent test row once. <b>8.</b> Report the confusion matrix and precision, recall, FPR and F1 without selecting the final operating point on the test labels.')
sub('Interpretation of the evaluation')
par('The evaluation uses the designated independent train/test partitions, but cannot demonstrate deployment-time generalization: records may be related, duplicated in feature space or affected by temporal and host-specific dependencies. The fitted normal reference is derived only from labeled benign training records, and the test labels are used solely to calculate performance.')
page()
# 7
section('6. Empirical results')
par('Both transformations are evaluated on the independent <b>82,332-row test partition</b> (37,000 normal; 45,332 attack). The thresholds are calibrated exclusively using 11,200 benign validation flows, held out from the 175,341-row training partition.')
table([['Metric','Raw features','log(1+x) features'],['Validation threshold',f"{raw['threshold_99']:.4f}",f"{log['threshold_99']:.4f}"],['True positives',f"{raw['test_at_99']['TP']:,}",f"{log['test_at_99']['TP']:,}"],['False positives',f"{raw['test_at_99']['FP']:,}",f"{log['test_at_99']['FP']:,}"],['True negatives',f"{raw['test_at_99']['TN']:,}",f"{log['test_at_99']['TN']:,}"],['False negatives',f"{raw['test_at_99']['FN']:,}",f"{log['test_at_99']['FN']:,}"],['Precision',f"{100*raw['test_at_99']['precision']:.2f}%",f"{100*log['test_at_99']['precision']:.2f}%"],['Attack recall',f"{100*raw['test_at_99']['recall']:.2f}%",f"{100*log['test_at_99']['recall']:.2f}%"],['False positive rate',f"{100*raw['test_at_99']['FPR']:.2f}%",f"{100*log['test_at_99']['FPR']:.2f}%"],['F1-score',f"{100*raw['test_at_99']['F1']:.2f}%",f"{100*log['test_at_99']['F1']:.2f}%"]],[53*mm,55*mm,56*mm])
sub('What the numbers show')
par('Both variants have <b>very low attack recall</b>: 3.19% with raw features, and 1.04% after log(1+x). Precision is 74.32% and 67.05%, respectively, but few total alerts are emitted. This does not imply useful attack detection: the method misses 43,888 attacks with raw features and 44,860 with log-transformed features. The false positive rate on the test partition is 1.35% and 0.63%, respectively.')
par('The change from raw measurements to log-transformed features alters the fitted moments and selected cutoff, but it does not resolve the central deficiency of this simple four-feature anomaly score.')
page()
# 8
section('7. Visual analysis of the experiment')
figure('fig_features.png',150*mm)
add(P('<b>Figure 2.</b> Transformed feature distributions of normal and attack-labeled observations on the independent test partition. The distributions have substantial overlap; clipping is for visualization only.','caption'))
figure('fig_tradeoff.png',137*mm)
add(P('<b>Figure 3.</b> Trade-off between attack recall and false positive rate as the decision threshold varies. This curve is for interpretation on the independent test set; test labels are <b>not</b> used to tune the preselected threshold.','caption'))
page()
# 9
section('8. Discussion, threats to validity and future work')
sub('Why detection recall is low')
par('An attack may be unusual because of protocol, communication pattern, state, destination, sequence of events or combinations of features, without being extreme in any single variable. The score A(x)=max |z_j| ignores such context. Some benign flows are also extremely large or short, making a strict reference threshold insufficient for separating malicious and normal traffic. Consequently, the observed negative result is consistent with the known limits of univariate anomaly modeling [1].')
sub('Threshold sensitivity: a validation-based alternative')
par('As a pre-specified sensitivity analysis, we also apply the 95th-percentile benign validation threshold; neither the model nor either threshold is optimized using test labels. Relaxing the rule increases attack recall but also increases the rate of benign alerts. The 99th-percentile rule remains the primary reported operating point.')
table([['Feature scale / validation cutoff','Attack recall','False positive rate'],['Raw / 95th percentile',f"{100*sense['raw']['0.95']['recall']:.2f}%",f"{100*sense['raw']['0.95']['fpr']:.2f}%"],['Raw / 99th percentile',f"{100*sense['raw']['0.99']['recall']:.2f}%",f"{100*sense['raw']['0.99']['fpr']:.2f}%"],['Log / 95th percentile',f"{100*sense['log1p']['0.95']['recall']:.2f}%",f"{100*sense['log1p']['0.95']['fpr']:.2f}%"],['Log / 99th percentile',f"{100*sense['log1p']['0.99']['recall']:.2f}%",f"{100*sense['log1p']['0.99']['fpr']:.2f}%"]],[81*mm,41*mm,42*mm])
sub('Design limitations')
par('<b>Data provenance.</b> The public archive includes both designated partitions but their training/testing filenames were inverted; the partition mapping was corrected by verified row counts and class counts. <b>Split structure.</b> The fixed train/test partitions may contain related flows, and their independence does not guarantee transfer to temporally or geographically distinct operational traffic. <b>Class prevalence.</b> The test contains 37,000 benign and 45,332 malicious flows; that prevalence is determined by the benchmark rather than deployment traffic. <b>Feature scope.</b> Only four numeric marginals are used. <b>Calibration.</b> The 99th percentile is a design choice, not a universal optimal operating point.')
sub('Next experimental improvements')
par('Future work could test protocol-conditioned baselines, robust median/MAD scores, covariance-aware anomalies and alert persistence, retaining strictly separated training, validation and testing. Such methods require independent evaluation and must not be presented as demonstrated results.')
sub('Practical significance')
par('The main practical lesson is not that online statistics are useless. Welford provides a sound, memory-efficient reference estimator, but estimation accuracy and intrusion-detection utility are distinct. A mathematically correct summary of normal traffic does not automatically produce a discriminative attack signal.')
page()
#10
section('9. Conclusion and reproducibility')
par('The mathematical result and the cybersecurity result must be distinguished. <b>Welford gives numerically consistent one-pass estimates</b> of benign means and variances, allowing bounded-memory baseline construction. Yet <b>correct estimates alone do not ensure discriminative attack detection</b>: at the primary 99th-percentile cutoff, the max-z-score detector finds only 3.19% of attacks using raw features and 1.04% using log-transformed features. At the 95th percentile, raw-feature recall rises to 14.95% but false positives also rise to 5.51%. The study thus quantifies, rather than assumes away, the tension between alert volume and detection coverage.')
par('<b>Status:</b> the experiment is reproducible and empirically measured on the public train/test partitions. It is not a claim of operational IDS efficacy or out-of-domain generalization.')
sub('Interactive demonstration and reproduction')
par('A companion HTML dashboard provides interactive threshold exploration and the same measured evaluation data: <link href="https://umbertocinquegrana00.github.io/statistics-homework/thesis/" color="#157d83">https://umbertocinquegrana00.github.io/statistics-homework/thesis/</link>. This is the intended GitHub Pages location; publication must be verified before submission. Changing a threshold in the visualization is an <b>educational post hoc analysis</b>, not test-set model selection.')
par('Install Python with NumPy, Pandas and Matplotlib. Place the 175,341-row training and 82,332-row testing CSV files in the data directory (using the corrected filenames) and run:')
eq('python analysis/analyze.py --train data/UNSW_NB15_training-set.csv --test data/UNSW_NB15_testing-set.csv --out thesis')
par('The script verifies the two datasets have different SHA-256 hashes, compares Welford moments with batch calculations, saves summary tables and exports per-flow scores to JSON for the standalone HTML dashboard.')
sub('References (IEEE-style)')
refs=[
'[1] V. Chandola, A. Banerjee, and V. Kumar, “Anomaly Detection: A Survey,” ACM Comput. Surv., vol. 41, no. 3, Art. 15, 2009. doi:10.1145/1541880.1541882.',
'[2] K. Scarfone and P. Mell, Guide to Intrusion Detection and Prevention Systems (IDPS), NIST SP 800-94, 2007. doi:10.6028/NIST.SP.800-94.',
'[3] B. P. Welford, “Note on a Method for Calculating Corrected Sums of Squares and Products,” Technometrics, vol. 4, no. 3, pp. 419–420, 1962. doi:10.1080/00401706.1962.10490022.',
'[4] N. Moustafa and J. Slay, “The Evaluation of Network Anomaly Detection Systems: Statistical Analysis of the UNSW-NB15 Data Set and the Comparison with the KDD99 Data Set,” Inf. Security J., vol. 25, no. 1–3, pp. 18–31, 2016. doi:10.1080/19393555.2015.1125974.',
'[5] T. Saito and M. Rehmsmeier, “The Precision-Recall Plot Is More Informative than the ROC Plot When Evaluating Binary Classifiers on Imbalanced Datasets,” PLOS ONE, vol. 10, no. 3, e0118432, 2015. doi:10.1371/journal.pone.0118432.',
'[6] N. Moustafa and J. Slay, “UNSW-NB15: a comprehensive data set for network intrusion detection systems,” Proc. MilCIS, 2015.',
'[7] UNSW Canberra Cyber, “The UNSW-NB15 Dataset,” official project documentation, https://research.unsw.edu.au/projects/unsw-nb15-dataset.'
]
for x in refs:add(P(x,'sm'))

doc=SimpleDocTemplate(str(p),pagesize=A4,rightMargin=21*mm,leftMargin=21*mm,topMargin=23*mm,bottomMargin=24*mm,title='Statistical Anomaly Detection in Network Traffic — Independent Train/Test Evaluation',author='Statistics for Cybersecurity')
doc.build(story,onFirstPage=page_deco,onLaterPages=page_deco)
print(p)
