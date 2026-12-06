/** Lâminas técnicas (prescritor) liberadas na biblioteca.
 *  Fonte: lib/laminas.json (gerado por lamina_mp/publicar.py; checado por scripts/check_laminas.py).
 *  Com protocolo: aparecem no paciente e o PDF mora em public/laminas/.
 *  Sem protocolo: só na aba Literatura; o PDF mora no VPS (rewrite /laminas-acervo/* no next.config).
 *  shortcut: mapa vive no front; quando o backend ingerir lamina_mp (passo 2), vem da API. */
import dados from "./laminas.json";

export type Lamina = {
  slug: string;
  titulo: string;
  protocolos: string[];
  tipo: string;
  area: string[];
  especialidades: string[];
  ativos: string[];
};

export const LAMINAS: Lamina[] = dados.laminas;

export const laminaPdf = (l: Lamina) =>
  l.protocolos.length ? `/laminas/${l.slug}.pdf` : `/laminas-acervo/${l.slug}.pdf`;

/** Lâminas de um ou mais protocolos, sem repetir (paciente pode ter vários protocolos). */
export function laminasDosProtocolos(slugs: string[]): Lamina[] {
  const alvo = new Set(slugs);
  return LAMINAS.filter((l) => l.protocolos.some((p) => alvo.has(p)));
}

/** Valores distintos de uma faceta, em ordem alfabética pt-BR. */
export function facetas(campo: "area" | "especialidades"): string[] {
  return [...new Set(LAMINAS.flatMap((l) => l[campo]))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Filtro da aba Literatura: especialidade e área exatas; busca sem acento em título e ativos. */
export function filtrarLaminas(q: string, especialidade: string, area: string): Lamina[] {
  const termo = semAcento(q.trim());
  return LAMINAS.filter(
    (l) =>
      (!especialidade || l.especialidades.includes(especialidade)) &&
      (!area || l.area.includes(area)) &&
      (!termo || semAcento([l.titulo, ...l.ativos].join(" ")).includes(termo)),
  ).sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
}
