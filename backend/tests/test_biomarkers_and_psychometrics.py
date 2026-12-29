import numpy as np
from app.services.biomarkers.layer1_lexical import extract_layer1_lexical, compute_mattr
from app.services.biomarkers.layer2_acoustic import extract_layer2_acoustic
from app.services.biomarkers.layer3_alignment import extract_layer3_alignment, levenshtein_distance
from app.services.biomarkers.layer4_discourse import extract_layer4_discourse
from app.services.psychometric_engine import calculate_mdc95, compare_longitudinal_sessions, compute_shap_explanation


def test_layer1_lexical_extractors():
    utterances = [
        "O menino está pegando o biscoito no pote.",
        "A mãe está lavando a louça na pia da cozinha.",
    ]
    res = extract_layer1_lexical(utterances, total_duration_seconds=30.0, mattr_window=5)
    assert res.eme_mlu > 0
    assert 0.0 < res.mattr <= 1.0
    assert res.ppm > 0
    assert res.profundidade_sintatica > 0


def test_layer2_acoustic_synthetic():
    sr = 16000
    t = np.linspace(0, 1.0, sr, endpoint=False)
    signal = 0.5 * np.sin(2 * np.pi * 150.0 * t)
    res = extract_layer2_acoustic(signal=signal, sample_rate=sr)
    assert res.vot_ms > 0
    assert res.f0_dp_hz >= 0


def test_layer3_alignment_pauses_and_ipa():
    aligned_words = [
        {"word": "rato", "start": 0.0, "end": 0.5, "ipa_expected": "ʁatu", "ipa_produced": "watu"},
        {"word": "comeu", "start": 2.0, "end": 2.5, "ipa_expected": "komew", "ipa_produced": "komew"},
    ]
    res = extract_layer3_alignment(aligned_words, total_duration_seconds=5.0, pause_threshold_sec=1.2)
    assert len(res.pausas_atipicas_lista) == 1
    assert res.taxa_substituicoes_foneticas == 0.5
    assert levenshtein_distance("ʁatu", "watu") == 1


def test_layer4_discourse():
    sentences = [
        "O menino subiu no banquinho para pegar biscoitos.",
        "O banquinho inclinou e ele quase caiu.",
    ]
    res = extract_layer4_discourse(sentences)
    assert -1.0 <= res.coerencia_semantica_local <= 1.0
    assert res.perplexidade_discursiva > 0


def test_psychometric_mdc95_and_shap():
    sem, mdc = calculate_mdc95(sd_baseline=10.0, icc_reliability=0.91)
    assert sem == 3.0
    assert mdc > 8.0
    comp = compare_longitudinal_sessions(t0_value=50.0, t1_value=62.0, sd_baseline=10.0, icc_reliability=0.91)
    assert comp.superou_mdc95 is True
    shap_vals = compute_shap_explanation({"ppm": 95.0, "mattr": 0.72}, background_noise_db=52.0)
    assert "ruido_fundo_db" in shap_vals
