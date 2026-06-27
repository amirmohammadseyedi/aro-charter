import logging
import sys
import traceback

logger = logging.getLogger('charter.requests')


def _emit(message):
    """همیشه روی stdout چاپ کن — docker compose این را می‌گیرد."""
    print(f'[charter] {message}', file=sys.stdout, flush=True)


class RequestLogMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        _emit('RequestLogMiddleware loaded')

    def __call__(self, request):
        path = request.get_full_path()
        has_auth = bool(request.headers.get('Authorization'))
        origin = request.headers.get('Origin', '-')
        _emit(f'→ {request.method} {path} origin={origin} auth_header={has_auth}')
        logger.info(
            '→ %s %s origin=%s auth_header=%s',
            request.method,
            path,
            origin,
            has_auth,
        )

        try:
            response = self.get_response(request)
        except Exception:
            _emit(f'✕ {request.method} {path} EXCEPTION')
            logger.exception('unhandled exception %s %s', request.method, path)
            raise

        _emit(f'← {request.method} {path} {response.status_code}')
        logger.info('← %s %s %s', request.method, path, response.status_code)
        return response

    def process_exception(self, request, exception):
        _emit(f'✕ {request.method} {request.get_full_path()} {type(exception).__name__}: {exception}')
        logger.exception(
            'process_exception %s %s',
            request.method,
            request.get_full_path(),
        )
        traceback.print_exc(file=sys.stdout)
        return None
