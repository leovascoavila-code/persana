/** Exames structured-first (Onda 6) — proveniência + roteamento de revisão. */

export type Fonte = "api" | "qr" | "template" | "manual" | "ocr";

export type ResultadoExame = {
  id: string;
  analito: string;
  valor: string | null;
  valor_num: number | null;
  unidade: string | null;
  ref_min: number | null;
  ref_max: number | null;
  flag: string | null;
  origem_ia: boolean;
  status_revisao: string;
  loinc: string | null;
  flag_funcional: string | null;
  fonte: Fonte;
  confianca: number | null;
  prioridade_revisao: "baixa" | "alta";
};

export type ExameDetalhe = {
  id: string;
  patient_id: string;
  data_coleta: string | null;
  laboratorio: string | null;
  status: string;
  fonte: Fonte;
  confianca: number | null;
  resultados: ResultadoExame[];
};

// hierarquia structured-first (melhor -> pior)
export const HIERARQUIA: Fonte[] = ["api", "qr", "template", "manual", "ocr"];

export const FONTE_LABEL: Record<Fonte, string> = {
  api: "API do laboratório",
  qr: "QR do laudo",
  template: "Template conhecido",
  manual: "Digitação manual",
  ocr: "OCR (IA)",
};

export const FONTE_BADGE: Record<Fonte, "ok" | "accent" | "warn" | "neutral"> = {
  api: "ok",
  qr: "ok",
  template: "accent",
  manual: "accent",
  ocr: "warn",
};

export function estruturada(f: Fonte): boolean {
  return f === "api" || f === "qr" || f === "template";
}

export const MOCK_EXAME: ExameDetalhe = {
  id: "mock",
  patient_id: "mock",
  data_coleta: "2026-07-18",
  laboratorio: "Laboratório Central (HL7)",
  status: "extraido",
  fonte: "api",
  confianca: 0.98,
  resultados: [
    { id: "1", analito: "Glicose", valor: "92", valor_num: 92, unidade: "mg/dL", ref_min: 70, ref_max: 99, flag: "normal", origem_ia: false, status_revisao: "pendente", loinc: "2345-7", flag_funcional: "ideal", fonte: "api", confianca: 0.99, prioridade_revisao: "baixa" },
    { id: "2", analito: "TSH", valor: "3.8", valor_num: 3.8, unidade: "uUI/mL", ref_min: 0.4, ref_max: 4.0, flag: "normal", origem_ia: false, status_revisao: "pendente", loinc: "3016-3", flag_funcional: "subotimo", fonte: "api", confianca: 0.99, prioridade_revisao: "baixa" },
    { id: "3", analito: "Vitamina D", valor: "28", valor_num: 28, unidade: "ng/mL", ref_min: 30, ref_max: 100, flag: "baixo", origem_ia: false, status_revisao: "pendente", loinc: "1989-3", flag_funcional: "fora", fonte: "template", confianca: 0.92, prioridade_revisao: "baixa" },
    { id: "4", analito: "Ferritina", valor: "45", valor_num: 45, unidade: "ng/mL", ref_min: 30, ref_max: 400, flag: "normal", origem_ia: true, status_revisao: "pendente", loinc: "2276-4", flag_funcional: "subotimo", fonte: "ocr", confianca: null, prioridade_revisao: "alta" },
  ],
};

export const MOCK_EXAMES_LISTA = [
  { id: "mock", data_coleta: "2026-07-18", laboratorio: "Laboratório Central (HL7)", status: "extraido", fonte: "api" as Fonte },
];

// ── 042: modelos de valores de referência + grupos + solicitações ──

export type RefModelo = {
  slug: string;
  nome: string;
  descricao: string | null;
  origem: string | null;
  n_faixas: number;
  embutido: boolean;
};

export type OrientacaoMarcador = {
  resumo: string;
  conduta: string | null;
  classe_evidencia: "A" | "B" | "C" | "D";
  referencias: { ref: string; url?: string }[];
};

export type PainelMarcador = {
  marker_key: string;
  nome: string;
  unidade: string | null;
  coletado: boolean;
  valor: string | null;
  valor_num: number | null;
  data_coleta: string | null;
  status_revisao: string | null;
  flag_funcional: string | null;
  direcao: "alto" | "baixo" | null;
  faixa_modelo: (number | null)[] | null;
  faixa_lab: (number | null)[] | null;
  /** de onde veio a faixa exibida: do modelo escolhido, do catálogo (fallback
   * rotulado quando o modelo não cobre o marcador) ou do laboratório. */
  faixa_origem?: "modelo" | "catalogo" | "laboratorio" | null;
  orientacao: OrientacaoMarcador | null;
};

export type PainelGrupo = {
  grupo: { slug: string; nome: string; descricao: string | null };
  modelo: string;
  patient_id: string;
  cobertura: { coletados: number; total: number };
  marcadores: PainelMarcador[];
};

export type SolicitacaoModelo = {
  slug: string;
  nome: string;
  publico: "M" | "F" | "todos" | null;
  itens: string[];
  fonte: string | null;
};

// Nomenclatura MP de evidência (A CONSAGRADA → D EMERGENTE). Vermelho NUNCA
// para evidência (reservado a danger) — por isso os badges param no neutral.
export const EVIDENCIA_LABEL: Record<string, string> = {
  A: "A · Consagrada",
  B: "B · Validada",
  C: "C · Pioneira",
  D: "D · Emergente",
};

export const EVIDENCIA_BADGE: Record<string, "accent" | "ok" | "warn" | "neutral"> = {
  A: "accent",
  B: "ok",
  C: "warn",
  D: "neutral",
};

export const MOCK_MODELOS: RefModelo[] = [
  { slug: "lair", nome: "Mapa Clínico (funcional)", descricao: "Faixas ideais do catálogo de marcadores.", origem: null, n_faixas: 0, embutido: true },
  { slug: "laboratorio", nome: "Laboratório do laudo", descricao: "Só a faixa impressa no laudo.", origem: null, n_faixas: 0, embutido: true },
  { slug: "onecode", nome: "ONECODE — valores ideais", descricao: "Alvos funcionais sugeridos por prescritor (opinião de especialista).", origem: "ONECODE 2026", n_faixas: 64, embutido: false },
];

export const MOCK_PAINEL_INTESTINAL: PainelGrupo = {
  grupo: {
    slug: "avaliacao_intestinal",
    nome: "Avaliação intestinal",
    descricao: "Painel de saúde intestinal (função pancreática, inflamação, permeabilidade, aminas, AGCC).",
  },
  modelo: "lair",
  patient_id: "mock",
  cobertura: { coletados: 4, total: 24 },
  marcadores: [
    {
      marker_key: "calprotectina fecal", nome: "Calprotectina Fecal", unidade: "mcg/g",
      coletado: true, valor: "198", valor_num: 198, data_coleta: "2026-07-18",
      status_revisao: "confirmado", flag_funcional: "fora", direcao: "alto",
      faixa_modelo: [0, 50], faixa_lab: [0, 50],
      orientacao: {
        resumo: "Inflamação da mucosa intestinal; marcador com guideline formal (AGA 2023).",
        conduta: ">120: investigar a fonte de inflamação (considerar avaliação endoscópica). >250: alto risco de DII ativa.",
        classe_evidencia: "A",
        referencias: [{ ref: "Singh S et al., Gastroenterology 2023 — AGA guideline" }],
      },
    },
    {
      marker_key: "elastase fecal pancreatica", nome: "Elastase Fecal Pancreática", unidade: "mcg/g",
      coletado: true, valor: "319", valor_num: 319, data_coleta: "2026-07-18",
      status_revisao: "confirmado", flag_funcional: "ideal", direcao: null,
      faixa_modelo: [200, 500], faixa_lab: [200, 999], orientacao: null,
    },
    {
      marker_key: "zonulina fecal", nome: "Zonulina Fecal", unidade: "ng/mL",
      coletado: true, valor: "35", valor_num: 35, data_coleta: "2026-07-18",
      status_revisao: "pendente", flag_funcional: "ideal", direcao: null,
      faixa_modelo: [0, 80], faixa_lab: [0, 80], orientacao: null,
    },
    {
      marker_key: "butirato fecal", nome: "Butirato Fecal", unidade: "umol/g",
      coletado: true, valor: "3.1", valor_num: 3.1, data_coleta: "2026-07-18",
      status_revisao: "pendente", flag_funcional: "subotimo", direcao: null,
      faixa_modelo: [5.9, 10.7], faixa_lab: [1.12, 15.5], orientacao: null,
    },
    {
      marker_key: "lactoferrina fecal", nome: "Lactoferrina Fecal", unidade: "ng/mL",
      coletado: false, valor: null, valor_num: null, data_coleta: null,
      status_revisao: null, flag_funcional: null, direcao: null,
      faixa_modelo: null, faixa_lab: null, orientacao: null,
    },
  ],
};

export const MOCK_SOLICITACOES: SolicitacaoModelo[] = [
  {
    slug: "avaliacao_intestinal",
    nome: "Avaliação intestinal (painel tipo COPROMAX)",
    publico: "todos",
    itens: ["Calprotectina fecal", "Elastase pancreática fecal", "Zonulina fecal", "…"],
    fonte: "Painel COPROMAX",
  },
  {
    slug: "onecode_mulheres_2026",
    nome: "Check-up funcional — Mulheres (ONECODE 2026)",
    publico: "F",
    itens: ["Hemograma", "Glicemia de jejum, HOMA-IR…", "TSH, T4L, T3L, T3R, Anti-TPO", "…"],
    fonte: "ONECODE 2026",
  },
];
