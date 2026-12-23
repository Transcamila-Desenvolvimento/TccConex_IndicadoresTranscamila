from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('sgq', '0046_auditoria_questionario_concluido_em'),
    ]

    operations = [
        migrations.CreateModel(
            name='IrisOcrLote',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('protocolo', models.CharField(max_length=40, unique=True)),
                ('filial', models.CharField(max_length=100)),
                ('indexador_nome', models.CharField(max_length=150)),
                ('status', models.CharField(choices=[('pendente', 'Pendente'), ('aprovado', 'Aprovado'), ('descartado', 'Descartado')], default='pendente', max_length=20)),
                ('itens', models.JSONField(default=list)),
                ('criado_em', models.DateTimeField(auto_now_add=True)),
                ('decidido_em', models.DateTimeField(blank=True, null=True)),
                ('decidido_por', models.CharField(blank=True, default='', max_length=150)),
                ('indexador', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='iris_ocr_lotes', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'verbose_name': 'Lote IRIS OCR',
                'verbose_name_plural': 'Lotes IRIS OCR',
                'ordering': ['-criado_em', '-id'],
            },
        ),
    ]
