from __future__ import annotations
from dataclasses import dataclass
from typing import List, Dict, Any


@dataclass
class Layer3AlignmentResult:
    taxa_substituicoes_foneticas: float
    omissoes_morfossintaticas: int
    razao_pausa: float
    pausas_atipicas_lista: List[Dict[str, float]]
    substituicoes_detalhes: List[Dict[str, Any]]


def levenshtein_distance(seq1: str, seq2: str) -> int:
    """Distância de Levenshtein entre duas sequências IPA."""
    if len(seq1) < len(seq2):
        return levenshtein_distance(seq2, seq1)
    if len(seq2) == 0:
        return len(seq1)

    previous_row = list(range(len(seq2) + 1))
    for i, c1 in enumerate(seq1):
        current_row = [i + 1]
        for j, c2 in enumerate(seq2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row
    return previous_row[-1]


def extract_layer3_alignment(
    aligned_words: List[Dict[str, Any]],
    total_duration_seconds: float,
    pause_threshold_sec: float = 1.2,
) -> Layer3AlignmentResult:
    """
    Camada 3 — Anotação de Alinhamento Temporal (NLP + ASR):
    - Substituições fonéticas (IPA + Levenshtein)
    - Omissões morfossintáticas
    - Pausas atípicas calibradas (padrão > 1.2s) e razão de tempo de pausa (R_pausa)
    """
    pausas_atipicas: List[Dict[str, float]] = []
    total_pause_time = 0.0
    substituicoes_detalhes: List[Dict[str, Any]] = []
    omissoes_count = 0

    for idx, word in enumerate(aligned_words):
        if idx > 0:
            prev_end = float(aligned_words[idx - 1].get("end", 0.0))
            curr_start = float(word.get("start", prev_end))
            gap = curr_start - prev_end
            if gap > pause_threshold_sec:
                total_pause_time += gap
                pausas_atipicas.append(
                    {"start": round(prev_end, 2), "end": round(curr_start, 2), "duration": round(gap, 2)}
                )

        ipa_expected = word.get("ipa_expected", "")
        ipa_produced = word.get("ipa_produced", "")
        if ipa_expected and ipa_produced and ipa_expected != ipa_produced:
            dist = levenshtein_distance(ipa_expected, ipa_produced)
            substituicoes_detalhes.append(
                {
                    "word": word.get("word", ""),
                    "start": word.get("start", 0.0),
                    "ipa_expected": ipa_expected,
                    "ipa_produced": ipa_produced,
                    "levenshtein": dist,
                }
            )

        if word.get("morphosyntactic_omission", False):
            omissoes_count += 1

    total_words = max(len(aligned_words), 1)
    taxa_substituicoes = len(substituicoes_detalhes) / total_words
    razao_pausa = total_pause_time / max(total_duration_seconds, 1e-6)

    return Layer3AlignmentResult(
        taxa_substituicoes_foneticas=round(taxa_substituicoes, 4),
        omissoes_morfossintaticas=omissoes_count,
        razao_pausa=round(razao_pausa, 4),
        pausas_atipicas_lista=pausas_atipicas,
        substituicoes_detalhes=substituicoes_detalhes,
    )
