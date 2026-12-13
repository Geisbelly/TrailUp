"""`20261213_01`: a retomada do login ("Bom te ver de volta") não sai no primeiro acesso.

Mesmo banco do e2e da `20261120_02`, com a `20261213_01` por cima. Aluno C (Conqueror, estudando
Frações). Dados sintéticos.
"""

from __future__ import annotations

from tests import _f5_banco as f5
from tests import test_e2e_notificacao_rotina_com_o_topico_do_aluno as rotina

pytestmark = f5.e2e

M = f5.modulo("20261213_01_retomada_so_com_sessao_anterior.py")
C = rotina.C


def _banco():
    return f5.banco(*rotina._banco_args(), *f5.sql_de(M))


def _retomada(c) -> tuple[str, dict]:
    return c.execute(
        "SELECT status, contexto FROM public.notificacoes_pendentes"
        " WHERE aluno_id = %s AND tipo = 'retomada_login' ORDER BY id DESC LIMIT 1",
        (C,),
    ).fetchone()


def _sessao_de_antes(c) -> None:
    c.execute(
        "INSERT INTO public.aluno_sessoes_app (aluno_id, origem, plataforma, timezone, iniciada_em, encerrada_em, atualizado_em)"
        " VALUES (%s, 'login', 'android', 'America/Sao_Paulo', now() - interval '2 days',"
        " now() - interval '2 days', now() - interval '2 days')",
        (C,),
    )


def test_primeiro_acesso_nao_diz_bom_te_ver_de_volta():
    with _banco() as c:
        rotina._semear(c)
        rotina.fala._login(c, C)
        status, contexto = _retomada(c)
        caixa = rotina.fala._caixa(c, C, "retomada_login")

    assert status == "suprimida"
    assert contexto["suprimida_por"] == "primeiro_acesso"
    assert caixa == []


def test_quem_ja_veio_antes_recebe_a_retomada():
    with _banco() as c:
        rotina._semear(c)
        _sessao_de_antes(c)
        rotina.fala._login(c, C)
        status, contexto = _retomada(c)
        caixa = rotina.fala._caixa(c, C, "retomada_login")

    assert status in ("pendente", "entregue")
    assert "suprimida_por" not in contexto
    assert len(caixa) == 1


def test_a_linha_suprimida_guarda_o_texto_que_teria_saido():
    # O gatilho do texto roda depois deste (ordem alfabética): a análise vê a frase que não saiu.
    with _banco() as c:
        rotina._semear(c)
        rotina.fala._login(c, C)
        (titulo,) = c.execute(
            "SELECT titulo FROM public.notificacoes_pendentes WHERE aluno_id = %s AND tipo = 'retomada_login'",
            (C,),
        ).fetchone()

    assert titulo and "{nome}" not in titulo
