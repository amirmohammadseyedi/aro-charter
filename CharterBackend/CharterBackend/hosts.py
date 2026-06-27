"""Host/domain allowlist — http, https, IP, localhost."""

SERVER_IP = '194.5.192.244'

FRONTEND_HOST = 'charter.arobus.net'
BACKEND_HOST = 'api-charter.arobus.net'

ALLOWED_HOSTNAMES = (
    'localhost',
    '127.0.0.1',
    FRONTEND_HOST,
    BACKEND_HOST,
    SERVER_IP,
)

SCHEMES = ('http', 'https')


def _origin(host, scheme, port=None):
    if port and not ((scheme == 'http' and port == 80) or (scheme == 'https' and port == 443)):
        return f'{scheme}://{host}:{port}'
    return f'{scheme}://{host}'


def frontend_cors_origins():
    """Origins allowed to call the API from a browser."""
    origins = []
    for scheme in SCHEMES:
        origins.append(_origin(FRONTEND_HOST, scheme))
        origins.append(_origin(SERVER_IP, scheme, 8083))
        origins.append(_origin('localhost', scheme, 8083))
        origins.append(_origin('127.0.0.1', scheme, 8083))
    return origins


def backend_cors_origins():
    """Direct browser access to API domain (admin, browsable API)."""
    origins = []
    for scheme in SCHEMES:
        origins.append(_origin(BACKEND_HOST, scheme))
        origins.append(_origin(SERVER_IP, scheme, 8082))
        origins.append(_origin('localhost', scheme, 8082))
        origins.append(_origin('127.0.0.1', scheme, 8082))
    return origins
