import logging

from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import AuthenticationFailed

from .models import Passenger

logger = logging.getLogger('charter.auth')


class PassengerJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        try:
            result = super().authenticate(request)
        except Exception:
            logger.exception('passenger JWT authenticate failed')
            raise

        if result is not None:
            user, token = result
            logger.debug(
                'passenger JWT ok user_id=%s phone=%s claims=%s',
                user.id,
                user.phone,
                dict(token.payload),
            )
        else:
            logger.debug('passenger JWT no token on request path=%s', request.path)

        return result

    def get_user(self, validated_token):
        passenger_id = validated_token.get('passenger_id')
        if passenger_id is None:
            logger.warning(
                'passenger JWT missing passenger_id claim token=%s',
                dict(validated_token.payload),
            )
            raise AuthenticationFailed('توکن نامعتبر است — دوباره وارد شوید.')

        try:
            passenger = Passenger.objects.get(id=passenger_id)
        except Passenger.DoesNotExist:
            logger.warning('passenger JWT user not found passenger_id=%s', passenger_id)
            raise AuthenticationFailed('کاربر پیدا نشد.')

        if not passenger.is_active:
            logger.warning('passenger JWT inactive passenger_id=%s', passenger_id)
            raise AuthenticationFailed('حساب کاربری غیرفعال است.')

        return passenger
