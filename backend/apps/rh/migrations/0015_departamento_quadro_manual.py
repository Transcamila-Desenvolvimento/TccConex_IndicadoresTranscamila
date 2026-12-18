import re
import unicodedata

from django.db import migrations

DEPARTAMENTOS_QUADRO = ['Administrativo', 'Operacional', 'Logística', 'Frota', 'Gerencia', 'Motoristas']


def _chave_departamento(valor) -> str:
    texto = unicodedata.normalize('NFKD', str(valor or ''))
    texto = ''.join(c for c in texto if not unicodedata.combining(c))
    return re.sub(r'\s+', ' ', texto).strip().casefold()


OFICIAIS = {_chave_departamento(nome): nome for nome in DEPARTAMENTOS_QUADRO}


def limpar_departamento_da_folha(apps, schema_editor):
    """Desc. Depto. da planilha não é o departamento do quadro.

    Mantém e normaliza os valores oficiais, inclusive Motoristas, que a Frota
    exige para usuário de motorista. O restante fica vazio para preenchimento manual.
    """
    Colaborador = apps.get_model('rh', 'Colaborador')
    for colab in Colaborador.objects.exclude(departamento__isnull=True).exclude(departamento='').iterator():
        oficial = OFICIAIS.get(_chave_departamento(colab.departamento))
        novo = oficial or ''
        if colab.departamento != novo:
            colab.departamento = novo
            colab.save(update_fields=['departamento'])


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('rh', '0014_colaborador_sot_eventos'),
    ]

    operations = [
        migrations.RunPython(limpar_departamento_da_folha, noop_reverse),
    ]
