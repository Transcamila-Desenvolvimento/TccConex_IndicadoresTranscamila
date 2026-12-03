from django.apps import AppConfig


class ComercialConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.comercial'
    label = 'comercial'
    verbose_name = 'Comercial'

    def ready(self):
        from .proposta_expirada_email import iniciar_agenda_aviso_proposta_expirada

        iniciar_agenda_aviso_proposta_expirada()
