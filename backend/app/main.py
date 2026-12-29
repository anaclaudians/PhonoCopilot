from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
from app.core.config import settings
from app.core.database import Base, engine
from app.models import clinical  # noqa: F401
from app.services.biomarkers.layer1_lexical import extract_layer1_lexical
from app.services.biomarkers.layer3_alignment import extract_layer3_alignment
from app.services.biomarkers.layer4_discourse import extract_layer4_discourse
from app.services.psychometric_engine import compare_longitudinal_sessions, compute_shap_explanation

app = FastAPI(title=settings.PROJECT_NAME, version="0.1.0")


@app.on_event("startup")
def init_db_tables():
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as exc:
        print(f"[DB] Aviso ao inicializar tabelas: {exc}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeSessionRequest(BaseModel):
    utterances: List[str]
    aligned_words: List[Dict[str, Any]] = []
    duration_seconds: float = 60.0
    background_noise_db: float = 35.0


class LongitudinalRequest(BaseModel):
    t0_value: float
    t1_value: float
    sd_baseline: float
    icc_reliability: float = 0.88


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "PhonoCopilot API"}


@app.post("/api/v1/biomarkers/analyze")
def analyze_session(payload: AnalyzeSessionRequest):
    l1 = extract_layer1_lexical(payload.utterances, payload.duration_seconds)
    l3 = extract_layer3_alignment(payload.aligned_words, payload.duration_seconds)
    l4 = extract_layer4_discourse(payload.utterances)
    shap_vals = compute_shap_explanation(
        {
            "ppm": l1.ppm,
            "mattr": l1.mattr,
            "coerencia_semantica_local": l4.coerencia_semantica_local,
            "razao_pausa": l3.razao_pausa,
            "taxa_substituicoes_foneticas": l3.taxa_substituicoes_foneticas,
        },
        background_noise_db=payload.background_noise_db,
    )
    return {
        "ai_disclaimer": "Assistência por IA — Verificação e validação humana obrigatórias",
        "layer1_lexical": l1.__dict__,
        "layer3_alignment": l3.__dict__,
        "layer4_discourse": l4.__dict__,
        "shap_explicabilidade": shap_vals,
    }


@app.post("/api/v1/psychometrics/longitudinal")
def longitudinal_comparison(payload: LongitudinalRequest):
    res = compare_longitudinal_sessions(
        t0_value=payload.t0_value,
        t1_value=payload.t1_value,
        sd_baseline=payload.sd_baseline,
        icc_reliability=payload.icc_reliability,
    )
    return {
        "ai_disclaimer": "Assistência por IA — Verificação e validação humana obrigatórias",
        **res.__dict__,
    }
