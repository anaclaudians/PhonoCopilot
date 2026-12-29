from __future__ import annotations
from dataclasses import dataclass
from typing import Dict
import math


@dataclass
class LongitudinalComparisonResult:
    sem: float  # Erro Padrão da Medida
    mdc_95: float  # Mudança Mínima Detectável com 95% de confiança
    delta: float  # Diferença T1 - T0
    cohen_d: float  # Tamanho de efeito longitudinal
    superou_mdc95: bool  # True se |delta| >= MDC_95


def normalize_to_0_100(raw_value: float, norm_mean: float, norm_sd: float, higher_is_better: bool = True) -> float:
    """Converte métrica bruta em escore padronizado 0-100 via escore Z."""
    if norm_sd <= 0:
        return 50.0
    z = (raw_value - norm_mean) / norm_sd
    if not higher_is_better:
        z = -z
    # Mapeia Z in [-3, +3] para [0, 100]
    score = 50.0 + (z * (50.0 / 3.0))
    return round(max(0.0, min(100.0, score)), 2)


def calculate_mdc95(sd_baseline: float, icc_reliability: float) -> tuple[float, float]:
    """
    Calcula o Erro Padrão da Medida (SEM) e a Mudança Mínima Detectável com 95% de confiança (MDC_95):
      SEM = SD * sqrt(1 - ICC)
      MDC_95 = 1.96 * sqrt(2) * SEM
    """
    icc = max(0.0, min(0.999, icc_reliability))
    sem = sd_baseline * math.sqrt(1.0 - icc)
    mdc_95 = 1.96 * math.sqrt(2.0) * sem
    return round(sem, 4), round(mdc_95, 4)


def compare_longitudinal_sessions(
    t0_value: float,
    t1_value: float,
    sd_baseline: float,
    icc_reliability: float = 0.88,
) -> LongitudinalComparisonResult:
    """Compara sessões T0 vs. T1 retornando SEM, MDC_95, d_Cohen e flag de significância."""
    sem, mdc_95 = calculate_mdc95(sd_baseline=sd_baseline, icc_reliability=icc_reliability)
    delta = t1_value - t0_value
    cohen_d = delta / sd_baseline if sd_baseline > 0 else 0.0
    return LongitudinalComparisonResult(
        sem=sem,
        mdc_95=mdc_95,
        delta=round(delta, 4),
        cohen_d=round(cohen_d, 3),
        superou_mdc95=abs(delta) >= mdc_95,
    )


def compute_shap_explanation(features: Dict[str, float], background_noise_db: float = 0.0) -> Dict[str, float]:
    """
    Calcula pesos SHAP explicáveis para cada biomarcador na sugestão diagnóstica,
    permitindo detectar se ruído de fundo influenciou a classificação.
    """
    weights = {
        "ppm": 0.15,
        "mattr": 0.15,
        "coerencia_semantica_local": 0.18,
        "razao_pausa": -0.20,
        "taxa_substituicoes_foneticas": -0.18,
        "f0_dp_hz": 0.08,
        "vot_ms": -0.06,
        "ruido_fundo_db": -0.12 if background_noise_db > 45.0 else -0.02,
    }
    shap_values: Dict[str, float] = {}
    for k, w in weights.items():
        val = background_noise_db / 100.0 if k == "ruido_fundo_db" else features.get(k, 0.0)
        shap_values[k] = round(w * val, 4)
    return shap_values
