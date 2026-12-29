from __future__ import annotations
from dataclasses import dataclass
from typing import List, Dict, Any
import re


@dataclass
class Layer1LexicalResult:
    eme_mlu: float  # Extensão Média do Enunciado (palavras/enunciado)
    mattr: float  # Moving-Average Type-Token Ratio
    ppm: float  # Palavras por Minuto
    profundidade_sintatica: float  # Profundidade média da árvore de dependência


def compute_mattr(tokens: List[str], window_size: int = 50) -> float:
    """
    Calcula o Moving-Average Type-Token Ratio (MATTR) com janela móvel fixa k,
    invariante ao tamanho da amostra de fala.
    """
    if not tokens:
        return 0.0
    n = len(tokens)
    if n <= window_size:
        return len(set(tokens)) / n

    ttrs = []
    for i in range(n - window_size + 1):
        window = tokens[i : i + window_size]
        ttrs.append(len(set(window)) / window_size)
    return sum(ttrs) / len(ttrs)


def _estimate_dependency_depth(utterance: str, nlp=None) -> float:
    """Calcula profundidade da árvore de dependência via spaCy (ou fallback heurístico)."""
    if nlp is not None:
        doc = nlp(utterance)
        depths = []
        for token in doc:
            depth = 0
            curr = token
            while curr.head != curr:
                depth += 1
                curr = curr.head
            depths.append(depth)
        return max(depths) if depths else 0.0

    # Fallback heurístico baseado em conectivos subordinativos e comprimento
    words = re.findall(r"\b\w+\b", utterance.lower())
    subordinators = {"que", "porque", "quando", "embora", "se", "como", "onde", "enquanto"}
    sub_count = sum(1 for w in words if w in subordinators)
    return min(8.0, 1.5 + (len(words) / 6.0) + (sub_count * 1.2))


def extract_layer1_lexical(
    utterances: List[str],
    total_duration_seconds: float,
    mattr_window: int = 50,
    nlp=None,
) -> Layer1LexicalResult:
    """
    Camada 1 — Marcadores Fonoaudiológicos Tradicionais (Léxico e Morfossintaxe).
    """
    if not utterances:
        return Layer1LexicalResult(eme_mlu=0.0, mattr=0.0, ppm=0.0, profundidade_sintatica=0.0)

    all_tokens: List[str] = []
    utterance_lengths: List[int] = []
    depths: List[float] = []

    for utt in utterances:
        tokens = re.findall(r"\b\w+\b", utt.lower())
        if tokens:
            all_tokens.extend(tokens)
            utterance_lengths.append(len(tokens))
            depths.append(_estimate_dependency_depth(utt, nlp=nlp))

    eme_mlu = sum(utterance_lengths) / len(utterance_lengths) if utterance_lengths else 0.0
    mattr = compute_mattr(all_tokens, window_size=mattr_window)
    duration_min = max(total_duration_seconds / 60.0, 1e-6)
    ppm = len(all_tokens) / duration_min
    profundidade_sintatica = sum(depths) / len(depths) if depths else 0.0

    return Layer1LexicalResult(
        eme_mlu=round(eme_mlu, 3),
        mattr=round(mattr, 4),
        ppm=round(ppm, 2),
        profundidade_sintatica=round(profundidade_sintatica, 3),
    )
