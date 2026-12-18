from django.utils import timezone
from rest_framework import serializers
from decimal import Decimal
from .models import (
    Colaborador,
    LoteMovimentacaoRH,
    MovimentacaoColaborador,
    InconsistenciaColaborador,
    CargoMapping,
    ColaboradorPJ,
    ColaboradorPJHistorico,
    DocumentoRH,
    PastaMatrizRH,
)
from apps.accounts.constants import DEPARTAMENTOS_QUADRO, FILIAIS_QUADRO
from apps.accounts.cpf import cpf_valido
from .import_service import clean_cpf
from .utils import classificar_grupo_situacao
from .pj_sync_service import (
    pj_ativo_na_competencia,
    salario_e_overrides_para_competencia,
    competencia_anterior,
)


class ColaboradorSerializer(serializers.ModelSerializer):
    nomeCompleto = serializers.CharField(source='nome_completo')
    dataAdmissao = serializers.DateField(source='data_admissao', format='%Y-%m-%d', required=False, allow_null=True)
    dataDemissao = serializers.DateField(source='data_demissao', format='%Y-%m-%d', required=False, allow_null=True)
    nomeLider = serializers.CharField(source='nome_lider', required=False, allow_null=True, allow_blank=True)
    dataNascimento = serializers.DateField(source='data_nascimento', format='%Y-%m-%d', required=False, allow_null=True)
    dataAtualizacao = serializers.DateTimeField(source='data_atualizacao', format='%Y-%m-%d %H:%M:%S', read_only=True)
    salarioAtual = serializers.DecimalField(
        source='salario_atual',
        max_digits=12,
        decimal_places=2,
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Colaborador
        fields = [
            'id', 'cpf', 'matricula', 'nomeCompleto', 'empresa', 'filial',
            'departamento', 'cargo', 'situacao', 'dataAdmissao', 'dataDemissao',
            'telefone', 'nomeLider', 'dataNascimento', 'escolaridade', 'sexo',
            'regime', 'categoria', 'ativo', 'salarioAtual', 'dataAtualizacao', 'desconsiderado',
        ]

    def validate_cpf(self, value):
        cpf = clean_cpf(value)
        if not cpf:
            raise serializers.ValidationError('Informe um CPF com 11 dígitos.')
        if not cpf_valido(cpf):
            raise serializers.ValidationError('CPF inválido.')
        duplicado = Colaborador.objects.filter(cpf=cpf)
        if self.instance is not None:
            duplicado = duplicado.exclude(pk=self.instance.pk)
        if duplicado.exists():
            raise serializers.ValidationError('Já existe um colaborador com este CPF.')
        return cpf


class FuncionarioQuadroSerializer(serializers.ModelSerializer):
    """Compat: mesma forma da API /quadro/, persistindo em Colaborador."""

    nomeCompleto = serializers.CharField(source='nome_completo', max_length=255)
    dataAdmissao = serializers.DateField(source='data_admissao', required=False, allow_null=True)
    dataDemissao = serializers.DateField(source='data_demissao', required=False, allow_null=True)
    filial = serializers.CharField(max_length=100)
    cargo = serializers.CharField(required=False, allow_blank=True, max_length=100)
    departamento = serializers.ChoiceField(choices=DEPARTAMENTOS_QUADRO, required=False, allow_blank=True)
    situacao = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    statusQuadro = serializers.ChoiceField(
        choices=['ativo', 'afastado', 'desligado'],
        required=False,
    )

    class Meta:
        model = Colaborador
        fields = [
            'id', 'nomeCompleto', 'cpf', 'filial', 'cargo', 'departamento',
            'dataAdmissao', 'dataDemissao', 'ativo', 'situacao', 'statusQuadro',
        ]
        read_only_fields = ['id', 'situacao']

    def _status_quadro(self, obj):
        if not obj.ativo:
            return 'desligado'
        if classificar_grupo_situacao(obj.situacao) == 'afastados':
            return 'afastado'
        return 'ativo'

    def _aplicar_status_quadro(self, validated_data, instance=None):
        status = validated_data.pop('statusQuadro', None)
        if not status:
            return
        if status == 'desligado':
            validated_data['ativo'] = False
            return
        validated_data['ativo'] = True
        if status == 'afastado':
            validated_data['situacao'] = 'AFASTADO TEMP.'
            validated_data['data_demissao'] = None
            return
        situacao_atual = getattr(instance, 'situacao', None) if instance is not None else None
        if classificar_grupo_situacao(situacao_atual) == 'afastados':
            validated_data['situacao'] = 'SITUACAO NORMAL'

    def validate_nomeCompleto(self, value):
        nome = (value or '').strip()
        if not nome:
            raise serializers.ValidationError('Informe o nome.')
        return nome

    def validate_filial(self, value):
        filial = (value or '').strip()
        if not filial:
            raise serializers.ValidationError('Informe a filial.')
        # Valores do último lote (como no relatório) + já gravados + oficiais legados.
        from .models import LoteMovimentacaoRH, MovimentacaoColaborador

        permitidas = set(FILIAIS_QUADRO)
        permitidas.update(
            Colaborador.objects.exclude(filial__isnull=True)
            .exclude(filial='')
            .values_list('filial', flat=True)
            .distinct()
        )
        atual = LoteMovimentacaoRH.objects.order_by('-ano', '-mes').first()
        if atual:
            permitidas.update(
                MovimentacaoColaborador.objects.filter(lote=atual)
                .exclude(filial__isnull=True)
                .exclude(filial='')
                .values_list('filial', flat=True)
                .distinct()
            )
        if self.instance is not None and self.instance.filial:
            permitidas.add(self.instance.filial)
        if filial not in permitidas:
            raise serializers.ValidationError('Filial inválida.')
        return filial

    def validate_cpf(self, value):
        cpf = clean_cpf(value)
        if not cpf:
            raise serializers.ValidationError('Informe um CPF com 11 dígitos.')
        if not cpf_valido(cpf):
            raise serializers.ValidationError('CPF inválido.')
        duplicado = Colaborador.objects.filter(cpf=cpf)
        if self.instance is not None:
            duplicado = duplicado.exclude(pk=self.instance.pk)
        if duplicado.exists():
            raise serializers.ValidationError('Já existe um funcionário com este CPF.')
        return cpf

    def validate(self, attrs):
        admissao = attrs.get('data_admissao', getattr(self.instance, 'data_admissao', None))
        demissao = attrs.get('data_demissao', getattr(self.instance, 'data_demissao', None))
        if admissao and demissao and demissao < admissao:
            raise serializers.ValidationError({'dataDemissao': 'A demissão não pode ser anterior à admissão.'})
        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if data.get('departamento') is None:
            data['departamento'] = ''
        if data.get('cargo') is None:
            data['cargo'] = ''
        if data.get('filial') is None:
            data['filial'] = ''
        data['statusQuadro'] = self._status_quadro(instance)
        return data

    def create(self, validated_data):
        cpf = validated_data['cpf']
        validated_data.setdefault('matricula', cpf[:8])
        validated_data.setdefault('situacao', 'Ativo' if validated_data.get('ativo', True) else 'Inativo')
        validated_data.setdefault('departamento', validated_data.get('departamento') or '')
        validated_data.setdefault('cargo', validated_data.get('cargo') or '')
        self._aplicar_status_quadro(validated_data)
        from .colaborador_service import criar_colaborador
        usuario = self.context.get('request').user if self.context.get('request') else None
        return criar_colaborador(validated_data, usuario=usuario)

    def update(self, instance, validated_data):
        from .colaborador_service import atualizar_colaborador
        if 'departamento' in validated_data and validated_data['departamento'] is None:
            validated_data['departamento'] = ''
        if 'cargo' in validated_data and validated_data['cargo'] is None:
            validated_data['cargo'] = ''
        self._aplicar_status_quadro(validated_data, instance)
        usuario = self.context.get('request').user if self.context.get('request') else None
        return atualizar_colaborador(instance, validated_data, usuario=usuario)


class LoteMovimentacaoRHSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='pk', read_only=True)
    dataImportacao = serializers.DateTimeField(source='data_importacao', format='%d/%m/%Y %H:%M:%S', read_only=True)
    updatedBy = serializers.SerializerMethodField()
    arquivoUrl = serializers.SerializerMethodField()

    class Meta:
        model = LoteMovimentacaoRH
        fields = ['id', 'mes', 'ano', 'dataImportacao', 'updatedBy', 'arquivoUrl']

    def get_updatedBy(self, obj):
        return obj.usuario.name if obj.usuario else 'Sistema'

    def get_arquivoUrl(self, obj):
        return obj.arquivo.url if obj.arquivo else None


class MovimentacaoColaboradorSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='pk', read_only=True)
    loteId = serializers.PrimaryKeyRelatedField(source='lote', read_only=True)
    ufEstado = serializers.CharField(source='uf_estado', required=False, allow_null=True, allow_blank=True)
    dataAdmissao = serializers.DateField(source='data_admissao', format='%d/%m/%Y', read_only=True)
    dataNascimento = serializers.DateField(source='data_nascimento', format='%d/%m/%Y', read_only=True)
    idadeStr = serializers.CharField(source='idade', read_only=True)
    tempoEmpresaStr = serializers.SerializerMethodField()
    pisPasep = serializers.CharField(source='pis_pasep', required=False, allow_null=True, allow_blank=True)

    class Meta:
        model = MovimentacaoColaborador
        fields = [
            'id', 'loteId', 'filial', 'nome', 'situacao', 'ufEstado', 'funcao', 
            'dataAdmissao', 'dataNascimento', 'cpf', 'pisPasep', 'rg', 'salario', 
            'categoria', 'idadeStr', 'tempoEmpresaStr'
        ]

    def get_tempoEmpresaStr(self, obj):
        # No lote mais recente o colaborador segue ativo: o tempo de empresa corre até hoje.
        if obj.lote_id == self.context.get('lote_atual_id'):
            return obj.tempo_empresa_em(timezone.localdate())
        return obj.tempo_empresa


class InconsistenciaColaboradorSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='pk', read_only=True)
    loteId = serializers.PrimaryKeyRelatedField(source='lote', read_only=True)
    valorAnterior = serializers.CharField(source='valor_anterior', required=False, allow_null=True, allow_blank=True)
    valorAtual = serializers.CharField(source='valor_atual', required=False, allow_null=True, allow_blank=True)
    tipoDisplay = serializers.CharField(source='get_tipo_display', read_only=True)
    dataCriacao = serializers.DateTimeField(source='data_criacao', format='%d/%m/%Y %H:%M:%S', read_only=True)

    class Meta:
        model = InconsistenciaColaborador
        fields = ['id', 'loteId', 'cpf', 'nome', 'tipo', 'tipoDisplay', 'valorAnterior', 'valorAtual', 'justificativa', 'dataCriacao']


class CargoMappingSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='pk', read_only=True)
    categoriaDisplay = serializers.CharField(source='get_categoria_display', read_only=True)
    dataCriacao = serializers.DateTimeField(source='data_criacao', format='%d/%m/%Y %H:%M:%S', read_only=True)
    ultimaAtualizacao = serializers.DateTimeField(source='ultima_atualizacao', format='%d/%m/%Y %H:%M:%S', read_only=True)

    class Meta:
        model = CargoMapping
        fields = ['id', 'cargo', 'categoria', 'categoriaDisplay', 'dataCriacao', 'ultimaAtualizacao']


class ColaboradorPJHistoricoSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='pk', read_only=True)
    pjId = serializers.PrimaryKeyRelatedField(source='pj', read_only=True)
    dataCriacao = serializers.DateTimeField(source='data_criacao', format='%d/%m/%Y %H:%M:%S', read_only=True)
    motivo = serializers.CharField(required=False, allow_blank=True, default='')

    class Meta:
        model = ColaboradorPJHistorico
        fields = ['id', 'pjId', 'ano', 'mes', 'salario', 'cargo', 'filial', 'motivo', 'dataCriacao']

    def validate_mes(self, value):
        if value < 1 or value > 12:
            raise serializers.ValidationError('Mês deve estar entre 1 e 12.')
        return value

    def validate(self, attrs):
        pj = self.context.get('pj') or getattr(self.instance, 'pj', None)
        if not pj:
            return attrs

        ano = attrs.get('ano', getattr(self.instance, 'ano', None))
        mes = attrs.get('mes', getattr(self.instance, 'mes', None))
        salario = attrs.get('salario', getattr(self.instance, 'salario', None))
        motivo = (attrs.get('motivo') if 'motivo' in attrs else getattr(self.instance, 'motivo', '') or '').strip()
        attrs['motivo'] = motivo

        if ano is None or mes is None or salario is None:
            return attrs

        prev_ano, prev_mes = competencia_anterior(ano, mes)
        if not pj_ativo_na_competencia(pj, prev_ano, prev_mes):
            return attrs

        salario_ant, _, _ = salario_e_overrides_para_competencia(pj, prev_ano, prev_mes)
        salario_mudou_vs_anterior = Decimal(salario) != Decimal(salario_ant or 0)
        if not salario_mudou_vs_anterior or motivo:
            return attrs

        # Históricos já gravados sem motivo continuam válidos; exigimos motivo
        # só em inclusão nova ou quando o salário do lançamento é alterado.
        is_create = self.instance is None
        salario_do_lancamento_mudou = (
            is_create
            or (
                'salario' in attrs
                and Decimal(attrs['salario']) != Decimal(self.instance.salario)
            )
        )
        if salario_do_lancamento_mudou:
            raise serializers.ValidationError({
                'motivo': (
                    'Informe o motivo da alteração salarial. '
                    'Na redução, use o motivo de governança.'
                ),
            })
        return attrs


class ColaboradorPJSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='pk', read_only=True)
    dataAdmissao = serializers.DateField(source='data_admissao', format='%Y-%m-%d', required=False, allow_null=True)
    dataDemissao = serializers.DateField(source='data_demissao', format='%Y-%m-%d', required=False, allow_null=True)
    dataNascimento = serializers.DateField(source='data_nascimento', format='%Y-%m-%d', required=False, allow_null=True)
    dataCriacao = serializers.DateTimeField(source='data_criacao', format='%d/%m/%Y %H:%M:%S', read_only=True)

    class Meta:
        model = ColaboradorPJ
        fields = [
            'id', 'nome', 'cpf', 'salario', 'filial', 'cargo',
            'dataAdmissao', 'dataDemissao', 'dataNascimento', 'ativo', 'dataCriacao',
        ]


class DocumentoRHSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='pk', read_only=True)
    nomeArquivo = serializers.CharField(source='nome_original', read_only=True)
    linkExterno = serializers.CharField(source='link_externo', read_only=True)
    incluidoPor = serializers.SerializerMethodField()
    criadoEm = serializers.DateTimeField(source='criado_em', format='%d/%m/%Y %H:%M', read_only=True)
    pastaId = serializers.SerializerMethodField()

    class Meta:
        model = DocumentoRH
        fields = ['id', 'titulo', 'nomeArquivo', 'tamanho', 'linkExterno', 'incluidoPor', 'criadoEm', 'pastaId']

    def get_incluidoPor(self, obj):
        if not obj.incluido_por:
            return ''
        return obj.incluido_por.name or obj.incluido_por.username

    def get_pastaId(self, obj):
        return str(obj.pasta_id) if obj.pasta_id else None


class PastaMatrizRHSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='pk', read_only=True)
    parentId = serializers.SerializerMethodField()

    class Meta:
        model = PastaMatrizRH
        fields = ['id', 'nome', 'parentId']

    def get_parentId(self, obj):
        return str(obj.parent_id) if obj.parent_id else None
