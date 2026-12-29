"use client";

import React, { useEffect, useState } from "react";
import OctagonalRadarPanel from "../components/OctagonalRadarPanel";
import {
  Activity,
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Mic,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";

const TRANSCRIPT_TURNS = [
  {
    speaker: "Fonoaudióloga (Dra. Vance)",
    time: "00:18",
    seconds: 18,
    content: "Arthur, pode ir com calma. Me conte tudo o que você vê acontecendo nesta imagem.",
  },
  {
    speaker: "Paciente (A. Pendelton)",
    time: "00:38",
    seconds: 38,
    content: "Bem, o... [Pausa 2,4s] menino está, uh, alcançando o... (limite de oração) o pote.",
  },
  {
    speaker: "Paciente (A. Pendelton)",
    time: "01:14",
    seconds: 74,
    content: "Ele quer wato (/ʁ/ -> /w/ substituição) e o banquinho está... [Pausa 1,8s] caindo.",
  },
  {
    speaker: "Paciente (A. Pendelton)",
    time: "02:08",
    seconds: 128,
    content: "Mãe (omissão agramatical) lavando louça...",
  },
];

const FLAGGED_EVENTS = [
  { title: "Pausa Prolongada (2,4s)", sub: "Latência de busca lexical", time: "00:42", seconds: 42 },
  { title: "Substituição Fonética /ʁ/ -> /w/", sub: '"wato" para "rato"', time: "01:14", seconds: 74 },
  { title: "Omissão Agramatical", sub: "Ausência de verbo auxiliar", time: "02:08", seconds: 128 },
];

const INITIAL_PATIENTS = [
  {
    nome: "Arthur Pendelton",
    nomeSocial: "",
    idade: "68 anos",
    dataNascimento: "1958-04-12",
    cpf: "123.456.789-00",
    diag: "Afasia Pós-AVC (Perfil Broca)",
    regiaoDialeto: "Sudeste (SP)",
    bilinguismo: false,
    queixa: "Dificuldade de evocação lexical, agramatismo e pausas >1,5s em fala espontânea.",
    tcle: "Assinado",
    status: "Pronto para Revisão",
  },
  {
    nome: "Maria Clara Souza",
    nomeSocial: "",
    idade: "7 anos",
    dataNascimento: "2019-08-22",
    cpf: "234.567.890-11",
    diag: "Transtorno dos Sons da Fala (TSF) / Apraxia",
    regiaoDialeto: "Nordeste (BA)",
    bilinguismo: false,
    queixa: "Substituições fonológicas (/ʁ/ -> /w/), omissão de encontros consonantais e inconsistência articulatória.",
    tcle: "Assinado",
    status: "Necessita Plano",
  },
  {
    nome: "João Pedro Lima",
    nomeSocial: "",
    idade: "74 anos",
    dataNascimento: "1952-01-30",
    cpf: "345.678.901-22",
    diag: "Disartria Hipocinética (Doença de Parkinson)",
    regiaoDialeto: "Sul (RS)",
    bilinguismo: false,
    queixa: "Monotonia prosódica (F0 DP reduzido), imprecisão articulatória e aumento de jitter/shimmer.",
    tcle: "Assinado",
    status: "Pronto para Revisão",
  },
  {
    nome: "Helena Mendes Costa",
    nomeSocial: "",
    idade: "71 anos",
    dataNascimento: "1955-11-05",
    cpf: "456.789.012-33",
    diag: "Declínio Cognitivo Leve (DCL)",
    regiaoDialeto: "Sudeste (RJ)",
    bilinguismo: true,
    queixa: "Esvaziamento informativo (MATTR reduzido), anomia e perda de coerência semântica local.",
    tcle: "Assinado",
    status: "Pronto para Revisão",
  },
  {
    nome: "Lucas Gabriel Ferreira",
    nomeSocial: "",
    idade: "5 anos",
    dataNascimento: "2021-03-14",
    cpf: "567.890.123-44",
    diag: "Transtorno do Desenvolvimento da Linguagem (TDL)",
    regiaoDialeto: "Centro-Oeste (DF)",
    bilinguismo: false,
    queixa: "EME/MLU reduzida para a faixa etária, baixa profundidade sintática e omissões morfossintáticas.",
    tcle: "Assinado",
    status: "Necessita Plano",
  },
];

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function HomePage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("dra.vance@phonocopilot.com.br");
  const [loginPass, setLoginPass] = useState("");
  const [lgpdAccepted, setLgpdAccepted] = useState(false);
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [selectedPatientIdx, setSelectedPatientIdx] = useState(0);
  const [showNewPatientForm, setShowNewPatientForm] = useState(false);
  const [newPatient, setNewPatient] = useState({
    nome: "",
    nomeSocial: "",
    cpf: "",
    dataNascimento: "",
    diag: "Afasia Pós-AVC (Perfil Broca)",
    regiaoDialeto: "Sudeste (SP)",
    bilinguismo: false,
    queixa: "",
    tcleAceito: true,
  });
  const activePatient = patients[selectedPatientIdx] || patients[0];
  const [activeNav, setActiveNav] = useState("Triagens");
  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(74);
  const [speed, setSpeed] = useState<"0.75x" | "1.0x" | "1.25x">("1.0x");
  const [searchQuery, setSearchQuery] = useState("");
  const [signed, setSigned] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [evolucaoText, setEvolucaoText] = useState(
    "Paciente Arthur Pendelton (68 anos, Afasia Pós-AVC) realizou descrição da prancha Cookie Theft (04:32). Observou-se redução da razão de pausas >1,2s (0,31 para 0,14), melhora na velocidade verbal (94 PPM) e na coerência semântica local (0,76), superando o MDC95."
  );
  const [verifiedObs, setVerifiedObs] = useState<Record<number, "verify" | "dismiss" | null>>({
    0: "verify",
    1: null,
  });

  useEffect(() => {
    if (!playing) return;
    const rate = speed === "0.75x" ? 0.75 : speed === "1.25x" ? 1.25 : 1.0;
    const timer = setInterval(() => {
      setCurrentSec((prev) => (prev >= 272 ? 0 : prev + rate));
    }, 1000);
    return () => clearInterval(timer);
  }, [playing, speed]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#faf8ff] p-6 text-[#131b2e]">
        <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-[#bcc9c6]/60 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00685f] text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">PhonoCopilot</h1>
              <p className="text-xs text-[#3d4947]">Acesso Profissional • CFFa &amp; LGPD</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsAuthenticated(true);
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="mb-1 block font-medium">E-mail Profissional (CRFa)</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Senha (MFA ativo)</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <label className="flex items-start gap-2 text-[11px] text-[#3d4947]">
              <input
                type="checkbox"
                required
                checked={lgpdAccepted}
                onChange={(e) => setLgpdAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Declaro ciência da Política de Privacidade (LGPD Lei nº 13.709/2018), guarda de 20 anos (Resolução CFFa nº 777/2025) e princípio Human-in-the-Loop.
              </span>
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#00685f] py-2.5 text-xs font-semibold text-white hover:bg-[#005049]"
            >
              Entrar na Plataforma
            </button>
          </form>
        </div>

        <footer className="mt-8 text-center text-[11px] text-[#6d7a77]">
          © {new Date().getFullYear()} PhonoCopilot • Propriedade Intelectual Reservada • Conformidade LGPD (Lei nº 13.709/2018) e Resolução CFFa nº 777/2025.
        </footer>
      </div>
    );
  }

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleExportReport = () => {
    const cpfLimpo = activePatient.cpf.replace(/\D/g, "") || "sem-cpf";
    const report = {
      cpf: activePatient.cpf,
      paciente: `${activePatient.nome}, ${activePatient.idade}`,
      diagnostico: activePatient.diag,
      regiao_dialeto: activePatient.regiaoDialeto,
      bilinguismo: activePatient.bilinguismo,
      queixa_principal: activePatient.queixa,
      tarefa: "Descrição da Prancha Cookie Theft",
      status: signed ? "Assinado (ICP-Brasil)" : "Pronto para Revisão",
      indicadores: { f0_dp_hz: 18.4, ppm: 94, eme_mlu: 3.8, mattr: 0.46 },
      aviso: "Assistência por IA — Verificação e validação humana obrigatórias",
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-${cpfLimpo}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Relatório exportado por CPF: relatorio-${cpfLimpo}.json`);
  };

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.nome.trim() || !newPatient.cpf.trim()) {
      showToast("Preencha Nome Civil e CPF obrigatórios (CFFa nº 777/2025).");
      return;
    }
    const created = {
      nome: newPatient.nome,
      nomeSocial: newPatient.nomeSocial,
      idade: newPatient.dataNascimento ? `Nasc. ${newPatient.dataNascimento}` : "Idade não inf.",
      dataNascimento: newPatient.dataNascimento,
      cpf: newPatient.cpf,
      diag: newPatient.diag,
      regiaoDialeto: newPatient.regiaoDialeto,
      bilinguismo: newPatient.bilinguismo,
      queixa: newPatient.queixa || "Avaliação fonoaudiológica inicial.",
      tcle: newPatient.tcleAceito ? "Assinado" : "Pendente",
      status: "Pronto para Revisão",
    };
    setPatients([created, ...patients]);
    setSelectedPatientIdx(0);
    setShowNewPatientForm(false);
    setNewPatient({
      nome: "",
      nomeSocial: "",
      cpf: "",
      dataNascimento: "",
      diag: "Afasia Pós-AVC (Perfil Broca)",
      regiaoDialeto: "Sudeste (SP)",
      bilinguismo: false,
      queixa: "",
      tcleAceito: true,
    });
    showToast(`Paciente ${created.nome} (CPF ${created.cpf}) cadastrado com sucesso!`);
  };

  const handleSign = () => {
    setSigned(true);
    showToast("Prontuário assinado digitalmente (ICP-Brasil) e registrado no log de auditoria.");
  };

  const filteredTurns = TRANSCRIPT_TURNS.filter(
    (t) =>
      !searchQuery.trim() ||
      t.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.speaker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#faf8ff] p-6 text-[#131b2e]">
        <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-[#bcc9c6]/60 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00685f] text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">PhonoCopilot</h1>
              <p className="text-xs text-[#3d4947]">Acesso Profissional • CFFa &amp; LGPD</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsAuthenticated(true);
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="mb-1 block font-medium">E-mail Profissional (CRFa)</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Senha (MFA ativo)</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <label className="flex items-start gap-2 text-[11px] text-[#3d4947]">
              <input
                type="checkbox"
                required
                checked={lgpdAccepted}
                onChange={(e) => setLgpdAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Declaro ciência da Política de Privacidade (LGPD Lei nº 13.709/2018), guarda de 20 anos (Resolução CFFa nº 777/2025) e princípio Human-in-the-Loop.
              </span>
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#00685f] py-2.5 text-xs font-semibold text-white hover:bg-[#005049]"
            >
              Entrar na Plataforma
            </button>
          </form>
        </div>

        <footer className="mt-8 text-center text-[11px] text-[#6d7a77]">
          © {new Date().getFullYear()} PhonoCopilot • Propriedade Intelectual Reservada • Conformidade LGPD (Lei nº 13.709/2018) e Resolução CFFa nº 777/2025.
        </footer>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#faf8ff] text-[#131b2e]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-[#00685f] px-4 py-3 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Modal Nova Triagem */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#131b2e]">Nova Triagem Acústica (1–3 min)</h3>
              <button onClick={() => setShowNewModal(false)} className="text-slate-500 hover:text-slate-800">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-4 text-xs text-[#3d4947]">
              Selecione o paciente e a tarefa padronizada. O áudio será criptografado (AES-256) após confirmação do TCLE.
            </p>
            <div className="space-y-3 text-xs">
              <select className="w-full rounded-lg border border-[#bcc9c6] p-2">
                {patients.map((p) => (
                  <option key={p.cpf}>{p.nome} ({p.cpf}) — {p.diag}</option>
                ))}
              </select>
              <select className="w-full rounded-lg border border-[#bcc9c6] p-2">
                <option>Descrição da Prancha Cookie Theft</option>
                <option>Reconto de Narrativa</option>
                <option>Fala Espontânea (1–3 min)</option>
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setShowNewModal(false)} className="rounded-lg border border-[#bcc9c6] px-3 py-2 text-xs">
                Cancelar
              </button>
              <button
                onClick={() => {
                  setShowNewModal(false);
                  setActiveNav("Triagens");
                  showToast("Nova triagem iniciada! Pipeline Whisper + Wav2Vec 2.0 pronto.");
                }}
                className="rounded-lg bg-[#00685f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#005049]"
              >
                Iniciar Captação
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col justify-between bg-white p-4 shadow-xl">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00685f] text-white">
                    <Activity className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-bold text-[#131b2e]">PhonoCopilot</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-500">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowNewModal(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#00685f] px-3 py-2.5 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> Nova Triagem
              </button>
              <nav className="space-y-1 text-xs font-medium">
                {[
                  { label: "Painel Clínico", icon: LayoutDashboard },
                  { label: "Pacientes", icon: Users },
                  { label: "Triagens", icon: Mic },
                  { label: "Estímulos Terapêuticos", icon: Sparkles },
                  { label: "Evoluções", icon: FileText },
                  { label: "Configurações", icon: Settings },
                  { label: "Ajuda", icon: HelpCircle },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      onClick={() => {
                        setActiveNav(item.label);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left ${
                        activeNav === item.label ? "bg-[#eaedff] font-semibold text-[#00685f]" : "text-[#3d4947]"
                      }`}
                    >
                      <Icon className="h-4 w-4" /> {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>
      )}

      {/* Barra Lateral */}
      <aside className="hidden w-60 flex-col justify-between border-r border-[#bcc9c6]/40 bg-white p-4 lg:flex">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#00685f] text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#131b2e]">PhonoCopilot</div>
              <div className="text-[11px] text-[#3d4947]">IA Clínica Fonoaudiológica</div>
            </div>
          </div>

          <button
            onClick={() => setShowNewModal(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#00685f] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#005049]"
          >
            <Plus className="h-4 w-4" />
            Nova Triagem
          </button>

          <nav className="space-y-1 text-xs font-medium">
            {[
              { label: "Painel Clínico", icon: LayoutDashboard },
              { label: "Pacientes", icon: Users },
              { label: "Triagens", icon: Mic },
              { label: "Estímulos Terapêuticos", icon: Sparkles },
              { label: "Evoluções", icon: FileText },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.label;
              if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#faf8ff] p-6 text-[#131b2e]">
        <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-[#bcc9c6]/60 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00685f] text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">PhonoCopilot</h1>
              <p className="text-xs text-[#3d4947]">Acesso Profissional • CFFa &amp; LGPD</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsAuthenticated(true);
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="mb-1 block font-medium">E-mail Profissional (CRFa)</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Senha (MFA ativo)</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <label className="flex items-start gap-2 text-[11px] text-[#3d4947]">
              <input
                type="checkbox"
                required
                checked={lgpdAccepted}
                onChange={(e) => setLgpdAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Declaro ciência da Política de Privacidade (LGPD Lei nº 13.709/2018), guarda de 20 anos (Resolução CFFa nº 777/2025) e princípio Human-in-the-Loop.
              </span>
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#00685f] py-2.5 text-xs font-semibold text-white hover:bg-[#005049]"
            >
              Entrar na Plataforma
            </button>
          </form>
        </div>

        <footer className="mt-8 text-center text-[11px] text-[#6d7a77]">
          © {new Date().getFullYear()} PhonoCopilot • Propriedade Intelectual Reservada • Conformidade LGPD (Lei nº 13.709/2018) e Resolução CFFa nº 777/2025.
        </footer>
      </div>
    );
  }

  return (
                <button
                  key={item.label}
                  onClick={() => setActiveNav(item.label)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
                    isActive ? "bg-[#eaedff] font-semibold text-[#00685f]" : "text-[#3d4947] hover:bg-[#f2f3ff]"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-1 border-t border-[#bcc9c6]/40 pt-3 text-xs font-medium text-[#3d4947]">
          <button
            onClick={() => setActiveNav("Configurações")}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
              activeNav === "Configurações" ? "bg-[#eaedff] font-semibold text-[#00685f]" : "hover:bg-[#f2f3ff]"
            }`}
          >
            <Settings className="h-4 w-4" /> Configurações
          </button>
          <button
            onClick={() => setActiveNav("Ajuda")}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
              activeNav === "Ajuda" ? "bg-[#eaedff] font-semibold text-[#00685f]" : "hover:bg-[#f2f3ff]"
            }`}
          >
            <HelpCircle className="h-4 w-4" /> Ajuda
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex-1">
        {/* Barra Superior */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#bcc9c6]/40 bg-white px-4 py-3 sm:px-6">
          <div className="flex flex-1 items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="rounded-lg border border-[#bcc9c6]/60 p-2 text-[#131b2e] hover:bg-[#f2f3ff] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6d7a77]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar na transcrição ou marcadores fonéticos..."
              className="w-full rounded-lg border border-[#bcc9c6]/60 bg-[#faf8ff] py-2 pl-9 pr-3 text-xs focus:border-[#00685f] focus:outline-none"
            />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => showToast("Clínica ativa: Unidade São Paulo — Fonoaudiologia")}
              className="rounded-lg border border-[#bcc9c6]/60 px-3 py-1.5 text-xs font-medium text-[#131b2e] hover:bg-[#f2f3ff]"
            >
              Alternar Clínica
            </button>
            <button
              onClick={() => showToast("3 triagens aguardando revisão humana.")}
              className="relative rounded-lg p-2 text-[#3d4947] hover:bg-[#f2f3ff]"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#8d4b00]" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-6 p-6">
          {activeNav === "Painel Clínico" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-4">
                  <div className="text-xs text-[#3d4947]">Pacientes Ativos</div>
                  <div className="mt-1 text-2xl font-bold text-[#131b2e]">28</div>
                </div>
                <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-4">
                  <div className="text-xs text-[#3d4947]">Horas Economizadas em Prontuário</div>
                  <div className="mt-1 text-2xl font-bold text-[#00685f]">14,5 h</div>
                </div>
                <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-4">
                  <div className="text-xs text-[#3d4947]">Triagens Aguardando Revisão</div>
                  <div className="mt-1 text-2xl font-bold text-[#8d4b00]">3</div>
                </div>
              </div>
              <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-5">
                <h2 className="mb-3 text-sm font-semibold text-[#131b2e]">Fila de Pacientes</h2>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[#3d4947]">
                    <tr>
                      <th className="p-2">Paciente</th>
                      <th className="p-2">Idade</th>
                      <th className="p-2">Diagnóstico</th>
                      <th className="p-2">Status</th>
                      <th className="p-2">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {patients.map((p, idx) => (
                      <tr key={p.cpf}>
                        <td className="p-2 font-medium">{p.nome}</td>
                        <td className="p-2">{p.idade}</td>
                        <td className="p-2">{p.diag}</td>
                        <td className="p-2">
                          <span className="rounded-full bg-[#99efe5] px-2 py-0.5 text-[11px] text-[#005049]">{p.status}</span>
                        </td>
                        <td className="p-2">
                          <button
                            onClick={() => {
                              setSelectedPatientIdx(idx);
                              setActiveNav("Triagens");
                            }}
                            className="font-semibold text-[#00685f] hover:underline"
                          >
                            Abrir Triagem
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeNav === "Pacientes" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bcc9c6]/50 bg-white p-5">
                <div>
                  <h2 className="text-base font-semibold text-[#131b2e]">Cadastro de Pacientes (CFFa nº 777/2025 &amp; LGPD)</h2>
                  <p className="text-xs text-[#3d4947]">Inclui metadados sociolinguísticos para mitigação de viés em ASR e seleção de práticas clínicas.</p>
                </div>
                <button
                  onClick={() => setShowNewPatientForm(!showNewPatientForm)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#00685f] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#005049]"
                >
                  <Plus className="h-4 w-4" /> {showNewPatientForm ? "Fechar Formulário" : "Novo Paciente"}
                </button>
              </div>

              {showNewPatientForm && (
                <form onSubmit={handleCreatePatient} className="rounded-xl border border-[#00685f]/40 bg-white p-5 space-y-4 text-xs">
                  <h3 className="text-sm font-semibold text-[#00685f]">Novo Cadastro Clínico</h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <input
                      required
                      placeholder="Nome Civil *"
                      value={newPatient.nome}
                      onChange={(e) => setNewPatient({ ...newPatient, nome: e.target.value })}
                      className="rounded-lg border border-[#bcc9c6] p-2"
                    />
                    <input
                      placeholder="Nome Social (opcional)"
                      value={newPatient.nomeSocial}
                      onChange={(e) => setNewPatient({ ...newPatient, nomeSocial: e.target.value })}
                      className="rounded-lg border border-[#bcc9c6] p-2"
                    />
                    <input
                      required
                      placeholder="CPF (ex: 123.456.789-00) *"
                      value={newPatient.cpf}
                      onChange={(e) => setNewPatient({ ...newPatient, cpf: e.target.value })}
                      className="rounded-lg border border-[#bcc9c6] p-2"
                    />
                    <input
                      type="date"
                      value={newPatient.dataNascimento}
                      onChange={(e) => setNewPatient({ ...newPatient, dataNascimento: e.target.value })}
                      className="rounded-lg border border-[#bcc9c6] p-2"
                    />
                    <select
                      value={newPatient.diag}
                      onChange={(e) => setNewPatient({ ...newPatient, diag: e.target.value })}
                      className="rounded-lg border border-[#bcc9c6] p-2"
                    >
                      <option>Afasia Pós-AVC (Perfil Broca)</option>
                      <option>Afasia Pós-AVC (Perfil Wernicke / Fluente)</option>
                      <option>Transtorno do Desenvolvimento da Linguagem (TDL)</option>
                      <option>Transtorno dos Sons da Fala (TSF) / Apraxia</option>
                      <option>Disartria Hipocinética (Doença de Parkinson)</option>
                      <option>Declínio Cognitivo Leve (DCL)</option>
                      <option>Gagueira / Disfluência</option>
                    </select>
                    <input
                      placeholder="Região / Dialeto (ex: Nordeste - BA)"
                      value={newPatient.regiaoDialeto}
                      onChange={(e) => setNewPatient({ ...newPatient, regiaoDialeto: e.target.value })}
                      className="rounded-lg border border-[#bcc9c6] p-2"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Queixa principal / Anamnese resumida para direcionar práticas clínicas..."
                    value={newPatient.queixa}
                    onChange={(e) => setNewPatient({ ...newPatient, queixa: e.target.value })}
                    className="w-full rounded-lg border border-[#bcc9c6] p-2"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-xs text-[#3d4947]">
                      <input
                        type="checkbox"
                        checked={newPatient.tcleAceito}
                        onChange={(e) => setNewPatient({ ...newPatient, tcleAceito: e.target.checked })}
                      />
                      TCLE específico para gravação de voz e uso de IA assinado (LGPD)
                    </label>
                    <button type="submit" className="rounded-lg bg-[#00685f] px-4 py-2 font-semibold text-white hover:bg-[#005049]">
                      Salvar Paciente
                    </button>
                  </div>
                </form>
              )}

              <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-[#3d4947]">
                    <tr>
                      <th className="p-2.5">Nome Civil</th>
                      <th className="p-2.5">CPF</th>
                      <th className="p-2.5">Perfil / Diagnóstico</th>
                      <th className="p-2.5">Região / Dialeto</th>
                      <th className="p-2.5">TCLE</th>
                      <th className="p-2.5">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {patients.map((p, idx) => (
                      <tr key={p.cpf}>
                        <td className="p-2.5 font-medium">{p.nome}</td>
                        <td className="p-2.5 font-mono">{p.cpf}</td>
                        <td className="p-2.5">{p.diag}</td>
                        <td className="p-2.5">{p.regiaoDialeto}</td>
                        <td className="p-2.5 font-semibold text-emerald-700">{p.tcle}</td>
                        <td className="p-2.5">
                          <button
                            onClick={() => {
                              setSelectedPatientIdx(idx);
                              setActiveNav("Triagens");
                            }}
                            className="font-semibold text-[#00685f] hover:underline"
                          >
                            Selecionar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeNav === "Estímulos Terapêuticos" && (
            <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-5 space-y-4">
              <h2 className="text-base font-semibold text-[#131b2e]">Gerador de Estímulos e Metas CIF (Co-Pilot)</h2>
              <p className="text-xs text-[#3d4947]">
                Assistência por IA — Verificação e validação humana obrigatórias antes de adicionar ao plano terapêutico.
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-[#bcc9c6]/50 p-4 text-xs space-y-2">
                  <div className="font-semibold text-[#00685f]">Plano de Sessão Sugerido</div>
                  <p>1. Treino de nomeação com pistas fonêmicas para substantivos concretos.</p>
                  <p>2. Construção de frases SVO com verbos auxiliares no presente.</p>
                </div>
                <div className="rounded-lg border border-[#bcc9c6]/50 p-4 text-xs space-y-2">
                  <div className="font-semibold text-[#00685f]">Cartões Visuais (Alvo: /ʁ/ e verbos)</div>
                  <div className="flex gap-2">
                    <span className="rounded bg-[#eaedff] px-2.5 py-1">Rato</span>
                    <span className="rounded bg-[#eaedff] px-2.5 py-1">Pote</span>
                    <span className="rounded bg-[#eaedff] px-2.5 py-1">Lavar</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeNav === "Evoluções" && (
            <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#131b2e]">Prontuário Eletrônico (Resolução CFFa nº 777/2025)</h2>
                <span className="rounded bg-[#eaedff] px-2.5 py-1 text-[11px] font-medium text-[#00685f]">
                  Guarda mínima: 20 anos
                </span>
              </div>
              <textarea
                rows={5}
                value={evolucaoText}
                onChange={(e) => setEvolucaoText(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-3 text-xs text-[#131b2e] focus:border-[#00685f] focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  onClick={handleSign}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#00685f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#005049]"
                >
                  <ShieldCheck className="h-4 w-4" /> {signed ? "Evolução Assinada (ICP-Brasil)" : "Validar e Assinar Evolução"}
                </button>
              </div>
            </div>
          )}

          {activeNav === "Configurações" && (
            <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-5 space-y-4">
              <h2 className="text-base font-semibold text-[#131b2e]">Configurações de Segurança, LGPD e CFFa nº 777/2025</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                <div className="rounded-lg border border-[#bcc9c6]/50 p-4 space-y-1">
                  <div className="font-semibold text-[#00685f]">Criptografia e Guarda Permanente</div>
                  <p className="text-[#3d4947]">Áudios criptografados em AES-256. Retenção mínima de 20 anos após o último registro.</p>
                </div>
                <div className="rounded-lg border border-[#bcc9c6]/50 p-4 space-y-1">
                  <div className="font-semibold text-[#00685f]">Limiar de Pausa Atípica</div>
                  <p className="text-[#3d4947]">Calibrado para &gt; 1,2s (padrão clínico para busca lexical).</p>
                </div>
              </div>
            </div>
          )}

          {activeNav === "Ajuda" && (
            <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-5 space-y-3 text-xs">
              <h2 className="text-base font-semibold text-[#131b2e]">Central de Ajuda — PhonoCopilot</h2>
              <p className="text-[#3d4947]">• <strong>Human-in-the-Loop:</strong> Toda pontuação ou rascunho de IA exige revisão e assinatura ICP-Brasil.</p>
              <p className="text-[#3d4947]">• <strong>Radar Octogonal:</strong> Alterne entre os modos Família, Auditoria de Convênios (SEM/MDC₉₅) e Fonoaudiólogo (SHAP/CIF).</p>
            </div>
          )}

          {activeNav === "Triagens" && (
            <>
              {/* Cabeçalho do Paciente */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-xl font-semibold text-[#131b2e]">
                      {activePatient.nome}, {activePatient.idade} — {activePatient.diag}
                    </h1>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        signed ? "bg-emerald-100 text-emerald-800" : "bg-[#99efe5] text-[#005049]"
                      }`}
                    >
                      {signed ? "Assinado (ICP-Brasil)" : "Pronto para Revisão"}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-3 text-xs text-[#3d4947]">
                    <span>Data da Sessão: 24/10/2023</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> Duração: 04:32
                    </span>
                    <span>•</span>
                    <span>Tarefa: Descrição da Prancha Cookie Theft</span>
                  </p>
                </div>
                <div className="flex gap-2.5">
                  <button
                    onClick={handleExportReport}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#bcc9c6] bg-white px-3.5 py-2 text-xs font-semibold text-[#131b2e] hover:bg-[#f2f3ff]"
                  >
                    <Download className="h-3.5 w-3.5" /> Exportar Relatório
                  </button>
                  <button
                    onClick={handleSign}
                    disabled={signed}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white ${
                      signed ? "bg-emerald-700" : "bg-[#00685f] hover:bg-[#005049]"
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" /> {signed ? "Prontuário Assinado" : "Aprovar e Assinar (ICP-Brasil)"}
                  </button>
                </div>
              </div>

              {/* Workspace Multimodal (3 Colunas) */}
              <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* Esquerda: Áudio e Eventos Sinalizados */}
                <div className="space-y-4 rounded-xl border border-[#bcc9c6]/50 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#131b2e]">Áudio e Waveform Acústica</h2>
                    <span className="rounded bg-[#f2f3ff] px-2 py-0.5 text-[10px] font-medium text-[#3d4947]">
                      44.1 kHz • Mono
                    </span>
                  </div>

                  <div className="rounded-lg bg-[#faf8ff] p-3">
                    <div className="mb-2 flex justify-between font-mono text-[11px] text-[#3d4947]">
                      <span>{formatTime(currentSec)}</span>
                      <span>04:32</span>
                    </div>
                    <div className="mb-3 flex h-14 items-center gap-1">
                      {[25, 60, 80, 45, 20, 10, 75, 90, 50, 35, 15, 70, 65, 40, 85, 55].map((h, i) => {
                        const progressIdx = Math.floor((currentSec / 272) * 16);
                        if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#faf8ff] p-6 text-[#131b2e]">
        <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-[#bcc9c6]/60 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00685f] text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">PhonoCopilot</h1>
              <p className="text-xs text-[#3d4947]">Acesso Profissional • CFFa &amp; LGPD</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsAuthenticated(true);
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="mb-1 block font-medium">E-mail Profissional (CRFa)</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Senha (MFA ativo)</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <label className="flex items-start gap-2 text-[11px] text-[#3d4947]">
              <input
                type="checkbox"
                required
                checked={lgpdAccepted}
                onChange={(e) => setLgpdAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Declaro ciência da Política de Privacidade (LGPD Lei nº 13.709/2018), guarda de 20 anos (Resolução CFFa nº 777/2025) e princípio Human-in-the-Loop.
              </span>
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#00685f] py-2.5 text-xs font-semibold text-white hover:bg-[#005049]"
            >
              Entrar na Plataforma
            </button>
          </form>
        </div>

        <footer className="mt-8 text-center text-[11px] text-[#6d7a77]">
          © {new Date().getFullYear()} PhonoCopilot • Propriedade Intelectual Reservada • Conformidade LGPD (Lei nº 13.709/2018) e Resolução CFFa nº 777/2025.
        </footer>
      </div>
    );
  }

  return (
                          <div
                            key={i}
                            style={{ height: `${h}%` }}
                            className={`flex-1 rounded-sm transition-colors ${
                              i <= progressIdx ? "bg-[#00685f]" : "bg-[#bcc9c6]"
                            }`}
                          />
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setPlaying(!playing)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00685f] text-white hover:bg-[#005049]"
                      >
                        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </button>
                      <div className="flex rounded-md border border-[#bcc9c6]/60 bg-white text-[11px]">
                        {(["0.75x", "1.0x", "1.25x"] as const).map((s) => (
                          <button
                            key={s}
                            onClick={() => setSpeed(s)}
                            className={`px-2 py-1 ${speed === s ? "bg-[#eaedff] font-semibold text-[#00685f]" : "text-[#3d4947]"}`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6d7a77]">
                      Eventos Acústicos e de Fala Sinalizados
                    </div>
                    {FLAGGED_EVENTS.map((ev, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentSec(ev.seconds)}
                        className="flex w-full items-center justify-between rounded-lg border border-[#bcc9c6]/50 p-2.5 text-left text-xs hover:border-[#00685f] hover:bg-[#f4fffc]"
                      >
                        <div>
                          <div className="font-semibold text-[#131b2e]">{ev.title}</div>
                          <div className="text-[11px] text-[#3d4947]">{ev.sub}</div>
                        </div>
                        <span className="rounded bg-[#99efe5] px-2 py-0.5 font-mono text-[11px] text-[#005049]">
                          {ev.time}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Centro: Transcrição Sincronizada */}
                <div className="space-y-3 rounded-xl border border-[#bcc9c6]/50 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#131b2e]">Transcrição Sincronizada</h2>
                    <span className="text-[11px] font-medium text-[#00685f]">Sincronização Automática</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded-full bg-[#99efe5] px-2.5 py-0.5 font-medium text-[#005049]">Marcadores Sintáticos</span>
                    <span className="rounded-full bg-[#eaedff] px-2.5 py-0.5 font-medium text-[#3d4947]">Pausas (&gt;1,2s)</span>
                    <span className="rounded-full bg-[#ffdcc3] px-2.5 py-0.5 font-medium text-[#6e3900]">Alertas Fonêmicos</span>
                  </div>

                  <div className="space-y-2.5">
                    {filteredTurns.map((turn, idx) => {
                      const isActive = Math.abs(currentSec - turn.seconds) < 15;
                      if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#faf8ff] p-6 text-[#131b2e]">
        <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-[#bcc9c6]/60 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00685f] text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold">PhonoCopilot</h1>
              <p className="text-xs text-[#3d4947]">Acesso Profissional • CFFa &amp; LGPD</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsAuthenticated(true);
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="mb-1 block font-medium">E-mail Profissional (CRFa)</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Senha (MFA ativo)</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="w-full rounded-lg border border-[#bcc9c6] p-2.5 focus:border-[#00685f] focus:outline-none"
              />
            </div>
            <label className="flex items-start gap-2 text-[11px] text-[#3d4947]">
              <input
                type="checkbox"
                required
                checked={lgpdAccepted}
                onChange={(e) => setLgpdAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                Declaro ciência da Política de Privacidade (LGPD Lei nº 13.709/2018), guarda de 20 anos (Resolução CFFa nº 777/2025) e princípio Human-in-the-Loop.
              </span>
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#00685f] py-2.5 text-xs font-semibold text-white hover:bg-[#005049]"
            >
              Entrar na Plataforma
            </button>
          </form>
        </div>

        <footer className="mt-8 text-center text-[11px] text-[#6d7a77]">
          © {new Date().getFullYear()} PhonoCopilot • Propriedade Intelectual Reservada • Conformidade LGPD (Lei nº 13.709/2018) e Resolução CFFa nº 777/2025.
        </footer>
      </div>
    );
  }

  return (
                        <button
                          key={idx}
                          onClick={() => setCurrentSec(turn.seconds)}
                          className={`w-full rounded-lg border p-3 text-left text-xs transition ${
                            isActive ? "border-[#00685f] bg-[#f4fffc]" : "border-[#bcc9c6]/50 bg-white hover:bg-[#faf8ff]"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between">
                            <span className="font-semibold text-[#00685f]">{turn.speaker}</span>
                            <span className="font-mono text-[11px] text-[#6d7a77]">{turn.time}</span>
                          </div>
                          <p className="leading-relaxed text-[#131b2e]">{turn.content}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Direita: Aviso IA + Indicadores Acústicos + Observações */}
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#ffb77d] bg-[#ffdcc3]/60 p-4 text-xs text-[#2f1500]">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8d4b00]" />
                      <div>
                        <div className="font-semibold">Assistência por IA — Verificação Humana Obrigatória</div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#6e3900]">
                          As métricas acústicas e linguísticas são estimativas geradas por IA. A revisão clínica é obrigatória antes da assinatura.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-4 text-xs">
                    <h3 className="mb-3 text-sm font-semibold text-[#131b2e]">Indicadores Acústicos e Linguísticos</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between">
                          <span>Variabilidade de Pitch (F₀ DP)</span>
                          <strong className="text-[#8d4b00]">18,4 Hz — Reduzida</strong>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-[#eaedff]">
                          <div className="h-2 w-2/5 rounded-full bg-[#8d4b00]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between">
                          <span>Velocidade Verbal (PPM)</span>
                          <strong className="text-[#8d4b00]">94 PPM — Abaixo da Norma</strong>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-[#eaedff]">
                          <div className="h-2 w-3/5 rounded-full bg-[#00685f]" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="rounded-lg bg-[#faf8ff] p-2.5">
                          <div className="text-[11px] text-[#3d4947]">EME / MLU (Enunciado)</div>
                          <div className="text-sm font-bold text-[#131b2e]">3,8 palavras</div>
                        </div>
                        <div className="rounded-lg bg-[#faf8ff] p-2.5">
                          <div className="text-[11px] text-[#3d4947]">Razão Type-Token (MATTR)</div>
                          <div className="text-sm font-bold text-[#131b2e]">0,46</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#bcc9c6]/50 bg-white p-4 text-xs">
                    <h3 className="mb-2.5 text-sm font-semibold text-[#131b2e]">Principais Observações da IA</h3>
                    <div className="space-y-2.5">
                      {[
                        'Pausas frequentes de busca lexical (>1,5s) precedendo substantivos concretos ("pote", "banquinho").',
                        'Omissão agramatical de verbos auxiliares ("Mãe lavando louça") compatível com perfil de Broca.',
                      ].map((obs, idx) => (
                        <div key={idx} className="rounded-lg border border-[#bcc9c6]/50 p-2.5">
                          <p className="mb-2 text-[11px] text-[#131b2e]">{obs}</p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setVerifiedObs({ ...verifiedObs, [idx]: "verify" })}
                              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                                verifiedObs[idx] === "verify" ? "bg-[#00685f] text-white" : "border border-[#bcc9c6] text-[#3d4947]"
                              }`}
                            >
                              <Check className="h-3 w-3" /> Validar
                            </button>
                            <button
                              onClick={() => setVerifiedObs({ ...verifiedObs, [idx]: "dismiss" })}
                              className={`rounded px-2 py-1 text-[11px] font-medium ${
                                verifiedObs[idx] === "dismiss" ? "bg-[#ba1a1a] text-white" : "border border-[#bcc9c6] text-[#3d4947]"
                              }`}
                            >
                              Descartar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Painel Radar Octogonal (3 Modos) */}
              <OctagonalRadarPanel />
            </>
          )}

          <footer className="border-t border-[#bcc9c6]/40 pt-4 text-center text-[11px] text-[#6d7a77]">
            © {new Date().getFullYear()} PhonoCopilot — Todos os direitos reservados. Propriedade Intelectual protegida • Conformidade LGPD (Lei nº 13.709/2018) e Resolução CFFa nº 777/2025 • Assistência por IA com validação humana obrigatória.
          </footer>
        </main>
      </div>
    </div>
  );
}
