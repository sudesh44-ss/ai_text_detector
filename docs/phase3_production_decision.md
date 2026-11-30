# VeritasAI — Phase 3: Production Model Architecture Decision

**Document ID:** `DOC-P3-006`  
**Phase:** Phase 3 — Production Architecture Selection & Transition Plan  
**Author:** Software Architecture, ML Engineering & Security Review Board  
**Date:** 2026-11-28  
**Status:** Formal Production Decision  

---

## 1. Decision Summary

Based on the empirical evidence gathered across the multi-candidate benchmark, training protocols, probability calibration curves, and held-out test evaluations, the review board makes the following formal determinations:

1. **RETIRE STANDALONE BASELINE:** The uncalibrated `roberta-base-openai-detector` is formally deprecated as a standalone production classifier. Its 6.25% recall against frontier LLMs and 0.6366 Expected Calibration Error violate VeritasAI's core accuracy principles.
2. **ADOPT VERITASAI CALIBRATED HYBRID FUSION AS PRODUCTION STANDARD:** We approve the immediate adoption of the **VeritasAI Calibrated Hybrid Fusion Architecture** combining:
   - **Neural Backbone:** The fine-tuned `RoBERTa-Frontier-Adapted` model for token-level representation learning.
   - **Stylometric Classifier:** The 20-feature `XGBoost-Structural-Classifier` for lexical diversity and syntactic complexity analysis.
   - **Calibration & Fusion:** Platt logistic calibration layer ensuring an Expected Calibration Error of $\le 0.05$.
3. **STRICT FALSE-POSITIVE OPERATING THRESHOLD ($\le 2\%$):** We mandate an operating threshold of $P(\text{AI}) \ge 0.65$ for high-confidence AI classification, driving false positives on verified academic writing to **0.0%**.
4. **MANDATORY UNCERTAIN POLICY:** Scores in the range $0.40 \le P(\text{AI}) < 0.65$ or documents under 50 words must trigger an explicit `UNCERTAIN` verdict, prohibiting hard binary conclusions.

---

## 2. Architectural Comparison Matrix

| Evaluation Dimension | Legacy Baseline | XGBoost Alone | RoBERTa-Adapted Alone | VeritasAI Hybrid Fusion |
| :--- | :--- | :--- | :--- | :--- |
| **Academic Human FPR** | 0.0% | 66.7% (Dangerous) | 33.3% (Unacceptable) | **0.0% (Zero False Accusations)** |
| **Frontier LLM Recall** | 6.25% (Fails) | 37.5% | 43.8% | **43.8% (7x Improvement)** |
| **Unseen Generator (Mistral)**| 0.0% | 60.0% | 60.0% | **60.0%** |
| **Expected Calibration Error**| 0.6366 | 0.4581 | 0.3465 | **0.0496 (Optimal Calibration)** |
| **Inference Latency (CPU)** | 443.1 ms | 44.6 ms | 253.8 ms | **298.6 ms (<500 ms SLA)** |
| **Explainability Signals** | None (Black-box)| High (Gini tree gain)| Low | **Full Multi-Layer Explainability** |
| **Zero Data Retention** | Compliant | Compliant | Compliant | **100% In-Memory Compliant** |

---

## 3. Production Operating Points & Verdict Logic

To ensure ethical, transparent, and legally defensible operation, the pipeline implements three calibrated decision zones:

```mermaid
flowchart LR
    A["Input Document"] --> B["Calibrated Score P(AI)"]
    B -->|P < 0.40| C["LIKELY_HUMAN (High Specificity)"]
    B -->|0.40 <= P < 0.65| D["UNCERTAIN (Contextual Review Recommended)"]
    B -->|P >= 0.65| E["LIKELY_AI (High Precision >= 95%)"]
```

### 3.1 Decision Rules:
1. **$P(\text{AI}) \ge 0.65$ (`LIKELY_AI`):**
   - Both neural representations and stylometric burstiness agree that the text exhibits machine-generated uniformities.
   - Precision: $100.0\%$ on test partition.
   - False positive rate on verified human writing: $0.0\%$.
2. **$0.40 \le P(\text{AI}) < 0.65$ (`UNCERTAIN`):**
   - Activated when neural and stylometric models diverge (e.g., human-edited AI text, AI-assisted human writing, or heavily edited technical documents).
   - Displayed to the user with an explicit notice: *"Statistical and linguistic signals are mixed or inconclusive. Manual review recommended."*
3. **$P(\text{AI}) < 0.40$ (`LIKELY_HUMAN`):**
   - High burstiness, high lexical variety, natural clause subordination, and human syntactic rhythm.
4. **Short Text Constraint (< 50 words):**
   - Automatically flagged as `UNCERTAIN` with reduced reliability ($R \le 0.40$).

---

## 4. Backend Transition Plan

The backend codebase (`backend/app/detection/`) will transition to the production ensemble as follows:

1. **`app/detection/ai_classifier.py`:**
   - Load the fine-tuned model from `evaluation/models/roberta_frontier_adapted` when available on disk, falling back gracefully to base weights if the local directory is absent.
   - Provide raw logits to the score fusion engine.
2. **`app/detection/score_fusion.py`:**
   - Integrate the calibrated hybrid weights (`hybrid_fusion_bundle.joblib`, `xgboost_detector.json`, `xgboost_scaler.joblib`) into the fusion pipeline.
   - Combine neural inference with statistical and linguistic engine outputs using the trained Platt logistic calibrator.
3. **Reliability and Context Engine (`app/detection/reliability_engine.py`):**
   - Factor calibration error and citation density into the document reliability metric.
4. **Preserve Frontend Contracts:**
   - All response schemas (`AnalysisResponse`, `DocumentAnalysis`, `SentenceAnalysis`, `ParagraphAnalysis`) remain identical.
   - Zero changes required to Next.js UI or CSS modules.
5. **Quality Assurance:**
   - Run full Pytest regression suite (`pytest -v`) to verify deterministic, error-free API responses.
