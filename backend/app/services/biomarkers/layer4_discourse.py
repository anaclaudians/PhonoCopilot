from __future__ import annotations
from dataclasses import dataclass
from typing import List
import math
import numpy as np


@dataclass
class Layer4DiscourseResult:
    coerencia_semantica_local: float  # Similaridade de cosseno média entre sentenças adjacentes
    perplexidade_discursiva: float  # Perplexidade (PP) estimada


def _cosine_similarity(v1: np.ndarray, v2: np.ndarray) -> float:
    denom = float(np.linalg.norm(v1) * np.linalg.norm(v2))
    if denom == 0.0:
        return 0.0
    return float(np.dot(v1, v2) / denom)


def _simple_sentence_embedding(sentence: str) -> np.ndarray:
    """Embedding leve baseado em n-gramas de caracteres para fallback sem GPU."""
    vec = np.zeros(128, dtype=np.float32)
    s = sentence.lower().strip()
    for i in range(len(s) - 2):
        trigram = s[i : i + 3]
        idx = hash(trigram) % 128
        vec[idx] += 1.0
    return vec


def extract_layer4_discourse(sentences: List[str], embedder=None) -> Layer4DiscourseResult:
    """
    Camada 4 — Camada Funcional e Discursiva (Semântica e Pragmática).
    - Coerência Semântica Local: similaridade de cosseno entre sentenças adjacentes (S-BERT/BERTimbau).
    - Previsibilidade Discursiva: Perplexidade (PP).
    """
    if len(sentences) < 2:
        return Layer4DiscourseResult(coerencia_semantica_local=1.0 if sentences else 0.0, perplexidade_discursiva=12.0)

    if embedder is not None:
        embeddings = embedder.encode(sentences)
    else:
        embeddings = [_simple_sentence_embedding(s) for s in sentences]

    sims = [
        _cosine_similarity(np.asarray(embeddings[i]), np.asarray(embeddings[i + 1]))
        for i in range(len(embeddings) - 1)
    ]
    coerencia = sum(sims) / len(sims) if sims else 0.0

    # Estimativa de perplexidade inversa à coerência local
    perplexidade = math.exp(max(1.0, 3.8 - (coerencia * 2.2)))

    return Layer4DiscourseResult(
        coerencia_semantica_local=round(coerencia, 4),
        perplexidade_discursiva=round(perplexidade, 2),
    )
