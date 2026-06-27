import logging

from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import AuthenticationFailed

from .models import Supplier

logger = logging.getLogger('charter.auth')


class SupplierJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        try:
            result = super().authenticate(request)
        except Exception:
            logger.exception('supplier JWT authenticate failed')
            raise

        if result is not None:
            user, token = result
            logger.debug(
                'supplier JWT ok user_id=%s phone=%s claims=%s',
                user.id,
                user.phone,
                dict(token.payload),
            )
        else:
            logger.debug('supplier JWT no token on request path=%s', request.path)

        return result

    def get_user(self, validated_token):
        supplier_id = validated_token.get('supplier_id')
        if supplier_id is None:
            logger.warning(
                'supplier JWT missing supplier_id claim token=%s',
                dict(validated_token.payload),
            )
            raise AuthenticationFailed('توکن نامعتبر است — دوباره وارد شوید.')

        try:
            supplier = Supplier.objects.get(id=supplier_id)
        except Supplier.DoesNotExist:
            logger.warning('supplier JWT user not found supplier_id=%s', supplier_id)
            raise AuthenticationFailed('کاربر پیدا نشد.')

        if not supplier.is_active:
            logger.warning('supplier JWT inactive supplier_id=%s', supplier_id)
            raise AuthenticationFailed('حساب کاربری غیرفعال است.')

        return supplier
