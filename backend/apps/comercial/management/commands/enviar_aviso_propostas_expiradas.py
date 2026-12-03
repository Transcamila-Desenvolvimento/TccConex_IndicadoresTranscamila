from django.core.management.base import BaseCommand

from apps.comercial.proposta_expirada_email import enviar_aviso_diario_se_devido


class Command(BaseCommand):
    help = 'Envia o aviso das propostas expiradas se já passou das 16:00 e o dia ainda não foi enviado.'

    def handle(self, *args, **options):
        resultado = enviar_aviso_diario_se_devido()
        self.stdout.write(resultado)
