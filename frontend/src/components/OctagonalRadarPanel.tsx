"use client";

import React, { useState } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

export type RadarMetricPoint = {
  axis: string;
  t0: number;
  t1: number;
  normativo: number;
  brutoT0: string;
  brutoT1: string;
  sem: number;
  mdc95: number;
  superouMdc95: boolean;
  shapPeso: number;
};

const DEFAULT_METRICS: RadarMetricPoint[] = [
  { axis: "Velocidade Verbal (PPM)", t0: 42, t1: 68, normativo: 75, brutoT0: "78 ppm", brutoT1: "112 ppm", sem: 4.2, mdc95: 11.6, superouMdc95: true, shapPeso: 0.15 },
  { axis: "Diversidade Lexical (MATTR)", t0: 55, t1: 72, normativo: 78, brutoT0: "0.58", brutoT1: "0.71", sem: 0.03, mdc95: 0.08, superouMdc95: true, shapPeso: 0.14 },
  { axis: "Coerência Semântica (S-BERT)", t0: 48, t1: 74, normativo: 80, brutoT0: "0.52", brutoT1: "0.76", sem: 0.04, mdc95: 0.11, superouMdc95: true, shapPeso: 0.18 },
  { axis: "Fluência Discursiva (Pausas <1,2s)", t0: 35, t1: 64, normativo: 80, brutoT0: "R=0.31", brutoT1: "R=0.14", sem: 0.03, mdc95: 0.08, superouMdc95: true, shapPeso: -0.19 },
  { axis: "Precisão Articulatória (ASR)", t0: 50, t1: 66, normativo: 85, brutoT0: "74%", brutoT1: "86%", sem: 3.5, mdc95: 9.7, superouMdc95: true, shapPeso: -0.16 },
  { axis: "Modulação Prosódica (F0 DP)", t0: 40, t1: 58, normativo: 72, brutoT0: "14 Hz", brutoT1: "23 Hz", sem: 2.1, mdc95: 5.8, superouMdc95: true, shapPeso: 0.08 },
  { axis: "Precisão Temporal (VOT)", t0: 46, t1: 54, normativo: 76, brutoT0: "48 ms", brutoT1: "41 ms", sem: 3.8, mdc95: 10.5, superouMdc95: false, shapPeso: -0.06 },
  { axis: "Complexidade Sintática (EME/MLU)", t0: 44, t1: 69, normativo: 75, brutoT0: "4.2", brutoT1: "6.1", sem: 0.4, mdc95: 1.1, superouMdc95: true, shapPeso: 0.12 },
];

type ViewMode = "familia" | "convenio" | "fono";

export default function OctagonalRadarPanel({ data = DEFAULT_METRICS }: { data?: RadarMetricPoint[] }) {
  const [mode, setMode] = useState<ViewMode>("familia");
  const [cifGoal, setCifGoal] = useState(
    "b1670 (Recepção de linguagem) / d330 (Fala): Reduzir razão de pausas >1,2s para <0,12 em narrativa espontânea."
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">Painel Radar Octogonal (0–100)</h2>
          <p className="text-xs text-slate-500">
            Comparativo longitudinal T0 vs. T1 com referência normativa
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-1 text-xs font-medium">
          <button
            onClick={() => setMode("familia")}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === "familia" ? "bg-[#0D9488] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Modo 1: Família
          </button>
          <button
            onClick={() => setMode("convenio")}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === "convenio" ? "bg-[#0D9488] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Modo 2: Auditoria Convênios
          </button>
          <button
            onClick={() => setMode("fono")}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === "fono" ? "bg-[#0D9488] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Modo 3: Fonoaudiólogo (XAI)
          </button>
        </div>
      </div>

      {mode === "familia" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="h-80 lg:col-span-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data}>
                <PolarGrid stroke="#CBD5E1" />
                <PolarAngleAxis dataKey="axis" tick={{ fill: "#0F172A", fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="Avaliação Inicial (T0)" dataKey="t0" stroke="#EF4444" fill="#EF4444" fillOpacity={0.22} />
                <Radar name="Evolução Atual (T1)" dataKey="t1" stroke="#10B981" fill="#10B981" fillOpacity={0.28} />
                <Radar
                  name="Referência Normativa"
                  dataKey="normativo"
                  stroke="#0F172A"
                  strokeDasharray="4 4"
                  fill="none"
                />
                <Tooltip />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col justify-center rounded-lg bg-[#F8FAFC] p-4 text-sm text-slate-700">
            <h3 className="mb-2 font-semibold text-[#0F172A]">Resumo para Família e Cuidadores</h3>
            <p className="leading-relaxed">
              Observamos ganho consistente na fluência e na organização das frases entre a avaliação inicial (vermelho) e a sessão atual (verde). O paciente faz menos pausas longas e consegue transmitir ideias com mais clareza.
            </p>
          </div>
        </div>
      )}

      {mode === "convenio" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600">
              <tr>
                <th className="p-2.5">Biomarcador</th>
                <th className="p-2.5">T0 (Bruto)</th>
                <th className="p-2.5">T1 (Bruto)</th>
                <th className="p-2.5">SEM</th>
                <th className="p-2.5">MDC₉₅</th>
                <th className="p-2.5">Significância</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((row) => (
                <tr key={row.axis}>
                  <td className="p-2.5 font-medium text-[#0F172A]">{row.axis}</td>
                  <td className="p-2.5">{row.brutoT0}</td>
                  <td className="p-2.5">{row.brutoT1}</td>
                  <td className="p-2.5">{row.sem}</td>
                  <td className="p-2.5">{row.mdc95}</td>
                  <td className="p-2.5">
                    {row.superouMdc95 ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800">
                        Superou MDC₉₅
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                        Dentro da margem
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {mode === "fono" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4">
            <h3 className="mb-3 text-sm font-semibold text-[#0F172A]">Explicabilidade SHAP (Peso na Sugestão)</h3>
            <div className="space-y-2">
              {data.map((row) => (
                <div key={row.axis} className="flex items-center justify-between text-xs">
                  <span className="text-slate-700">{row.axis}</span>
                  <span className={row.shapPeso >= 0 ? "font-mono text-emerald-700" : "font-mono text-rose-700"}>
                    {row.shapPeso >= 0 ? `+${row.shapPeso.toFixed(2)}` : row.shapPeso.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <h3 className="mb-2 text-sm font-semibold text-[#0F172A]">Editor de Metas Terapêuticas (CIF)</h3>
            <textarea
              value={cifGoal}
              onChange={(e) => setCifGoal(e.target.value)}
              rows={5}
              className="w-full rounded-md border border-slate-300 p-2 text-xs text-[#0F172A] focus:border-[#0D9488] focus:outline-none"
            />
            <p className="mt-2 text-[11px] text-slate-500">
              Assistência por IA — Verificação e validação humana obrigatórias antes da assinatura ICP-Brasil.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
