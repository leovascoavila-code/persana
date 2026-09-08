"use client";

/** Exames structured-first (Onda 6) + modelos de referência/grupos (042) — Tinta.
 * Deslogado: MOCK. Logado: busca paciente → GET /exames/paciente → /exames/{id}.
 * Erro: mock + banner. Cada resultado mostra DE ONDE veio (fonte + confiança) e a
 * prioridade de revisão; structured entra 'pendente' — o médico confirma (invariante).
 * 042: o profissional ESCOLHE o modelo de valores de referência (Mapa Clínico /
 * laboratório / ONECODE…), lê o painel "Avaliação intestinal" com orientação por
 * marcador FORA da faixa (classe de evidência A→D; apoio à decisão, nunca
 * prescrição automática) e usa os modelos de solicitação como checklist. */
import * as React from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { useAuth } from "@/components/app/auth";
import { api } from "@/lib/api";
import {
  EVIDENCIA_BADGE,
  EVIDENCIA_LABEL,
  FONTE_BADGE,
  FONTE_LABEL,
  HIERARQUIA,
  MOCK_EXAME,
  MOCK_MODELOS,
  MOCK_PAINEL_INTESTINAL,
  MOCK_SOLICITACOES,
  estruturada,
  type ExameDetalhe,
  type Fonte,
  type PainelGrupo,
  type RefModelo,
  type SolicitacaoModelo,
} from "@/lib/exames";

const inputCls =
  "w-full rounded-md border border-border bg-bg-1 px-3 py-1.5 text-sm text-text-1 placeholder:text-text-3 focus:border-brand-500 focus:outline-none";

function flagFuncBadge(f: string | null): "ok" | "warn" | "danger" | "neutral" {
  if (f === "ideal") return "ok";
  if (f === "subotimo") return "warn";
  if (f === "fora") return "danger";
  return "neutral";
}

function faixaFmt(fx: (number | null)[] | null): string {
  if (!fx) return "—";
  const [lo, hi] = fx;
  if (lo !== null && hi !== null) return `${lo}–${hi}`;
  if (hi !== null) return `≤ ${hi}`;
  if (lo !== null) return `≥ ${lo}`;
  return "—";
}

export function ExamesView() {
  const { authed } = useAuth();
  // null = autenticado e sem exame carregado. Dado real de paciente passa por
  // aqui: falha de API NUNCA pode cair em MOCK, senão o médico lê valor
  // laboratorial fictício sob o nome do paciente certo.
  const [exame, setExame] = React.useState<ExameDetalhe | null>(MOCK_EXAME);
  const [mock, setMock] = React.useState(true);
  const [erro, setErro] = React.useState<string | null>(null);
  const [q, setQ] = React.useState("");
  const [lista, setLista] = React.useState<{ id: string; nome: string }[]>([]);
  const [pid, setPid] = React.useState<string | null>(null);

  // 042: modelo de referência selecionável + painel do grupo + solicitações
  const [modelos, setModelos] = React.useState<RefModelo[]>(MOCK_MODELOS);
  const [modelo, setModelo] = React.useState("lair");
  const [painel, setPainel] = React.useState<PainelGrupo | null>(MOCK_PAINEL_INTESTINAL);
  const [solicitacoes, setSolicitacoes] = React.useState<SolicitacaoModelo[]>(MOCK_SOLICITACOES);
  const [solicitacao, setSolicitacao] = React.useState<string>("");
  const [mapeando, setMapeando] = React.useState(false);
  const [aberto, setAberto] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authed) {
      setMock(true);
      setExame(MOCK_EXAME);
      setPainel(MOCK_PAINEL_INTESTINAL);
      setModelos(MOCK_MODELOS);
      setSolicitacoes(MOCK_SOLICITACOES);
      setPid(null);
      return;
    }
    // autenticado: limpa a prévia antes de buscar o real. Sem fallback pra MOCK —
    // modelo de referência fictício classificaria resultado real contra faixa
    // inventada, e sem banner, porque `mock` só é ligado por abrir().
    setMock(false);
    setExame(null);
    setPainel(null);
    api
      .examesModelos()
      .then(setModelos)
      .catch((e) => {
        setModelos([]);
        setErro(e instanceof Error ? e.message : "falha ao carregar modelos de referência");
      });
    api
      .examesSolicitacoes()
      .then(setSolicitacoes)
      .catch(() => setSolicitacoes([]));
  }, [authed]);

  const carregarPainel = React.useCallback(
    async (paciente: string, mdl: string) => {
      try {
        const p = await api.examesGrupoPaciente("avaliacao_intestinal", paciente, mdl);
        setPainel(p);
      } catch {
        setPainel(null);
      }
    },
    []
  );

  React.useEffect(() => {
    if (authed && pid) void carregarPainel(pid, modelo);
  }, [authed, pid, modelo, carregarPainel]);

  async function buscar() {
    if (!authed) return;
    try {
      const ps = await api.patients(q);
      setLista(ps);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "falha na busca");
    }
  }

  async function abrir(paciente: string) {
    try {
      setPid(paciente);
      const exs = await api.exames(paciente);
      if (!exs.length) {
        setErro("paciente sem exames");
        return;
      }
      const det = await api.exameDetalhe(exs[0].id);
      setExame(det);
      setMock(false);
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "falha ao abrir exame");
      setExame(null);
      setMock(false);
    }
  }

  async function mapear() {
    if (!authed || !pid) return;
    setMapeando(true);
    try {
      await api.examesMapear(pid, modelo);
      const exs = await api.exames(pid);
      if (exs.length) setExame(await api.exameDetalhe(exs[0].id));
      await carregarPainel(pid, modelo);
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "falha ao mapear");
    } finally {
      setMapeando(false);
    }
  }

  const solicitacaoSel = solicitacoes.find((s) => s.slug === solicitacao) ?? null;
  const modeloSel = modelos.find((m) => m.slug === modelo) ?? null;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-accent-300">
            Structured-first
          </p>
          <h1 className="mt-1 font-serif text-[26px] font-semibold tracking-[-0.01em] text-text-1">
            Exames
          </h1>
          <p className="mt-1 text-[13px] text-text-3">
            Prefira a fonte estruturada; cada resultado rastreia de onde veio e quanto revisar.
          </p>
        </div>
        {(mock || erro) && (
          <Badge variant="warn">{erro ? `sem conexão — ${erro}` : "prévia (deslogado)"}</Badge>
        )}
      </div>

      {authed && (
        <div className="mb-4 flex gap-2">
          <input
            className={inputCls}
            placeholder="Buscar paciente…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && buscar()}
          />
          {lista.length > 0 && (
            <select className={inputCls} onChange={(e) => e.target.value && abrir(e.target.value)}>
              <option value="">selecione…</option>
              {lista.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* 042: modelo de valores de referência escolhido pelo profissional */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Modelo de valores de referência</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="flex flex-wrap items-center gap-2">
            <select
              className={`${inputCls} max-w-xs`}
              value={modelo}
              onChange={(e) => setModelo(e.target.value)}
            >
              {modelos.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.nome}
                  {!m.embutido && m.n_faixas ? ` (${m.n_faixas} faixas)` : ""}
                </option>
              ))}
            </select>
            {authed && pid && (
              <button
                className="rounded-md border border-border bg-bg-1 px-3 py-1.5 text-sm text-text-1 hover:border-brand-500 disabled:opacity-50"
                onClick={mapear}
                disabled={mapeando}
              >
                {mapeando ? "Mapeando…" : "Mapear marcadores com este modelo"}
              </button>
            )}
          </div>
          {modeloSel?.descricao && (
            <p className="mt-2 text-[12px] text-text-3">{modeloSel.descricao}</p>
          )}
          <p className="mt-1 text-[12px] text-text-3">
            <strong className="text-text-2">subótimo</strong> = dentro da faixa do laboratório,
            fora da faixa do modelo. Marcador sem faixa no modelo escolhido fica sem flag — não
            cai em outro modelo em silêncio.
          </p>
        </CardBody>
      </Card>

      {/* legenda: hierarquia de fontes */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Hierarquia de fontes</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-text-3">
            {HIERARQUIA.map((f, i) => (
              <React.Fragment key={f}>
                <Badge variant={FONTE_BADGE[f]}>{FONTE_LABEL[f]}</Badge>
                {i < HIERARQUIA.length - 1 && <span className="text-text-3">›</span>}
              </React.Fragment>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-text-3">
            Estruturada (API/QR/template) entra sem OCR. Toda fonte entra{" "}
            <strong className="text-text-2">pendente</strong> — o médico confirma o uso oficial; a
            confiança só decide a prioridade de revisão.
          </p>
        </CardBody>
      </Card>

      {!exame ? (
        <Card className="mb-4">
          <CardBody>
            <p className="text-[13px] text-text-3">
              {erro
                ? "Não foi possível carregar o exame. Nenhum resultado é exibido — recarregue ou tente outro paciente."
                : "Selecione um paciente para ver os exames."}
            </p>
          </CardBody>
        </Card>
      ) : (
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>
            {exame.laboratorio || "Exame"} · {exame.data_coleta || "—"}{" "}
            <Badge variant={FONTE_BADGE[exame.fonte as Fonte]}>{FONTE_LABEL[exame.fonte as Fonte]}</Badge>
          </CardTitle>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <TR>
                  <TH>Analito</TH>
                  <TH>Valor</TH>
                  <TH>Funcional</TH>
                  <TH>Fonte</TH>
                  <TH>Confiança</TH>
                  <TH>Revisão</TH>
                </TR>
              </THead>
              <tbody>
                {exame.resultados.map((r) => (
                  <TR key={r.id}>
                    <TD>{r.analito}</TD>
                    <TD>
                      {r.valor}
                      {r.unidade ? ` ${r.unidade}` : ""}
                    </TD>
                    <TD>
                      {r.flag_funcional ? (
                        <Badge variant={flagFuncBadge(r.flag_funcional)}>{r.flag_funcional}</Badge>
                      ) : (
                        "—"
                      )}
                    </TD>
                    <TD>
                      <Badge variant={FONTE_BADGE[r.fonte]}>{r.fonte}</Badge>
                      {!estruturada(r.fonte) && r.origem_ia && (
                        <span className="ml-1 text-[11px] text-text-3">IA</span>
                      )}
                    </TD>
                    <TD>{r.confianca === null ? "—" : `${Math.round(r.confianca * 100)}%`}</TD>
                    <TD>
                      <Badge variant={r.prioridade_revisao === "baixa" ? "ok" : "warn"}>
                        {r.prioridade_revisao}
                      </Badge>
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          </div>
        </CardBody>
      </Card>
      )}

      {/* 042: painel do grupo Avaliação intestinal */}
      {painel && (
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>
              {painel.grupo.nome}{" "}
              <Badge variant="neutral">
                {painel.cobertura.coletados}/{painel.cobertura.total} coletados
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardBody>
            {painel.grupo.descricao && (
              <p className="mb-3 text-[12px] text-text-3">{painel.grupo.descricao}</p>
            )}
            <div className="overflow-x-auto">
              <Table>
                <THead>
                  <TR>
                    <TH>Marcador</TH>
                    <TH>Valor</TH>
                    <TH>Faixa do modelo</TH>
                    <TH>Funcional</TH>
                    <TH>Orientação</TH>
                  </TR>
                </THead>
                <tbody>
                  {painel.marcadores.map((m) => (
                    <React.Fragment key={m.marker_key}>
                      <TR>
                        <TD>
                          {m.nome}
                          {!m.coletado && (
                            <span className="ml-2 text-[11px] text-text-3">não coletado</span>
                          )}
                        </TD>
                        <TD>
                          {m.coletado ? (
                            <>
                              {m.valor}
                              {m.unidade ? ` ${m.unidade}` : ""}
                              {m.direcao && (
                                <span className="ml-1 text-[11px] text-text-3">
                                  ({m.direcao})
                                </span>
                              )}
                            </>
                          ) : (
                            "—"
                          )}
                        </TD>
                        <TD>
                          {faixaFmt(m.faixa_modelo ?? m.faixa_lab)}
                          {m.faixa_origem === "catalogo" && painel.modelo !== "lair" && (
                            <span className="ml-1 text-[11px] text-text-3">(catálogo)</span>
                          )}
                        </TD>
                        <TD>
                          {m.flag_funcional ? (
                            <Badge variant={flagFuncBadge(m.flag_funcional)}>
                              {m.flag_funcional}
                            </Badge>
                          ) : (
                            "—"
                          )}
                        </TD>
                        <TD>
                          {m.orientacao ? (
                            <button
                              className="inline-flex items-center gap-1 text-left"
                              onClick={() =>
                                setAberto(aberto === m.marker_key ? null : m.marker_key)
                              }
                            >
                              <Badge variant={EVIDENCIA_BADGE[m.orientacao.classe_evidencia]}>
                                {EVIDENCIA_LABEL[m.orientacao.classe_evidencia]}
                              </Badge>
                              <span className="text-[11px] text-text-3">
                                {aberto === m.marker_key ? "fechar" : "ver"}
                              </span>
                            </button>
                          ) : (
                            "—"
                          )}
                        </TD>
                      </TR>
                      {m.orientacao && aberto === m.marker_key && (
                        <TR>
                          <TD colSpan={5}>
                            <div className="rounded-md border border-border bg-bg-1 p-3 text-[12px]">
                              <p className="text-text-2">{m.orientacao.resumo}</p>
                              {m.orientacao.conduta && (
                                <p className="mt-1 text-text-3">{m.orientacao.conduta}</p>
                              )}
                              {m.orientacao.referencias.length > 0 && (
                                <ul className="mt-2 list-disc pl-4 text-text-3">
                                  {m.orientacao.referencias.map((r, i) => (
                                    <li key={i}>
                                      {r.url ? (
                                        <a
                                          className="underline decoration-border underline-offset-2 hover:text-text-2"
                                          href={r.url}
                                          target="_blank"
                                          rel="noreferrer"
                                        >
                                          {r.ref}
                                        </a>
                                      ) : (
                                        r.ref
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </TD>
                        </TR>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </Table>
            </div>
            <p className="mt-3 text-[12px] text-text-3">
              Orientação aparece só para valor <strong className="text-text-2">fora</strong> da
              faixa (subótimo não é problema clínico) e é apoio à decisão do profissional com a
              classe de evidência declarada — nunca prescrição automática.
            </p>
          </CardBody>
        </Card>
      )}

      {/* 042: modelos de solicitação de exames */}
      <Card>
        <CardHeader>
          <CardTitle>Modelos de solicitação</CardTitle>
        </CardHeader>
        <CardBody>
          <select
            className={`${inputCls} max-w-md`}
            value={solicitacao}
            onChange={(e) => setSolicitacao(e.target.value)}
          >
            <option value="">escolha um modelo…</option>
            {solicitacoes.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.nome}
                {s.publico && s.publico !== "todos" ? ` (${s.publico})` : ""}
              </option>
            ))}
          </select>
          {solicitacaoSel && (
            <>
              <ul className="mt-3 list-disc pl-5 text-[13px] text-text-2">
                {solicitacaoSel.itens.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              {solicitacaoSel.fonte && (
                <p className="mt-2 text-[11px] text-text-3">Fonte: {solicitacaoSel.fonte}</p>
              )}
            </>
          )}
        </CardBody>
      </Card>
    </>
  );
}
