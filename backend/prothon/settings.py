import os
from pathlib import Path
from dotenv import load_dotenv

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Load .env file if present (dev only — production uses real env vars)
load_dotenv(BASE_DIR / '.env')

SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'django-insecure-fallback-nao-usar-em-producao')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = os.environ.get('DJANGO_DEBUG', 'True') == 'True'

# No App Service as rotinas de auditorias não entram no "todas as rotinas".
# Administrador sempre acessa; os demais só se a rotina estiver no cadastro.
# SGQ_AUDITORIAS_LIBERADAS=True libera para quem já tem o SGQ, como no dev.
_auditorias_padrao = 'False' if os.environ.get('WEBSITE_SITE_NAME') else 'True'
SGQ_AUDITORIAS_LIBERADAS = os.environ.get('SGQ_AUDITORIAS_LIBERADAS', _auditorias_padrao) == 'True'
# No App Service o SIPOC não entra no "todas as rotinas". Só quem tiver a rotina
# gravada no cadastro acessa. SGQ_SIPOC_LIBERADO=True libera para quem já tem o SGQ.
_sipoc_padrao = 'False' if os.environ.get('WEBSITE_SITE_NAME') else 'True'
SGQ_SIPOC_LIBERADO = os.environ.get('SGQ_SIPOC_LIBERADO', _sipoc_padrao) == 'True'

# Produção: definir DJANGO_ALLOWED_HOSTS com os domínios reais (separados por vírgula).
# Sem a variável, cai no fallback permissivo (uso só em dev).
_allowed_hosts_env = os.environ.get('DJANGO_ALLOWED_HOSTS', '')
ALLOWED_HOSTS = [h.strip() for h in _allowed_hosts_env.split(',') if h.strip()] or ['*']

# App Service: hostname real + subdomínios .azurewebsites.net
_website_hostname = os.environ.get('WEBSITE_HOSTNAME', '')
if _website_hostname and _website_hostname not in ALLOWED_HOSTS:
    ALLOWED_HOSTS.append(_website_hostname)
if os.environ.get('WEBSITE_SITE_NAME') and '.azurewebsites.net' not in ALLOWED_HOSTS:
    ALLOWED_HOSTS.append('.azurewebsites.net')

# App Service (e a maioria dos PaaS) fica atrás de um proxy que termina o TLS;
# sem isso, request.is_secure() e os redirects de segurança ficam incorretos.
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

if not DEBUG:
    SECURE_SSL_REDIRECT = os.environ.get('SECURE_SSL_REDIRECT', 'True') == 'True'
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = int(os.environ.get('SECURE_HSTS_SECONDS', '2592000'))  # 30 dias
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True

# Application definition
INSTALLED_APPS = [
    'daphne',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Third party packages
    'rest_framework',
    'corsheaders',
    'channels',
    
    # Prothon apps
    'apps.accounts',
    'apps.financeiro',
    'apps.indicadores',
    'apps.filesystem',
    'apps.audit',
    'apps.rh',
    'apps.compras',
    'apps.faturamento',
    'apps.sgq',
    'apps.marketing',
    'apps.logistica',
    'apps.frota',
    'apps.comercial',
    'apps.notificacoes',
    'apps.camilo',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # CorsMiddleware must be as high as possible
    'prothon.middleware.azure_health_host.AzureHealthHostMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',  # serve estáticos/SPA em produção
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'prothon.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'prothon.wsgi.application'
ASGI_APPLICATION = 'prothon.asgi.application'

# Database
# Connects to PostgreSQL if env variables are provided, otherwise falls back to SQLite
DB_NAME = os.environ.get('DB_NAME', 'prothon_db')
DB_USER = os.environ.get('DB_USER', 'postgres')
DB_PASSWORD = os.environ.get('DB_PASSWORD', 'postgres')
DB_HOST = os.environ.get('DB_HOST', 'localhost')
DB_PORT = os.environ.get('DB_PORT', '5432')

if os.environ.get('USE_POSTGRES') == 'True' or 'DB_HOST' in os.environ:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': DB_NAME,
            'USER': DB_USER,
            'PASSWORD': DB_PASSWORD,
            'HOST': DB_HOST,
            'PORT': DB_PORT,
            # Azure Database for PostgreSQL exige SSL; 'prefer' negocia SSL quando
            # disponível sem quebrar um Postgres local sem TLS configurado.
            'OPTIONS': {
                'sslmode': os.environ.get('DB_SSLMODE', 'prefer'),
                # Evita boot travado minutos se o Postgres estiver inacessível.
                'connect_timeout': int(os.environ.get('DB_CONNECT_TIMEOUT', '15')),
            },
        }
    }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# Custom User Model
AUTH_USER_MODEL = 'accounts.CustomUser'

# Rest Framework Configuration
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'apps.accounts.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
}

# CORS configuration
# Produção: definir CORS_ALLOWED_ORIGINS (separado por vírgula) com o(s) domínio(s) do frontend.
# Sem a variável, mantém o comportamento permissivo atual (uso só em dev).
_cors_origins_env = os.environ.get('CORS_ALLOWED_ORIGINS', '')
if _cors_origins_env:
    CORS_ALLOW_ALL_ORIGINS = False
    CORS_ALLOWED_ORIGINS = [o.strip() for o in _cors_origins_env.split(',') if o.strip()]
else:
    CORS_ALLOW_ALL_ORIGINS = True

# Headers usados pelo frontend/app mobile (sessão de ambiente/filial).
from corsheaders.defaults import default_headers
CORS_ALLOW_HEADERS = list(default_headers) + [
    'x-prothon-environment',
    'x-prothon-filial',
]

# Necessário para o Django aceitar POSTs (ex.: /admin/) atrás de um domínio HTTPS do App Service.
_csrf_trusted_env = os.environ.get('CSRF_TRUSTED_ORIGINS', '')
CSRF_TRUSTED_ORIGINS = [o.strip() for o in _csrf_trusted_env.split(',') if o.strip()]

def _https_origin(host: str) -> str:
    host = (host or '').split(':')[0].strip().lower()
    return f'https://{host}' if host else ''

# App Service tem hostname canônico e hostname regional (*.brazilsouth-01.azurewebsites.net).
_azure_origins: list[str] = []
if _website_hostname:
    origin = _https_origin(_website_hostname)
    if origin:
        _azure_origins.append(origin)
_site_name = os.environ.get('WEBSITE_SITE_NAME', '').strip()
if _site_name:
    origin = _https_origin(f'{_site_name}.azurewebsites.net')
    if origin and origin not in _azure_origins:
        _azure_origins.append(origin)
for origin in _azure_origins:
    if origin not in CSRF_TRUSTED_ORIGINS:
        CSRF_TRUSTED_ORIGINS.append(origin)
    if _cors_origins_env and origin not in CORS_ALLOWED_ORIGINS:
        CORS_ALLOWED_ORIGINS.append(origin)

# Internationalization
LANGUAGE_CODE = 'pt-br'
TIME_ZONE = 'America/Sao_Paulo'
USE_I18N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

# Build do React. Quando existir, o WhiteNoise serve os arquivos (index.html,
# assets/*) diretamente na raiz do domínio — ver prothon/urls.py para o fallback
# de SPA (React Router) e apps/rh para uploads em MEDIA_ROOT.
# Em dev, o build fica em frontend/dist (sibling de backend/). No pacote de deploy
# (ver .github/workflows/deploy-azure.yml), o build é copiado para backend/frontend_dist/
# para que o zip enviado ao App Service tenha requirements.txt/manage.py na raiz.
FRONTEND_DIST_DIR = BASE_DIR / 'frontend_dist'
if not FRONTEND_DIST_DIR.exists():
    FRONTEND_DIST_DIR = BASE_DIR.parent / 'frontend' / 'dist'
if FRONTEND_DIST_DIR.exists():
    WHITENOISE_ROOT = FRONTEND_DIST_DIR

STORAGES = {
    'default': {
        'BACKEND': 'django.core.files.storage.FileSystemStorage',
    },
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage',
    },
}

# Media (uploads do usuário, ex.: apps.rh.MovimentacaoLote.arquivo)
MEDIA_URL = '/media/'
MEDIA_ROOT = Path(os.environ.get('DJANGO_MEDIA_ROOT', BASE_DIR / 'media'))

# PDF da proposta no envio de e-mail (multipart) pode passar de alguns MB.
DATA_UPLOAD_MAX_MEMORY_SIZE = int(os.environ.get('DATA_UPLOAD_MAX_MEMORY_SIZE', str(40 * 1024 * 1024)))
FILE_UPLOAD_MAX_MEMORY_SIZE = int(os.environ.get('FILE_UPLOAD_MAX_MEMORY_SIZE', str(40 * 1024 * 1024)))

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# JWT Configuration. 10080 minutos = 7 dias. O valor fica gravado no token no login.
JWT_SETTINGS = {
    'ACCESS_TOKEN_LIFETIME_MINUTES': int(os.environ.get('ACCESS_TOKEN_LIFETIME_MINUTES', '10080')),
    'ALGORITHM': 'HS256',
}

GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '').strip()
GEMINI_MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.8-flash').strip() or 'gemini-3.8-flash'
GEMINI_TTS_MODEL = os.environ.get('GEMINI_TTS_MODEL', 'gemini-2.5-flash-preview-tts').strip() or 'gemini-2.5-flash-preview-tts'

# Celery + Redis (importações assíncronas)
USE_CELERY = os.environ.get('USE_CELERY', 'False') == 'True'
CELERY_BROKER_URL = os.environ.get('CELERY_BROKER_URL', 'redis://localhost:6379/0')
CELERY_RESULT_BACKEND = os.environ.get('CELERY_RESULT_BACKEND', CELERY_BROKER_URL)
CELERY_TASK_TRACK_STARTED = True
CELERY_RESULT_EXTENDED = True
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = TIME_ZONE

# WebSocket — presença online (Django Channels; sem polling)
ASGI_APPLICATION = 'prothon.asgi.application'

_presence_redis = os.environ.get('PRESENCE_REDIS_URL') or os.environ.get('CELERY_BROKER_URL', '')
_use_presence_redis = os.environ.get('USE_PRESENCE_REDIS', 'auto')
if _use_presence_redis == 'true' and _presence_redis:
    CHANNEL_LAYERS = {
        'default': {
            'BACKEND': 'channels_redis.core.RedisChannelLayer',
            'CONFIG': {'hosts': [_presence_redis]},
        },
    }
elif _use_presence_redis == 'auto' and USE_CELERY and _presence_redis:
    CHANNEL_LAYERS = {
        'default': {
            'BACKEND': 'channels_redis.core.RedisChannelLayer',
            'CONFIG': {'hosts': [_presence_redis]},
        },
    }
else:
    CHANNEL_LAYERS = {
        'default': {
            'BACKEND': 'channels.layers.InMemoryChannelLayer',
        },
    }

# Cache de buscas (cidades/endereços). Redis na Azure quando Celery/Redis está ativo.
_cache_redis = os.environ.get('CACHE_REDIS_URL') or (
    os.environ.get('CELERY_BROKER_URL', '') if USE_CELERY else ''
)
if _cache_redis:
    CACHES = {
        'default': {
            'BACKEND': 'django.core.cache.backends.redis.RedisCache',
            'LOCATION': _cache_redis,
            'KEY_PREFIX': 'tccconex',
            'TIMEOUT': 86400,
        },
    }
else:
    CACHES = {
        'default': {
            'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
            'LOCATION': 'tccconex-local',
            'OPTIONS': {'MAX_ENTRIES': 4000},
            'TIMEOUT': 86400,
        },
    }

# E-mail (dev: console; produção: SMTP via .env)
EMAIL_BACKEND = os.environ.get(
    'EMAIL_BACKEND',
    'django.core.mail.backends.console.EmailBackend',
)
EMAIL_HOST = os.environ.get('EMAIL_HOST', '')
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', '587'))
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', '')
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', '')
EMAIL_USE_TLS = os.environ.get('EMAIL_USE_TLS', 'True') == 'True'
DEFAULT_FROM_EMAIL = os.environ.get('DEFAULT_FROM_EMAIL', 'digitalmidia@transcamila.com.br')
FRONTEND_BASE_URL = os.environ.get('FRONTEND_BASE_URL', 'http://localhost:5173')
PUBLIC_BASE_URL = os.environ.get('PUBLIC_BASE_URL', 'http://localhost:8001')

GOOGLE_OAUTH_CLIENT_ID = os.environ.get('GOOGLE_OAUTH_CLIENT_ID', '')
GOOGLE_OAUTH_CLIENT_SECRET = os.environ.get('GOOGLE_OAUTH_CLIENT_SECRET', '')
GOOGLE_OAUTH_REDIRECT_URI = os.environ.get(
    'GOOGLE_OAUTH_REDIRECT_URI',
    f'{FRONTEND_BASE_URL.rstrip("/")}/auth/google/callback',
)
GOOGLE_OAUTH_HD = os.environ.get('GOOGLE_OAUTH_HD', 'transcamila.com.br')
GOOGLE_MAPS_API_KEY = os.environ.get('GOOGLE_MAPS_API_KEY', '')
# Conta de serviço do app "TccConex ERP" no Google Chat: conteúdo JSON da chave ou caminho do arquivo.
# Vazio = notificações só no sininho do ERP.
GOOGLE_CHAT_SERVICE_ACCOUNT_JSON = os.environ.get('GOOGLE_CHAT_SERVICE_ACCOUNT_JSON', '')

# Web Push (avisos no canto do Windows/navegador). Par de chaves VAPID gerado uma vez;
# sem as duas chaves os avisos ficam só no sininho.
WEBPUSH_VAPID_PUBLIC_KEY = os.environ.get('WEBPUSH_VAPID_PUBLIC_KEY', '')
WEBPUSH_VAPID_PRIVATE_KEY = os.environ.get('WEBPUSH_VAPID_PRIVATE_KEY', '')
WEBPUSH_VAPID_SUBJECT = os.environ.get('WEBPUSH_VAPID_SUBJECT', f'mailto:{DEFAULT_FROM_EMAIL}')

# Reciclagem dos avisos (apps/notificacoes/reciclagem.py).
NOTIFICACOES_RETER_LIDAS_DIAS = int(os.environ.get('NOTIFICACOES_RETER_LIDAS_DIAS', '30'))
NOTIFICACOES_RETER_DIAS = int(os.environ.get('NOTIFICACOES_RETER_DIAS', '90'))
NOTIFICACOES_MAX_POR_USUARIO = int(os.environ.get('NOTIFICACOES_MAX_POR_USUARIO', '200'))
NOTIFICACOES_PUSH_RETER_DIAS = int(os.environ.get('NOTIFICACOES_PUSH_RETER_DIAS', '90'))
NOTIFICACOES_RECICLAGEM_INTERVALO_HORAS = int(os.environ.get('NOTIFICACOES_RECICLAGEM_INTERVALO_HORAS', '24'))

