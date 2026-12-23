"""Conciliação de cliente e motorista para o IRIS OCR.

Cliente: só entra nome que resolve para um cadastro ativo da pesquisa.
Motorista: compara com nomes já lançados. Grafia próxima usa o registro
anterior; nome ou sobrenome claramente diferente permanece como lido.
"""

from __future__ import annotations

import re
import unicodedata
from difflib import SequenceMatcher

from apps.faturamento.models import chave_nome_cliente

from .clientes_cadastro import _cadastros_pesquisa_ativos, _label_cadastro, _nomes_cadastro
from .models import PesquisaSatisfacao

_PARTICULAS = frozenset({'de', 'da', 'do', 'dos', 'das', 'e', 'di', 'du'})
_SUFIXOS = frozenset({
    'ltda', 'me', 'eireli', 'sa', 's', 'a', 'epp', 'mei', 'cia', 'comercio',
    'industria', 'ind', 'com', 'eireli', 'limitada',
})


def _sem_acento(value: str) -> str:
    texto = unicodedata.normalize('NFKD', value or '')
    return ''.join(ch for ch in texto if not unicodedata.combining(ch))


def _palavras(value: str) -> list[str]:
    texto = _sem_acento(value).casefold()
    return [parte for parte in re.split(r'[^a-z0-9]+', texto) if parte]


def _tokens_cliente(value: str) -> list[str]:
    return [parte for parte in _palavras(value) if parte not in _SUFIXOS and len(parte) >= 3]


def _tokens_motorista(value: str) -> list[str]:
    return [parte for parte in _palavras(value) if parte not in _PARTICULAS]


def _ratio(left: str, right: str) -> float:
    if not left or not right:
        return 0.0
    if left == right:
        return 1.0
    return SequenceMatcher(None, left, right).ratio()


def _distancia(left: str, right: str) -> int:
    if left == right:
        return 0
    if not left:
        return len(right)
    if not right:
        return len(left)
    anterior = list(range(len(right) + 1))
    for i, ca in enumerate(left, start=1):
        atual = [i]
        for j, cb in enumerate(right, start=1):
            custo = 0 if ca == cb else 1
            atual.append(min(atual[j - 1] + 1, anterior[j] + 1, anterior[j - 1] + custo))
        anterior = atual
    return anterior[-1]


def _proximo(left: str, right: str) -> bool:
    if not left or not right:
        return False
    if left == right:
        return True
    limite = 1 if min(len(left), len(right)) <= 5 else 2
    if _distancia(left, right) <= limite:
        return True
    return _ratio(left, right) >= 0.82


def _claramente_diferente(left: str, right: str) -> bool:
    if not left or not right:
        return True
    if _proximo(left, right):
        return False
    return _ratio(left, right) < 0.72 and _distancia(left, right) > 2


def catalogo_clientes() -> list[dict]:
    opcoes = []
    for cadastro in _cadastros_pesquisa_ativos():
        label = _label_cadastro(cadastro)
        if not label:
            continue
        value = cadastro.chave_cadastro() if (cadastro.codigo or '').strip() else label
        aliases = []
        seen = set()
        for nome in _nomes_cadastro(cadastro):
            chave = chave_nome_cliente(nome)
            if not chave or chave in seen:
                continue
            seen.add(chave)
            aliases.append(nome)
        opcoes.append({'value': value, 'label': label, 'aliases': aliases})
    return opcoes


def nomes_motoristas() -> list[str]:
    from collections import Counter

    variacoes: dict[str, Counter] = {}
    nomes = (
        PesquisaSatisfacao.objects.exclude(motorista='')
        .values_list('motorista', flat=True)
    )
    for nome in nomes:
        nome = (nome or '').strip()
        if not nome:
            continue
        variacoes.setdefault(nome.upper(), Counter())[nome] += 1
    return sorted(
        (contador.most_common(1)[0][0] for contador in variacoes.values()),
        key=str.upper,
    )


def _nota_cliente(ocr: str, aliases: list[str]) -> float:
    chave_ocr = chave_nome_cliente(ocr)
    if not chave_ocr:
        return 0.0
    tokens_ocr = set(_tokens_cliente(ocr))
    melhor = 0.0
    for alias in aliases:
        chave_alias = chave_nome_cliente(alias)
        if not chave_alias:
            continue
        if chave_alias == chave_ocr:
            return 1.0
        if len(chave_alias) >= 5 and (chave_alias in chave_ocr or chave_ocr in chave_alias):
            melhor = max(melhor, 0.94)
            continue
        tokens_alias = set(_tokens_cliente(alias))
        if not tokens_alias or not tokens_ocr:
            continue
        comuns = tokens_ocr & tokens_alias
        if not comuns:
            continue
        cobertura = len(comuns) / len(tokens_alias)
        precisao = len(comuns) / len(tokens_ocr)
        if cobertura >= 0.99 and len(tokens_alias) >= 1 and max(len(item) for item in tokens_alias) >= 4:
            melhor = max(melhor, 0.9)
        elif cobertura >= 0.66 and precisao >= 0.5:
            melhor = max(melhor, 0.72 + 0.2 * cobertura)
        else:
            melhor = max(melhor, _ratio(chave_ocr, chave_alias) * 0.8)
    return melhor


def conciliar_cliente(ocr: str, catalogo: list[dict] | None = None) -> dict:
    texto = (ocr or '').strip()
    catalogo = catalogo if catalogo is not None else catalogo_clientes()
    vazio = {'matched': False, 'value': '', 'label': '', 'lido': texto}
    if not texto or not catalogo:
        return vazio

    notas = []
    for item in catalogo:
        nota = _nota_cliente(texto, item.get('aliases') or [item.get('label') or ''])
        if nota > 0:
            notas.append((nota, item))
    if not notas:
        return vazio
    notas.sort(key=lambda par: par[0], reverse=True)
    melhor_nota, melhor = notas[0]
    segunda = notas[1][0] if len(notas) > 1 else 0.0
    if melhor_nota < 0.78:
        return vazio
    if segunda >= 0.78 and (melhor_nota - segunda) < 0.08 and melhor_nota < 0.99:
        return vazio
    return {
        'matched': True,
        'value': melhor['value'],
        'label': melhor['label'],
        'lido': texto,
    }


def conciliar_motorista(ocr: str, nomes: list[str] | None = None) -> dict:
    texto = re.sub(r'\s+', ' ', (ocr or '').strip())
    nomes = nomes if nomes is not None else nomes_motoristas()
    if not texto:
        return {'matched': False, 'nome': '', 'lido': '', 'novo': True}
    tokens = _tokens_motorista(texto)
    if not tokens:
        return {'matched': False, 'nome': texto, 'lido': texto, 'novo': True}

    melhor_nome = ''
    melhor_nota = 0.0
    conjunto = set(tokens)
    for nome in nomes:
        outros = _tokens_motorista(nome)
        if not outros:
            continue
        if len(tokens) >= 2 and len(outros) >= 2 and conjunto == set(outros):
            return {'matched': True, 'nome': nome, 'lido': texto, 'novo': False}
        if len(tokens) == 1 or len(outros) == 1:
            nota = _ratio(' '.join(tokens), ' '.join(outros))
            if nota >= 0.92 and nota > melhor_nota:
                melhor_nota = nota
                melhor_nome = nome
            continue
        primeiro_ocr, ultimo_ocr = tokens[0], tokens[-1]
        primeiro, ultimo = outros[0], outros[-1]
        if _claramente_diferente(primeiro_ocr, primeiro) or _claramente_diferente(ultimo_ocr, ultimo):
            continue
        if not _proximo(primeiro_ocr, primeiro) or not _proximo(ultimo_ocr, ultimo):
            continue
        nota = (
            _ratio(primeiro_ocr, primeiro)
            + _ratio(ultimo_ocr, ultimo)
            + _ratio(' '.join(tokens), ' '.join(outros))
        ) / 3
        if nota > melhor_nota:
            melhor_nota = nota
            melhor_nome = nome

    if melhor_nome and melhor_nota >= 0.84:
        return {'matched': True, 'nome': melhor_nome, 'lido': texto, 'novo': False}
    return {'matched': False, 'nome': texto, 'lido': texto, 'novo': True}
