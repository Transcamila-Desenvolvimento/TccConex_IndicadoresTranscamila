import calendar
from datetime import date

from django.db import models
from django.conf import settings
from django.utils import timezone


class Colaborador(models.Model):
    cpf = models.CharField(max_length=14, unique=True, verbose_name="C.P.F.")
    matricula = models.CharField(max_length=20, verbose_name="Matrícula")
    nome_completo = models.CharField(max_length=255, verbose_name="Nome Completo")
    empresa = models.CharField(max_length=100, null=True, blank=True)
    filial = models.CharField(max_length=100, null=True, blank=True)
    departamento = models.CharField(max_length=100, null=True, blank=True)
    cargo = models.CharField(max_length=100, null=True, blank=True)
    situacao = models.CharField(max_length=50, null=True, blank=True, verbose_name="Situação")
    data_admissao = models.DateField(null=True, blank=True, verbose_name="Data Adm.")
    data_demissao = models.DateField(null=True, blank=True, verbose_name="Data Dem.")
    telefone = models.CharField(max_length=50, null=True, blank=True)
    nome_lider = models.CharField(max_length=255, null=True, blank=True, verbose_name="Nome do Líder")
    data_nascimento = models.DateField(null=True, blank=True, verbose_name="Data Nasc.")
    escolaridade = models.CharField(max_length=255, null=True, blank=True)
    sexo = models.CharField(max_length=1, choices=[('M', 'Masculino'), ('F', 'Feminino')], null=True, blank=True, verbose_name="Sexo")
    
    REGIME_CHOICES = [('CLT', 'CLT'), ('PJ', 'PJ')]
    regime = models.CharField(max_length=10, choices=REGIME_CHOICES, default='CLT', verbose_name="Regime")
    
    CATEGORIA_CHOICES = [
        ('ADMINISTRATIVO', 'Administrativo'),
        ('OPERACIONAL', 'Operacional'),
        ('MOTORISTA', 'Motorista'),
    ]
    categoria = models.CharField(max_length=50, choices=CATEGORIA_CHOICES, null=True, blank=True, verbose_name="Categoria")

    ativo = models.BooleanField(default=True, db_index=True, verbose_name="Ativo")
    salario_atual = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Salário atual",
    )

    data_atualizacao = models.DateTimeField(auto_now=True)
    desconsiderado = models.BooleanField(default=False, verbose_name="Desconsiderar em Indicadores")

    def __str__(self):
        return f"{self.matricula} - {self.nome_completo}"

    class Meta:
        verbose_name = "Colaborador"
        verbose_name_plural = "Colaboradores"
        ordering = ['nome_completo']
        indexes = [
            models.Index(fields=['ativo', 'filial']),
            models.Index(fields=['ativo', 'categoria']),
        ]


class EventoColaborador(models.Model):
    """Histórico imutável de mudanças operacionais na base viva de colaboradores."""

    TIPO_ADMISSAO = 'admissao'
    TIPO_ALTERACAO = 'alteracao'
    TIPO_INATIVACAO = 'inativacao'
    TIPO_REATIVACAO = 'reativacao'
    TIPO_DESLIGAMENTO = 'desligamento'
    TIPO_CHOICES = [
        (TIPO_ADMISSAO, 'Admissão'),
        (TIPO_ALTERACAO, 'Alteração'),
        (TIPO_INATIVACAO, 'Inativação'),
        (TIPO_REATIVACAO, 'Reativação'),
        (TIPO_DESLIGAMENTO, 'Desligamento'),
    ]

    colaborador = models.ForeignKey(
        Colaborador,
        on_delete=models.CASCADE,
        related_name='eventos',
        verbose_name='Colaborador',
    )
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES, verbose_name='Tipo')
    data_evento = models.DateTimeField(default=timezone.now, db_index=True, verbose_name='Data do evento')
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name='Usuário',
    )
    payload_antes = models.JSONField(default=dict, blank=True)
    payload_depois = models.JSONField(default=dict, blank=True)
    observacao = models.CharField(max_length=255, blank=True, default='')

    class Meta:
        verbose_name = 'Evento de colaborador'
        verbose_name_plural = 'Eventos de colaboradores'
        ordering = ['-data_evento', '-id']

    def __str__(self):
        return f'{self.get_tipo_display()} — {self.colaborador_id}'


class FuncionarioQuadro(models.Model):
    """Legado: dados migrados para Colaborador. Mantido só para histórico/migração."""

    nome = models.CharField(max_length=255, verbose_name="Nome")
    cpf = models.CharField(max_length=14, unique=True, verbose_name="CPF")
    filial = models.CharField(max_length=100, blank=True, default="", verbose_name="Filial")
    cargo = models.CharField(max_length=100, blank=True, default="", verbose_name="Cargo")
    departamento = models.CharField(max_length=30, blank=True, default="", verbose_name="Departamento")
    data_admissao = models.DateField(null=True, blank=True, verbose_name="Admissão")
    data_demissao = models.DateField(null=True, blank=True, verbose_name="Demissão")
    ativo = models.BooleanField(default=True, verbose_name="Ativo")
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Funcionário do quadro"
        verbose_name_plural = "Quadro de funcionários"
        ordering = ['filial', 'nome']

    def __str__(self):
        return self.nome


class LoteMovimentacaoRH(models.Model):
    mes = models.IntegerField(verbose_name="Mês")
    ano = models.IntegerField(verbose_name="Ano")
    data_importacao = models.DateTimeField(default=timezone.now, verbose_name="Data de Importação")
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, verbose_name="Usuário")
    arquivo = models.FileField(upload_to='rh/movimentacoes/%Y/%m/', null=True, blank=True, verbose_name="Arquivo Excel")

    class Meta:
        verbose_name = "Lote de Movimentação RH"
        verbose_name_plural = "Lotes de Movimentação RH"
        ordering = ['-ano', '-mes']
        unique_together = ['mes', 'ano']

    def __str__(self):
        return f"Movimentação {self.mes:02d}/{self.ano}"


class MovimentacaoColaborador(models.Model):
    lote = models.ForeignKey(LoteMovimentacaoRH, on_delete=models.CASCADE, related_name='colaboradores', verbose_name="Lote")
    filial = models.CharField(max_length=100, null=True, blank=True, verbose_name="Filial")
    nome = models.CharField(max_length=255, verbose_name="Funcionário/Nome")
    situacao = models.CharField(max_length=50, null=True, blank=True, verbose_name="Status do Funcionário")
    uf_estado = models.CharField(max_length=50, null=True, blank=True, verbose_name="UF/Estado")
    funcao = models.CharField(max_length=100, null=True, blank=True, verbose_name="Função")
    data_admissao = models.DateField(null=True, blank=True, verbose_name="Admissão")
    data_nascimento = models.DateField(null=True, blank=True, verbose_name="Nascimento")
    cpf = models.CharField(max_length=14, verbose_name="CPF")
    pis_pasep = models.CharField(max_length=20, null=True, blank=True, verbose_name="PIS/PASEP")
    rg = models.CharField(max_length=20, null=True, blank=True, verbose_name="RG")
    salario = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, verbose_name="Salário")
    categoria = models.CharField(max_length=50, null=True, blank=True, verbose_name="Categoria")

    class Meta:
        verbose_name = "Movimentação de Colaborador"
        verbose_name_plural = "Movimentações de Colaboradores"
        indexes = [
            models.Index(fields=['cpf']),
            models.Index(fields=['lote']),
        ]

    def __str__(self):
        return f"{self.nome} ({self.lote})"

    @property
    def idade(self):
        if not self.data_nascimento:
            return "-"
        ref = date(self.lote.ano, self.lote.mes, 1)
        delta = ref.year - self.data_nascimento.year - ((ref.month, ref.day) < (self.data_nascimento.month, self.data_nascimento.day))
        return f"{delta} anos"

    @property
    def tempo_empresa(self):
        ultimo_dia = calendar.monthrange(self.lote.ano, self.lote.mes)[1]
        return self.tempo_empresa_em(date(self.lote.ano, self.lote.mes, ultimo_dia))

    def tempo_empresa_em(self, ref):
        if not self.data_admissao:
            return "-"
        diff = (ref.year - self.data_admissao.year) * 12 + ref.month - self.data_admissao.month
        if ref.day < self.data_admissao.day:
            diff -= 1
        diff = max(diff, 0)
        anos = diff // 12
        meses = diff % 12
        if anos > 0:
            return f"{anos}a {meses}m" if meses > 0 else f"{anos}a"
        return f"{meses} meses" if meses > 0 else "Novo"


class InconsistenciaColaborador(models.Model):
    TIPO_CHOICES = [
        ('salario', 'Alteração de Salário'),
        ('cargo', 'Alteração de Cargo'),
        ('outros', 'Outros'),
    ]
    lote = models.ForeignKey(LoteMovimentacaoRH, on_delete=models.CASCADE, related_name='inconsistencias', verbose_name="Lote")
    cpf = models.CharField(max_length=14, verbose_name="CPF")
    nome = models.CharField(max_length=255, verbose_name="Nome")
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES, default='salario', verbose_name="Tipo")
    valor_anterior = models.CharField(max_length=100, null=True, blank=True, verbose_name="Valor Anterior")
    valor_atual = models.CharField(max_length=100, null=True, blank=True, verbose_name="Valor Atual")
    justificativa = models.TextField(null=True, blank=True, verbose_name="Justificativa")
    data_criacao = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Alteração de Colaborador"
        verbose_name_plural = "Alterações de Colaboradores"

    def __str__(self):
        return f"Alteração: {self.nome} - {self.get_tipo_display()}"


class CargoMapping(models.Model):
    cargo = models.CharField(max_length=255, unique=True, verbose_name="Cargo")
    categoria = models.CharField(max_length=50, choices=Colaborador.CATEGORIA_CHOICES, null=True, blank=True, verbose_name="Categoria")
    data_criacao = models.DateTimeField(auto_now_add=True)
    ultima_atualizacao = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Mapeamento de Cargo"
        verbose_name_plural = "Mapeamentos de Cargos"
        ordering = ['cargo']

    def __str__(self):
        return f"{self.cargo} -> {self.get_categoria_display() or 'Pendente'}"


class ColaboradorPJ(models.Model):
    nome = models.CharField(max_length=255, verbose_name="Nome")
    cpf = models.CharField(max_length=14, unique=True, verbose_name="CPF")
    salario = models.DecimalField(max_digits=12, decimal_places=2, verbose_name="Salário")
    filial = models.CharField(max_length=100, null=True, blank=True, verbose_name="Filial")
    cargo = models.CharField(max_length=100, null=True, blank=True, verbose_name="Cargo")
    data_admissao = models.DateField(null=True, blank=True, verbose_name="Data Adm.")
    data_demissao = models.DateField(null=True, blank=True, verbose_name="Data Dem.")
    data_nascimento = models.DateField(null=True, blank=True, verbose_name="Data Nasc.")
    ativo = models.BooleanField(default=True, verbose_name="Ativo")
    data_criacao = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "PJ Cadastrado"
        verbose_name_plural = "PJs Cadastrados"
        ordering = ['nome']

    def __str__(self):
        return self.nome


class ColaboradorPJHistorico(models.Model):
    """Vigência salarial (e opcionalmente cargo/filial) por competência do PJ."""
    pj = models.ForeignKey(
        ColaboradorPJ,
        on_delete=models.CASCADE,
        related_name='historico',
        verbose_name="PJ",
    )
    ano = models.IntegerField(verbose_name="Ano")
    mes = models.IntegerField(verbose_name="Mês")
    salario = models.DecimalField(max_digits=12, decimal_places=2, verbose_name="Salário")
    cargo = models.CharField(max_length=100, null=True, blank=True, verbose_name="Cargo")
    filial = models.CharField(max_length=100, null=True, blank=True, verbose_name="Filial")
    motivo = models.CharField(
        max_length=255,
        blank=True,
        default='',
        verbose_name="Motivo",
        help_text="Obrigatório em alteração salarial; use p.ex. redução por governança.",
    )
    data_criacao = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Histórico Salarial PJ"
        verbose_name_plural = "Históricos Salariais PJ"
        ordering = ['-ano', '-mes']
        unique_together = ['pj', 'ano', 'mes']

    def __str__(self):
        return f"{self.pj.nome} — {self.mes:02d}/{self.ano}"


def documento_upload_path(instance, filename):
    import uuid
    from pathlib import Path
    ext = Path(filename).suffix.lower()[:10]
    return f'rh/documentos/{uuid.uuid4().hex}{ext}'


class DocumentoRH(models.Model):
    """Cadastro do RH. O arquivo fica no Drive; o servidor guarda só o texto da consulta."""
    titulo = models.CharField(max_length=160, verbose_name="Título")
    arquivo = models.FileField(upload_to=documento_upload_path, blank=True, verbose_name="Arquivo")
    drive_file_id = models.CharField(max_length=128, blank=True, default='', verbose_name="ID no Google Drive")
    link_externo = models.CharField(max_length=500, blank=True, default='', verbose_name="Link no Google Drive")
    nome_original = models.CharField(max_length=180, verbose_name="Nome do arquivo")
    tamanho = models.PositiveIntegerField(default=0, verbose_name="Tamanho em bytes")
    texto = models.TextField(blank=True, default='', verbose_name="Texto para consulta")
    texto_extraido = models.BooleanField(default=False, verbose_name="Texto já extraído")
    incluido_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='documentos_rh',
        verbose_name="Incluído por",
    )
    pasta = models.ForeignKey(
        'PastaMatrizRH',
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='documentos',
        verbose_name='Pasta',
    )
    criado_em = models.DateTimeField(auto_now_add=True, verbose_name="Incluído em")

    class Meta:
        verbose_name = "Documento do RH"
        verbose_name_plural = "Documentos do RH"
        ordering = ['-criado_em']

    def __str__(self):
        return self.titulo


class PastaMatrizRH(models.Model):
    """Pasta da matriz de conhecimento. O arquivo em si continua em DocumentoRH."""

    nome = models.CharField(max_length=120, verbose_name='Nome')
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='subpastas',
        verbose_name='Pasta superior',
    )
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Pasta da matriz de conhecimento'
        verbose_name_plural = 'Pastas da matriz de conhecimento'
        ordering = ['nome', 'pk']

    def __str__(self):
        return self.nome
