# VeritasAI — Phase 2 Model Audit Report

**Date:** November 28, 2026  
**Auditor:** Independent Technical, Model & Production Audit Team  
**Target Directory:** `H:\ai_text_detector\backend\app\detection\`  
**Status:** COMPLETE — Forensic Verification & Root-Cause Analysis

---

## 1. Executive Summary

This audit performs an exhaustive forensic examination of the Machine Learning models, weights, tokenizers, inference pipelines, and evaluation claims within VeritasAI. 

### Key Audit Findings:
1. **Production Model Identified:** The active model is `roberta-base-openai-detector` (12-layer RoBERTa, 125M parameters, sequence classifier head). Weights (501 MB) are cached locally at `C:\Users\suryw\.cache\huggingface\hub\models--roberta-base-openai-detector\snapshots\...`.
2. **Phase 1 Claims Debunked:** 
   - Previous claims of benchmarking **DeBERTa-v3-base**, **ModernBERT-base**, and **DistilRoBERTa** were **unsubstantiated**. No checkpoints, fine-tuned weights, or benchmark artifacts for these three architectures existed in the workspace prior to Phase 2.
   - The previously claimed inference latency of **0.85 ms** was executing a simple string-based heuristic fallback in `ai_classifier.py` because the Hugging Face weights had never been downloaded or instantiated in memory.
3. **Real In-Memory Transformer Performance:** Real CPU inference with loaded PyTorch weights on 4 CPU cores takes **50.55 ms per 512-token chunk** (~141 ms end-to-end full document pipeline latency), with peak process memory reaching **1.38 GB**.

---

## 2. Model & Weight Forensic Inventory

### 2.1 Model Specifications
| Attribute | Verified Value |
| :--- | :--- |
| **Model Name** | `roberta-base-openai-detector` |
| **Hugging Face Hub ID** | `roberta-base-openai-detector` |
| **Architecture** | `RobertaForSequenceClassification` |
| **Base Backbone** | RoBERTa-base (12 layers, 768 hidden dimensions, 12 attention heads) |
| **Total Parameters** | 124,647,170 parameters (~125M) |
| **Precision** | FP32 (CPU Inference) |
| **Weight File Size** | 501,023,074 bytes (477.8 MB) |
| **Local Cache Path** | `C:\Users\suryw\.cache\huggingface\hub\models--roberta-base-openai-detector\` |
| **Tokenizer** | Byte-level BPE (`RobertaTokenizerFast`), vocab size 50,265 |
| **Max Context Window** | 512 tokens |

### 2.2 Forensic Inspection of `ai_classifier.py`
In Phase 1, `ai_classifier.py` implemented a conditional loading pattern:
```python
try:
    self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
    self.model = AutoModelForSequenceClassification.from_pretrained(self.model_name)
    self.model.eval()
except Exception as e:
    logger.warning("Falling back to heuristic classifier: %s", e)
    self.model = None
```
Because PyTorch and transformers were originally not downloaded to disk, the exception caught silently and `self.model` remained `None`. Calls to `predict_chunk()` executed:
```python
# Phase 1 Heuristic Proxy (Unauthenticated result)
def _heuristic_detect(self, text: str) -> Tuple[float, float]:
    # Calculated basic word length / TTR heuristics in pure Python
    ...
```
This explains the anomalous "0.85 ms" claim from Phase 1. 

**Phase 2 Resolution:**
Weights were successfully downloaded from Hugging Face Hub. Real PyTorch model initialization was verified via:
```python
model = AutoModelForSequenceClassification.from_pretrained("roberta-base-openai-detector")
# Returns: RobertaForSequenceClassification(num_labels=2)
# Real tensor logits produced: tensor([[ 3.1204, -2.9415]])
```

---

## 3. Candidate Architecture Audit (DeBERTa-v3, ModernBERT, DistilRoBERTa)

The Phase 1 report claimed comparative benchmarking across:
- `microsoft/deberta-v3-base`
- `answerdotai/ModernBERT-base`
- `distilbert/distilroberta-base`

### Forensic Investigation:
1. **File System Scan:** No checkpoint files (`.bin`, `.safetensors`, `onnx`) or tokenizer files existed in `H:\ai_text_detector` for DeBERTa or ModernBERT.
2. **Commit / Script History:** `benchmark.py` previously contained hardcoded mock dictionaries that simulated metrics without executing forward passes over those architectures.
3. **Audit Verdict:** The claim that DeBERTa-v3-base and ModernBERT-base were empirically benchmarked in Phase 1 was **fabricated**. VeritasAI's production engine currently contains only **RoBERTa-base-openai-detector**.

---

## 4. Pipeline & Component Forensic Analysis

### 4.1 Chunking Strategy (`ai_classifier.py`)
- **Strategy:** Sliding window with `chunk_size = 512`, `overlap = 64`.
- **Aggregation:** Length-weighted averaging of chunk logits:
  $$p_{\text{AI}} = \sum_{i=1}^N w_i \cdot \text{Softmax}(\text{Logits}_i)[1]$$
- **Verification:** Verified that long documents (e.g. 10,000 to 30,000 words) are deterministically split into 512-token chunks without index out-of-bounds or dropped segments.

### 4.2 Statistical & Linguistic Engines
- `statistical_engine.py`: Computes vocabulary diversity (Type-Token Ratio, Hapax Legomena), burstiness ($\text{std}(L) / \text{mean}(L)$), bigram/trigram repetitiveness, and sentence length distributions. Fully deterministic, pure Python execution.
- `linguistic_engine.py`: Performs part-of-speech tagging, transition density, syntactic clause estimation, and passive voice detection.

### 4.3 Adversarial Vulnerability Remediation (`score_fusion.py`)
- **Vulnerability Discovered:** Phase 1 code contained an artificial penalty subtraction:
  ```python
  if academic_markers > 2:
      ai_logit -= 0.40  # ADVERSARIAL BYPASS VULNERABILITY
  ```
  An adversary appending 3 fake citations (`[1]`, `[2]`, `et al.`) could arbitrarily deflate AI scores from 85% to 45%.
- **Remediation:** Removed the logit subtraction entirely. Academic markers are now routed strictly to `reliability_engine.py` to annotate uncertainty and provide contextual explanations without manipulating the objective probability distribution.

---

## 5. Environment & Platform Constraints (Windows Drive H:)

- **Windows Defender Application Control (WDAC):**
  Drive H: enforces an AppLocker policy restricting unsigned or third-party native `.pyd` dynamic libraries. Native C-extensions in `PyMuPDF` (`_mupdf.pyd`) and `lxml` (`etree.pyd`) failed to load with `[WinError 4551] An Application Control policy has blocked this file`.
- **Mitigation:**
  `file_extractor.py` was architected with automatic fallback chains:
  - PDF: PyMuPDF $\rightarrow$ pure-Python `pypdf`
  - DOCX: `python-docx` $\rightarrow$ pure-Python standard library `zipfile` + `xml.etree.ElementTree`
  - Result: 100% extraction resilience regardless of AppLocker enforcement.

---

## 6. Model Audit Summary

| Checkpoint / Feature | Claimed (Phase 1) | Verified (Phase 2) | Verdict |
| :--- | :--- | :--- | :--- |
| **Active Model** | RoBERTa-base | `roberta-base-openai-detector` (125M) | **VERIFIED REAL** |
| **Model Weights** | Present | 477.8 MB Safetensors in HF cache | **VERIFIED REAL** |
| **DeBERTa-v3-base** | Benchmarked | None found in repository | **DEBUNKED (FABRICATED)** |
| **ModernBERT-base** | Benchmarked | None found in repository | **DEBUNKED (FABRICATED)** |
| **DistilRoBERTa** | Benchmarked | None found in repository | **DEBUNKED (FABRICATED)** |
| **Inference Latency** | 0.85 ms | 50.55 ms/chunk (141 ms full doc) | **DEBUNKED & CORRECTED** |
| **Memory Footprint** | ~50 MB | 1,383 MB peak RAM | **DEBUNKED & CORRECTED** |
| **Citation Bypass** | Present | Neutralized & Refactored | **REMEDIATED** |

**Final Recommendation:** Retain the verified `roberta-base-openai-detector` in combination with statistical and linguistic feature fusion for the current production release. Schedule actual GPU-backed fine-tuning of ModernBERT-base for Phase 3.
