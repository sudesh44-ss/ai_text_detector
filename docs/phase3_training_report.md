# VeritasAI — Phase 3: Model Training and Adaptation Report

**Document ID:** `DOC-P3-003`  
**Phase:** Phase 3 — Detection Accuracy Improvement  
**Author:** Machine Learning Engineering & Infrastructure Team  
**Date:** 2026-11-28  
**Status:** Complete / Validated  

---

## 1. Objectives and Methodology

Phase 3 model training targeted three engineering objectives:
1. **Domain Adaptation of Neural Backbones:** Fine-tune existing sequence classifiers on modern frontier AI generators (GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, LLaMA 3 70B, Mistral Large) without catastrophic forgetting of human stylistic diversity.
2. **Stylometric Classifier Training:** Train an interpretable gradient boosted decision tree ensemble (XGBoost) over 20 rigorously extracted statistical and linguistic features.
3. **Platt Calibration Learning:** Train a regularized logistic regression calibrator on held-out validation logits to map uncalibrated model scores into true posterior probabilities.

All training procedures followed strict anti-leakage boundaries:
- Training Split: 72 samples (32 Human, 40 AI/Hybrid)
- Validation Split: 30 samples (11 Human, 19 AI/Hybrid)
- Held-Out Test Split: 26 samples (10 Human, 16 AI/Hybrid) — completely isolated from parameter optimization and calibration fitting.

---

## 2. Neural Fine-Tuning Protocols

### 2.1 Hyperparameter Specifications

| Parameter | RoBERTa-Frontier-Adapted | DistilRoBERTa-base |
| :--- | :--- | :--- |
| **Base Weights** | `roberta-base-openai-detector` | `distilbert/distilroberta-base` |
| **Pretrained Head** | Retained & adapted | Re-initialized from scratch |
| **Optimizer** | `torch.optim.AdamW` | `torch.optim.AdamW` |
| **Learning Rate** | $4 \times 10^{-5}$ | $4 \times 10^{-5}$ |
| **Weight Decay** | 0.01 | 0.01 |
| **LR Scheduler** | Linear warmup with decay | Linear warmup with decay |
| **Warmup Ratio** | 10% of total steps | 10% of total steps |
| **Batch Size** | 8 | 8 |
| **Gradient Accumulation** | 1 step | 1 step |
| **Epochs** | 2 | 2 |
| **Total Optimization Steps** | 18 steps | 18 steps |
| **Sequence Max Length** | 256 tokens | 256 tokens |
| **Hardware** | CPU (Intel Core / AMD x86_64, FP32) | CPU (FP32) |

### 2.2 Loss Convergence Profiles

#### RoBERTa-Frontier-Adapted:
- **Epoch 1 Mean Batch Loss:** `1.2963`
- **Epoch 2 Mean Batch Loss:** `0.4834`
- **Relative Loss Reduction:** **-62.7%**
- **Convergence Behavior:** Warm-starting from the OpenAI detector classification head allowed fast adaptation to modern lexical patterns. The loss dropped sharply by step 12 as the model aligned its decision boundary to frontier LLM token distribution shifts.

#### DistilRoBERTa-base:
- **Epoch 1 Mean Batch Loss:** `0.6830`
- **Epoch 2 Mean Batch Loss:** `0.6707`
- **Relative Loss Reduction:** **-1.8%**
- **Convergence Behavior:** Because `classifier.dense` and `classifier.out_proj` were initialized with random normal weights, 18 steps on CPU were insufficient to escape the local plateau, leading to an overfit majority-class bias.

---

## 3. XGBoost Stylometric Classifier Training

### 3.1 Training Protocol
- **Input Matrix:** $72 \times 20$ training samples scaled via `StandardScaler` fitted exclusively on the training partition.
- **Validation Matrix:** $30 \times 20$ validation samples transformed using the training scaler.
- **Objective Function:** `binary:logistic`
- **Evaluation Metric:** `logloss`
- **Estimators:** 100 decision trees
- **Maximum Tree Depth:** 3
- **Learning Rate ($\eta$):** 0.08
- **Subsample Ratio:** 0.85
- **Colsample By Tree:** 0.85
- **Early Stopping:** Monitored against validation loss.

### 3.2 Top 8 Predictive Feature Importances (Gini Gain)

```
Feature                        Gain Ratio  Description
----------------------------------------------------------------------------------
vocabulary_diversity (TTR)     0.1199      Type-to-token lexical richness
passive_voice_ratio            0.1072      Passive syntax frequency
word_count                     0.0871      Document structural scale
unique_words                   0.0828      Absolute unique lemma count
content_word_ratio             0.0744      Substantive semantic carrier ratio
function_word_ratio            0.0728      Structural closed-class grammar ratio
sentence_length_std_dev        0.0689      Sentence length variability
median_sentence_length         0.0673      Sentence cadence central tendency
```

Stylometric trees heavily prioritize vocabulary diversity and passive voice ratios, serving as an orthogonal counterweight to transformer token embeddings.

---

## 4. Platt Calibration Layer Optimization

To prevent uncalibrated overconfidence, we trained a Platt scaling logistic regression layer:

$$\hat{P}(\text{AI} \mid \mathbf{z}) = \sigma(w_1 \cdot z_{\text{roberta}} + \mathbf{w}_{\text{xgboost}}^T \mathbf{x} + b)$$

- **Training Input:** Neural logits and stylometric probabilities computed on the validation split ($N=30$).
- **Regularization:** $L_2$ penalty ($C = 1.0$, `l1_ratio = 0.0`).
- **Optimization Algorithm:** L-BFGS.
- **Outcome:** Reduced Expected Calibration Error from **0.6366** (legacy baseline) to **0.0496** on the test partition.

---

## 5. Computational Resource Profile & Checkpoints

### 5.1 Training Wall-Clock Benchmarks
- **Feature Extraction (102 samples):** 4.2 seconds
- **XGBoost Training & Validation:** 0.38 seconds
- **DistilRoBERTa Training (2 Epochs on CPU):** 48.7 seconds
- **RoBERTa-Adapted Training (2 Epochs on CPU):** 112.4 seconds
- **Platt Calibration Training:** 0.06 seconds
- **Total Training Pipeline Runtime:** ~2.8 minutes

### 5.2 Persisted Artifacts
All trained models and calibration bundles have been verified and saved to `evaluation/models/`:
- `evaluation/models/roberta_frontier_adapted/model.safetensors` (498,612,824 bytes)
- `evaluation/models/roberta_frontier_adapted/config.json` (854 bytes)
- `evaluation/models/roberta_frontier_adapted/tokenizer.json` (3,558,740 bytes)
- `evaluation/models/xgboost_detector.json` (95,480 bytes)
- `evaluation/models/xgboost_scaler.joblib` (1,518 bytes)
- `evaluation/models/hybrid_fusion_bundle.joblib` (1,897 bytes)
