"""Confere lib/laminas.json: protocolo existe no seed do saas-clinico, lâmina com protocolo tem PDF em
public/laminas/ (sem protocolo = só aba Literatura, PDF no VPS), toda lâmina traz tipo/area/especialidades/
ativos (filtros da Literatura), existe em lamina_mp/dados e não está em quarentena.
Uso: python scripts/check_laminas.py  (sai 1 se algo falhar)."""
import importlib.util
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
SEED = Path(r"C:\Users\leova\PycharmProjects\saas-clinico\src\app\platform\protocolos_seed.py")
LAMINA_DADOS = RAIZ.parent / "lamina_mp" / "dados"


def checar(mapa: dict, protocolos_seed: set[str]) -> list[str]:
    erros = []
    for slug in mapa["objetivos"]:
        if slug not in protocolos_seed:
            erros.append(f"objetivos: protocolo inexistente {slug}")
    vistos = set()
    for lam in mapa["laminas"]:
        s = lam["slug"]
        if s in vistos:
            erros.append(f"lamina duplicada {s}")
        vistos.add(s)
        if lam["protocolos"] and not (RAIZ / "public" / "laminas" / f"{s}.pdf").is_file():
            erros.append(f"{s}: PDF ausente em public/laminas")
        for k in ("area", "especialidades", "ativos"):
            if not isinstance(lam.get(k), list):
                erros.append(f"{s}: sem lista {k}")
        if not lam.get("tipo"):
            erros.append(f"{s}: sem tipo")
        dj = LAMINA_DADOS / f"{s}.json"
        if dj.is_file() and json.loads(dj.read_text(encoding="utf-8")).get("quarentena"):
            erros.append(f"{s}: lamina em QUARENTENA")
        for p in lam["protocolos"]:
            if p not in protocolos_seed:
                erros.append(f"{s}: protocolo inexistente {p}")
    return erros


def main() -> int:
    spec = importlib.util.spec_from_file_location("seed", SEED)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    seed = {p["slug"] for p in mod.PROTOCOLOS}
    mapa = json.loads((RAIZ / "lib" / "laminas.json").read_text(encoding="utf-8"))

    # controle negativo: um mapa quebrado TEM que reprovar
    fac = {"tipo": "lamina", "area": [], "especialidades": [], "ativos": []}
    ruim = {"objetivos": {"nao_existe": None}, "laminas": [{"slug": "fantasma", "titulo": "", "protocolos": ["x"], **fac},
                                                          {"slug": "sem_facetas", "titulo": "", "protocolos": []}]}
    # protocolo, PDF, protocolo da lamina + 3 listas e o tipo da lamina sem facetas
    assert len(checar(ruim, seed)) == 7, "check nao reprova mapa quebrado"

    erros = checar(mapa, seed)
    for e in erros:
        print("ERRO", e)
    sem = sorted(seed - {p for l in mapa["laminas"] for p in l["protocolos"]})
    lig = sum(1 for l in mapa["laminas"] if l["protocolos"])
    print(f"{len(mapa['laminas'])} laminas ({lig} no paciente), {len(seed) - len(sem)}/{len(seed)} protocolos com lamina")
    print("sem lamina:", ", ".join(sem))
    return 1 if erros else 0


if __name__ == "__main__":
    sys.exit(main())
