"""`20261213_02`: o desafio da guilda vale para o tópico escolhido (achado 28 dos testes dos jogos).

O comportamento foi ensaiado no banco de dev numa transação desfeita (ver o PR): com o tópico 306 as
3 questões saíram só dele, tópico de outra turma foi recusado, a chamada de sempre (sem tópico)
continuou funcionando e as permissões voltaram iguais. Aqui fica o que dá para travar sem banco.
"""

from io import StringIO

from alembic.script import ScriptDirectory

from app.db import migrations
from tests.test_migrations import _offline_alembic_config


def _sql(acao: str, faixa: str) -> str:
    output = StringIO()
    getattr(migrations.command, acao)(_offline_alembic_config(output), faixa, sql=True)
    return output.getvalue().replace("%%", "%")


def _upgrade_sql() -> str:
    return _sql("upgrade", "20261213_01:20261213_02")


def _downgrade_sql() -> str:
    return _sql("downgrade", "20261213_02:20261213_01")


def test_a_arvore_continua_com_uma_cabeca_e_vem_depois_da_retomada() -> None:
    scripts = ScriptDirectory.from_config(_offline_alembic_config())
    assert len(scripts.get_heads()) == 1
    assert scripts.get_revision("20261213_02").down_revision == "20261213_01"


def test_troca_a_funcao_em_vez_de_criar_uma_segunda() -> None:
    # Uma segunda função com o mesmo nome deixaria a chamada de sempre ambígua.
    sql = _upgrade_sql()
    assert "DROP FUNCTION IF EXISTS public.guilda_desafio_criar(uuid, text, integer, text, text, text, uuid);" in sql
    assert "p_topico_id bigint DEFAULT NULL::bigint" in sql


def test_o_topico_filtra_os_dois_sorteios_e_tem_de_ser_da_turma() -> None:
    sql = _upgrade_sql()
    assert sql.count("(p_topico_id IS NULL OR t.id = p_topico_id)") == 2
    assert "RAISE EXCEPTION 'guilda_desafio_topico_invalido'" in sql
    assert "tt.classe_id = v_g.classe_id" in sql


def test_so_authenticated_e_service_role_executam() -> None:
    for sql, assinatura in (
        (_upgrade_sql(), "guilda_desafio_criar(uuid, text, integer, text, text, text, uuid, bigint)"),
        (_downgrade_sql(), "guilda_desafio_criar(uuid, text, integer, text, text, text, uuid)"),
    ):
        assert f"REVOKE ALL ON FUNCTION public.{assinatura} FROM PUBLIC, anon;" in sql
        assert f"GRANT EXECUTE ON FUNCTION public.{assinatura} TO authenticated, service_role;" in sql


def test_a_descida_devolve_a_funcao_sem_topico() -> None:
    sql = _downgrade_sql()
    assert "DROP FUNCTION IF EXISTS public.guilda_desafio_criar(uuid, text, integer, text, text, text, uuid, bigint);" in sql
    assert "p_topico_id" not in sql.split("DROP FUNCTION IF EXISTS", 1)[1].split("\n", 1)[1]
