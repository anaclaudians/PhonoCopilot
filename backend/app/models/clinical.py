import uuid
from datetime import datetime, timedelta, timezone
from sqlalchemy import (
    Column,
    String,
    DateTime,
    Date,
    Boolean,
    Float,
    Integer,
    Text,
    ForeignKey,
    JSON,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector
from app.core.database import Base


def utcnow():
    return datetime.now(timezone.utc)


def default_retention_date():
    return datetime.now(timezone.utc) + timedelta(days=365 * 20)


class Patient(Base):
    """Paciente com campos obrigatórios da Resolução CFFa nº 777/2025, LGPD e equidade."""
    __tablename__ = "patients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    nome_civil = Column(String(255), nullable=False)
    nome_social = Column(String(255), nullable=True)
    cpf = Column(String(14), unique=True, nullable=False, index=True)
    data_nascimento = Column(Date, nullable=False)

    # Equidade e Mitigação de Viés (auditoria de WER)
    regiao_dialeto = Column(String(100), nullable=True)
    bilinguismo = Column(Boolean, default=False)
    faixa_etaria = Column(String(50), nullable=True)

    # LGPD (Lei nº 13.709/2018) - TCLE específico para voz e IA
    tcle_assinado = Column(Boolean, default=False, nullable=False)
    tcle_data_assinatura = Column(DateTime(timezone=True), nullable=True)
    tcle_versao = Column(String(50), nullable=True)

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    sessions = relationship("ClinicalSession", back_populates="patient")
    medical_records = relationship("MedicalRecordEntry", back_populates="patient")


class ClinicalSession(Base):
    """Sessão clínica de fala/linguagem com áudio criptografado e transcrição diarizada."""
    __tablename__ = "clinical_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), ForeignKey("patients.id"), nullable=False, index=True)
    therapist_id = Column(String(100), nullable=False)

    data_hora_sessao = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    comparecimento = Column(String(50), default="Presente")  # Presente, Falta, Atraso
    tipo_tarefa = Column(String(100), default="Cookie Theft")  # Cookie Theft, Reconto, Espontânea

    # Armazenamento de áudio AES-256 desidentificado
    audio_storage_uri = Column(String(512), nullable=True)
    audio_duracao_segundos = Column(Float, nullable=True)

    # Transcrição diarizada e alinhada (JSON com turnos Terapeuta/Paciente e timestamps)
    transcricao_alinhada = Column(JSON, nullable=True)
    status_revisao = Column(String(50), default="Pronto para revisão")  # Pronto para revisão, Necessita plano, Assinado

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    patient = relationship("Patient", back_populates="sessions")
    biomarkers = relationship("BiomarkerExtraction", back_populates="session", uselist=False)


class BiomarkerExtraction(Base):
    """Armazena as 4 camadas objetivas de biomarcadores, escores normalizados (0-100) e SHAP."""
    __tablename__ = "biomarker_extractions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    session_id = Column(UUID(as_uuid=True), ForeignKey("clinical_sessions.id"), unique=True, nullable=False)

    # Camada 1: Léxico e Morfossintaxe
    eme_mlu = Column(Float, nullable=True)
    mattr = Column(Float, nullable=True)
    ppm = Column(Float, nullable=True)
    profundidade_sintatica = Column(Float, nullable=True)

    # Camada 2: Acústico-Fonética
    vot_ms = Column(Float, nullable=True)
    f0_dp_hz = Column(Float, nullable=True)
    jitter = Column(Float, nullable=True)
    shimmer = Column(Float, nullable=True)
    dispersao_formantes = Column(Float, nullable=True)

    # Camada 3: Alinhamento Temporal (NLP + ASR)
    taxa_substituicoes_foneticas = Column(Float, nullable=True)
    omissoes_morfossintaticas = Column(Integer, nullable=True)
    razao_pausa = Column(Float, nullable=True)
    pausas_atipicas_lista = Column(JSON, nullable=True)

    # Camada 4: Funcional e Discursiva
    coerencia_semantica_local = Column(Float, nullable=True)
    perplexidade_discursiva = Column(Float, nullable=True)

    # Escores Normalizados (0-100) para o Radar Octogonal e XAI (SHAP)
    escores_radar_0_100 = Column(JSON, nullable=True)
    shap_explicabilidade = Column(JSON, nullable=True)

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    session = relationship("ClinicalSession", back_populates="biomarkers")


class MedicalRecordEntry(Base):
    """Prontuário Eletrônico (Resolução CFFa nº 777/2025) com Human-in-the-Loop e ICP-Brasil."""
    __tablename__ = "medical_record_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_id = Column(UUID(as_uuid=True), ForeignKey("patients.id"), nullable=False, index=True)
    session_id = Column(UUID(as_uuid=True), ForeignKey("clinical_sessions.id"), nullable=True)

    anamnese_entrevista = Column(Text, nullable=True)
    diagnostico_fonoaudiologico = Column(Text, nullable=True)
    conduta = Column(Text, nullable=True)
    metas_cif = Column(JSON, nullable=True)

    # Human-in-the-Loop: rascunho IA vs. texto validado
    rascunho_ia = Column(Text, nullable=True)
    evolucao_validada = Column(Text, nullable=True)
    validado_por_humano = Column(Boolean, default=False, nullable=False)

    # Assinatura eletrônica avançada/qualificada (ICP-Brasil)
    assinatura_icp_brasil_hash = Column(String(256), nullable=True)
    assinatura_data_hora = Column(DateTime(timezone=True), nullable=True)
    profissional_crfa = Column(String(50), nullable=True)

    # Guarda permanente: retenção mínima de 20 anos após último registro
    retencao_minima_ate = Column(DateTime(timezone=True), default=default_retention_date, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    patient = relationship("Patient", back_populates="medical_records")


class AuditLog(Base):
    """Log imutável de auditoria (LGPD): quem acessou, editou, assinou ou exportou."""
    __tablename__ = "audit_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(String(100), nullable=False, index=True)
    acao = Column(String(50), nullable=False)  # READ, CREATE, UPDATE, SIGN, EXPORT
    recurso = Column(String(100), nullable=False)
    recurso_id = Column(String(100), nullable=False)
    ip_origem = Column(String(45), nullable=True)
    detalhes = Column(JSON, nullable=True)
    timestamp = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)


class ClinicalGuidelineVector(Base):
    """Base vetorial (pgvector) para RAG de diretrizes fonoaudiológicas e CIF."""
    __tablename__ = "clinical_guideline_vectors"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    titulo = Column(String(255), nullable=False)
    codigo_cif = Column(String(50), nullable=True, index=True)
    conteudo = Column(Text, nullable=False)
    fonte = Column(String(255), nullable=True)
    embedding = Column(Vector(384), nullable=True)
