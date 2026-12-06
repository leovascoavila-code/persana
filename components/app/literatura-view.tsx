"use client";

/** Literatura — toda lâmina técnica liberada na biblioteca (com ou sem protocolo) — view Tinta.
 * Dado estático (lib/laminas.json, gerado por lamina_mp/publicar.py): não depende de login.
 * Filtros por especialidade e área + busca sem acento em título e ativos. Material do prescritor. */
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { LAMINAS, facetas, filtrarLaminas, laminaPdf } from "@/lib/laminas";

const ESPECIALIDADES = facetas("especialidades");
const AREAS = facetas("area");

const campo =
  "w-full rounded-md border border-border bg-bg-1 px-3 py-2 text-[14px] text-text-1 placeholder:text-text-3 focus:border-brand-500 focus:outline-none";

export function LiteraturaView() {
  const [q, setQ] = React.useState("");
  const [esp, setEsp] = React.useState("");
  const [area, setArea] = React.useState("");
  const lista = React.useMemo(() => filtrarLaminas(q, esp, area), [q, esp, area]);
  const filtrando = q || esp || area;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-[32px] leading-tight text-text-1">Literatura</h1>
        <p className="mt-1 text-[14px] text-text-2">
          {LAMINAS.length} lâminas técnicas liberadas para o prescritor, com a evidência de cada fórmula.
        </p>
      </header>

      <Card>
        <CardBody>
          <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <label className="block">
              <span className="mb-1 block text-[12px] text-text-3">Buscar por título ou ativo</span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ex.: azul de metileno, melatonina, acne"
                className={campo}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12px] text-text-3">Especialidade</span>
              <select value={esp} onChange={(e) => setEsp(e.target.value)} className={campo}>
                <option value="">Todas</option>
                {ESPECIALIDADES.map((e) => (
                  <option key={e}>{e}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[12px] text-text-3">Área</span>
              <select value={area} onChange={(e) => setArea(e.target.value)} className={campo}>
                <option value="">Todas</option>
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 text-[13px] text-text-3">
            <span className="tabular-nums" aria-live="polite">
              {lista.length} de {LAMINAS.length}
            </span>
            {filtrando && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setEsp("");
                  setArea("");
                }}
                className="text-brand-300 hover:text-brand-400"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </CardBody>
      </Card>

      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {lista.map((l) => (
          <li key={l.slug}>
            <a
              href={laminaPdf(l)}
              target="_blank"
              rel="noopener"
              className="block h-full rounded-[12px] border border-border bg-bg-1 p-4 transition-colors hover:border-brand-500 focus-visible:border-brand-500"
            >
              <p className="font-serif text-[17px] leading-snug text-text-1">{l.titulo}</p>
              {l.ativos.length > 0 && (
                <p className="mt-1 line-clamp-2 text-[13px] text-text-2">{l.ativos.join(" · ")}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {l.especialidades.map((e) => (
                  <Badge key={e} variant="neutral">
                    {e}
                  </Badge>
                ))}
                {l.protocolos.length > 0 && <Badge variant="brand">ligada a protocolo</Badge>}
              </div>
              <p className="mt-3 text-[12px] text-text-3">PDF · abre em nova aba</p>
            </a>
          </li>
        ))}
      </ul>

      {lista.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Nenhuma lâmina com esses filtros</CardTitle>
          </CardHeader>
          <CardBody>
            <p className="text-[13px] text-text-2">Tente outra especialidade ou um termo mais curto.</p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
