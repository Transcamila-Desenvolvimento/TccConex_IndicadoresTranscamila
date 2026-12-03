from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('comercial', '0052_proposta_envio_iniciado_em'),
    ]

    operations = [
        migrations.CreateModel(
            name='AvisoPropostaExpiradaEnvio',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('dia', models.DateField(unique=True)),
                ('enviado_em', models.DateTimeField(auto_now_add=True)),
                ('quantidade', models.PositiveIntegerField(default=0)),
                ('destinatarios', models.PositiveIntegerField(default=0)),
            ],
            options={
                'verbose_name': 'Envio do aviso de proposta expirada',
                'verbose_name_plural': 'Envios do aviso de proposta expirada',
            },
        ),
    ]
