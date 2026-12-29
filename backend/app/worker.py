from celery import Celery
from app.core.config import settings

celery_app = Celery("phonocopilot", broker=settings.REDIS_URL, backend=settings.REDIS_URL)


@celery_app.task(name="process_audio_session")
def process_audio_session(session_id: str, utterances: list[str], duration_sec: float):
    """
    Pipeline assíncrono Celery:
    1. ASR (Whisper) + Diarização Terapeuta/Paciente + Alinhamento Wav2Vec 2.0
    2. Extração das 4 Camadas de Biomarcadores
    3. Normalização 0-100 e Explicabilidade SHAP
    """
    from app.services.biomarkers.layer1_lexical import extract_layer1_lexical
    from app.services.biomarkers.layer4_discourse import extract_layer4_discourse

    l1 = extract_layer1_lexical(utterances, total_duration_seconds=duration_sec)
    l4 = extract_layer4_discourse(utterances)
    return {
        "session_id": session_id,
        "layer1": l1.__dict__,
        "layer4": l4.__dict__,
        "status": "Pronto para revisão",
    }
