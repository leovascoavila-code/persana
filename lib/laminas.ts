/** Lâminas técnicas (prescritor) ligadas aos protocolos da biblioteca.
 *  Fonte: lib/laminas.json (checado por scripts/check_laminas.py); PDFs em public/laminas/.
 *  shortcut: mapa vive no front; quando o backend ingerir lamina_mp (passo 2), vem da API. */
import dados from "./laminas.json";

export type Lamina = { slug: string; titulo: string; protocolos: string[] };

export const LAMINAS: Lamina[] = dados.laminas;

export const laminaPdf = (slug: string) => `/laminas/${slug}.pdf`;

/** Lâminas de um ou mais protocolos, sem repetir (paciente pode ter vários protocolos). */
export function laminasDosProtocolos(slugs: string[]): Lamina[] {
  const alvo = new Set(slugs);
  return LAMINAS.filter((l) => l.protocolos.some((p) => alvo.has(p)));
}
