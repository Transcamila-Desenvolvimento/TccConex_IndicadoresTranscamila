from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone


def forwards_migrar_sot(apps, schema_editor):
    """Merge quadro → Colaborador, zera ativos e reativa só o último lote."""
    Colaborador = apps.get_model('rh', 'Colaborador')
    FuncionarioQuadro = apps.get_model('rh', 'FuncionarioQuadro')
    LoteMovimentacaoRH = apps.get_model('rh', 'LoteMovimentacaoRH')
    MovimentacaoColaborador = apps.get_model('rh', 'MovimentacaoColaborador')

    for fq in FuncionarioQuadro.objects.all().iterator():
        cpf = ''.join(ch for ch in (fq.cpf or '') if ch.isdigit())
        if len(cpf) != 11:
            continue
        existentes = Colaborador.objects.filter(cpf=cpf)
        if existentes.exists():
            colab = existentes.get()
            if fq.nome and (not colab.nome_completo or colab.nome_completo == colab.cpf):
                colab.nome_completo = fq.nome
            if fq.filial and not colab.filial:
                colab.filial = fq.filial
            if fq.cargo and not colab.cargo:
                colab.cargo = fq.cargo
            if fq.departamento and not colab.departamento:
                colab.departamento = fq.departamento
            if fq.data_admissao and not colab.data_admissao:
                colab.data_admissao = fq.data_admissao
            if fq.data_demissao and not colab.data_demissao:
                colab.data_demissao = fq.data_demissao
            if not colab.matricula:
                colab.matricula = cpf[:8]
            colab.save()
        else:
            Colaborador.objects.create(
                cpf=cpf,
                matricula=cpf[:8],
                nome_completo=fq.nome or cpf,
                filial=fq.filial or '',
                cargo=fq.cargo or '',
                departamento=fq.departamento or '',
                data_admissao=fq.data_admissao,
                data_demissao=fq.data_demissao,
                ativo=False,
                situacao='Inativo',
            )

    # Limpa quadro legado e base viva: ativo = somente último lote importado.
    FuncionarioQuadro.objects.filter(ativo=True).update(ativo=False)
    Colaborador.objects.filter(ativo=True).update(ativo=False)

    atual = LoteMovimentacaoRH.objects.order_by('-ano', '-mes').first()
    if not atual:
        return

    # Normalização inline (evita import de utils na migração).
    import re
    import unicodedata

    aliases = {
        'matriz': 'Ibiporã (Matriz)',
        'ibipora': 'Ibiporã (Matriz)',
        'ibipora (matriz)': 'Ibiporã (Matriz)',
        'paranagua': 'Paranaguá',
        'porto alegre': 'Porto Alegre',
        'rondonopolis': 'Rondonópolis',
    }

    def _norm_filial(raw):
        texto = str(raw or '').strip()
        if not texto:
            return ''
        oficiais = ['Ibiporã (Matriz)', 'Rondonópolis', 'Paranaguá', 'Porto Alegre']
        for oficial in oficiais:
            if texto.casefold() == oficial.casefold():
                return oficial
        chave = unicodedata.normalize('NFKD', texto)
        chave = ''.join(c for c in chave if not unicodedata.combining(c)).casefold()
        chave = re.sub(r'\s+\d+$', '', chave).strip()
        chave = re.sub(r'\s+', ' ', chave)
        if chave in aliases:
            return aliases[chave]
        if 'matriz' in chave or 'ibipora' in chave:
            return 'Ibiporã (Matriz)'
        if 'paranagua' in chave:
            return 'Paranaguá'
        if 'porto alegre' in chave:
            return 'Porto Alegre'
        if 'rondonopolis' in chave:
            return 'Rondonópolis'
        return texto

    for colab in Colaborador.objects.exclude(filial='').iterator():
        nova = _norm_filial(colab.filial)
        if nova and nova != colab.filial:
            Colaborador.objects.filter(pk=colab.pk).update(filial=nova)

    for mov in MovimentacaoColaborador.objects.filter(lote_id=atual.pk).iterator():
        filial = _norm_filial(mov.filial) or (mov.filial or '')
        colab, _created = Colaborador.objects.get_or_create(
            cpf=mov.cpf,
            defaults={
                'matricula': (mov.cpf or '')[:8],
                'nome_completo': mov.nome,
                'filial': filial,
                'cargo': mov.funcao or '',
                'situacao': mov.situacao or '',
                'data_admissao': mov.data_admissao,
                'data_nascimento': mov.data_nascimento,
                'categoria': mov.categoria,
                'ativo': True,
                'salario_atual': mov.salario,
            },
        )
        Colaborador.objects.filter(pk=colab.pk).update(
            ativo=True,
            nome_completo=mov.nome or colab.nome_completo,
            filial=filial or colab.filial,
            cargo=mov.funcao or colab.cargo,
            situacao=mov.situacao or colab.situacao,
            categoria=mov.categoria or colab.categoria,
            salario_atual=mov.salario if mov.salario is not None else colab.salario_atual,
            data_demissao=None,
        )


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('rh', '0013_funcionarioquadro_departamento'),
    ]

    operations = [
        migrations.AddField(
            model_name='colaborador',
            name='ativo',
            field=models.BooleanField(db_index=True, default=True, verbose_name='Ativo'),
        ),
        migrations.AddField(
            model_name='colaborador',
            name='salario_atual',
            field=models.DecimalField(
                blank=True,
                decimal_places=2,
                max_digits=12,
                null=True,
                verbose_name='Salário atual',
            ),
        ),
        migrations.CreateModel(
            name='EventoColaborador',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('tipo', models.CharField(
                    choices=[
                        ('admissao', 'Admissão'),
                        ('alteracao', 'Alteração'),
                        ('inativacao', 'Inativação'),
                        ('reativacao', 'Reativação'),
                        ('desligamento', 'Desligamento'),
                    ],
                    max_length=20,
                    verbose_name='Tipo',
                )),
                ('data_evento', models.DateTimeField(
                    db_index=True,
                    default=django.utils.timezone.now,
                    verbose_name='Data do evento',
                )),
                ('payload_antes', models.JSONField(blank=True, default=dict)),
                ('payload_depois', models.JSONField(blank=True, default=dict)),
                ('observacao', models.CharField(blank=True, default='', max_length=255)),
                ('colaborador', models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name='eventos',
                    to='rh.colaborador',
                    verbose_name='Colaborador',
                )),
                ('usuario', models.ForeignKey(
                    blank=True,
                    null=True,
                    on_delete=django.db.models.deletion.SET_NULL,
                    to=settings.AUTH_USER_MODEL,
                    verbose_name='Usuário',
                )),
            ],
            options={
                'verbose_name': 'Evento de colaborador',
                'verbose_name_plural': 'Eventos de colaboradores',
                'ordering': ['-data_evento', '-id'],
            },
        ),
        migrations.AddIndex(
            model_name='colaborador',
            index=models.Index(fields=['ativo', 'filial'], name='rh_colab_ativo_filial_idx'),
        ),
        migrations.AddIndex(
            model_name='colaborador',
            index=models.Index(fields=['ativo', 'categoria'], name='rh_colab_ativo_cat_idx'),
        ),
        migrations.RunPython(forwards_migrar_sot, noop_reverse),
    ]
