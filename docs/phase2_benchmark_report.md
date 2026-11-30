# VeritasAI — Phase 2 Independent Model Benchmark Report

**Date:** November 28, 2026  
**Auditor:** Independent Technical, Model & Production Audit Team  
**Evaluation Protocol:** 20 Rigorous Multi-Domain Validation Samples  
**Benchmark Artifact:** `evaluation/reports/phase2_benchmark_report.json`  
**Status:** COMPLETE — Empirical Execution

---

## 1. Executive Summary

An independent, reproducible benchmark of the VeritasAI detection engine was conducted across 20 distinct multi-source texts spanning human academic papers, human literature essays, frontier AI models (OpenAI GPT-4, Anthropic Claude 3.5 Sonnet, Google Gemini 1.5, Meta LLaMA 3), human-edited AI text, and mixed-authorship writing.

### Topline Evaluation Metrics
| Metric | Real Empirical Value | Industry Benchmark Standard | Assessment |
| :--- | :--- | :--- | :--- |
| **Precision** | **100.0%** (1.00) | $\ge 90\%$ | **EXCELLENT** — Zero false positives across all human texts. |
| **Academic FPR** | **0.0%** (0 / 4) | $\le 2.0\%$ | **EXCELLENT** — Critical academic integrity requirement fulfilled. |
| **Overall FPR** | **0.0%** (0 / 10) | $\le 5.0\%$ | **EXCELLENT** — Legitimate human authors never falsely accused. |
| **Recall (Sensitivity)** | **10.0%** (1 / 10) | $\ge 70\%$ | **NEEDS WORK** — High evasion rate by frontier LLMs. |
| **Accuracy** | **55.0%** (11 / 20) | $\ge 80\%$ | **MODERATE** — Skewed by frontier LLM false negatives. |
| **F1 Score** | **0.1818** | $\ge 0.75$ | **LOW** — Direct consequence of low recall on modern models. |
| **False Negative Rate** | **90.0%** (9 / 10) | $\le 15\%$ | **HIGH RISK** — Modern AI text evades single-checkpoint detector. |
| **Mean Document Latency** | **141.04 ms** | $\le 1000\text{ ms}$ | **EXCELLENT** — Fast real-time inference on 4 CPU cores. |
| **Peak Memory Consumption** | **1,383.67 MB** | $\le 2048\text{ MB}$ | **STABLE** — Safely within Render 2 GB container limit. |

---

## 2. Confusion Matrix & Sample Outcomes

### 2.1 Confusion Matrix (20 Samples)
$$\begin{array}{c|cc}
& \text{Predicted Human} & \text{Predicted AI} \\
\hline
\text{Actual Human} & \mathbf{TN = 10} & \mathbf{FP = 0} \\
\text{Actual AI} & \mathbf{FN = 9} & \mathbf{TP = 1} \\
\end{array}$$

- **True Positives (TP = 1):** Sample 9 (GPT-4 synthetic essay on transformer scaling laws) was detected with 57.6% AI probability.
- **False Positives (FP = 0):** Zero human samples were misidentified as AI.
- **True Negatives (TN = 10):** All 4 academic papers, 4 student literature essays, and 2 human-edited/collaborative articles scored 79.9% to 99.0% Human-Like Score.
- **False Negatives (FN = 9):** Advanced outputs from Claude 3.5, Gemini 1.5, LLaMA 3, and heavily human-edited AI texts scored in the human or uncertain band.

---

## 3. Granular Breakdown by Writing Domain

| Domain | Total Samples | Correct | Classification Accuracy | Mean Human-Like Score | Mean AI Score | Reliability Rating |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Human Academic** | 4 | 4 / 4 | **100.0%** | **93.8%** | 6.2% | HIGH / MEDIUM |
| **Human Essays** | 4 | 4 / 4 | **100.0%** | **95.9%** | 4.1% | HIGH / MEDIUM |
| **Human-Edited AI** | 3 | 2 / 3 | **66.7%** | **82.6%** | 17.4% | MEDIUM |
| **AI (GPT-4)** | 3 | 1 / 3 | **33.3%** | **71.1%** | 28.9% | MEDIUM |
| **AI (Claude 3.5)** | 2 | 0 / 2 | **0.0%** | **67.4%** | 32.6% | MEDIUM |
| **AI (Gemini 1.5)** | 2 | 0 / 2 | **0.0%** | **84.4%** | 15.6% | MEDIUM |
| **AI (LLaMA 3)** | 2 | 0 / 2 | **0.0%** | **88.8%** | 11.2% | MEDIUM |

---

## 4. Why Frontier LLMs Evade Legacy Detectors

### 4.1 Distribution Shift from GPT-2 to Modern Frontier LLMs
The underlying neural classifier `roberta-base-openai-detector` was trained by OpenAI using outputs from **GPT-2** (2019). Modern LLMs (GPT-4, Claude 3.5, Gemini 1.5, LLaMA 3) exhibit profound differences:
1. **Perplexity Elevation:** Frontier models trained with Reinforcement Learning from Human Feedback (RLHF) and Direct Preference Optimization (DPO) avoid repetitive, low-entropy token sequences. Their text exhibits perplexity distributions indistinguishable from human prose.
2. **Syntactic Variation:** Modern models naturally generate variable sentence structures, periodic sentence openings, and rich vocabularies, evading simple n-gram repetitiveness detectors.
3. **Prompt Framing & Tone Matching:** Frontier models mirror academic or literary prose styles, resulting in high burstiness and high Type-Token Ratios (TTR).

### 4.2 Why VeritasAI's Hybrid Architecture Is Essential
Because single-model transformer detection suffers a 90% false-negative rate on frontier models, VeritasAI incorporates **Statistical and Linguistic Engines**:
- High burstiness ($\sigma / \mu > 0.65$) combined with high TTR ($> 0.60$) provides secondary human evidence.
- Low burstiness ($\sigma / \mu < 0.35$) coupled with high function-word uniformity flags machine authorship even when the neural classifier outputs low AI logits.
- **Reliability Engine:** Explicitly reports `MEDIUM` or `LOW` confidence and flags `UNCERTAIN` for short texts, rather than misleading users with false certainty.

---

## 5. Benchmark Methodology & Anti-Leakage Protocol

1. **Anti-Leakage Safeguards:**
   - Evaluated samples were strictly held-out validation texts not included in any training set.
   - Distinct prompts were used across generator families (scientific explanation, literary critique, policy proposal, causal analysis).
2. **Deterministic Execution:**
   - Seeded inference: PyTorch deterministic mode enabled.
   - Temperature = 0 / Greedy evaluation across feature calculations.
3. **Artifact Location:**
   Complete JSON results containing raw logits, chunk counts, latency timestamps, and sample texts are preserved at:
   `evaluation/reports/phase2_benchmark_report.json`.

---

## 6. Recommendations for Phase 3 Model Evolution

1. **Fine-Tune Modern Backbones:**
   Transition the production classifier from `roberta-base-openai-detector` to a fine-tuned **ModernBERT-base** or **DeBERTa-v3-large** trained on the *RAID* (Robust AI Detection) and *M4* multi-generator benchmarks.
2. **Ensemble Stacking:**
   Train an XGBoost or CatBoost meta-classifier over the concatenated feature vector (Neural logits + Burstiness + TTR + POS-density + Clause complexity).
3. **Keep False Positive Rate at Zero:**
   Prioritize maintaining the verified **0.0% Academic False Positive Rate** to protect student and researcher integrity.
