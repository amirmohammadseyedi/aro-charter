import logging

from rest_framework_simplejwt.tokens import RefreshToken

logger = logging.getLogger('charter.auth')


class PassengerRefreshToken(RefreshToken):
    @classmethod
    def for_passenger(cls, passenger):
        token = cls()
        token['passenger_id'] = passenger.id
        logger.debug('issued passenger refresh token passenger_id=%s', passenger.id)
        return token

    @property
    def access_token(self):
        access = super().access_token
        access['passenger_id'] = self['passenger_id']
        return access


def get_passenger_tokens(passenger):
    refresh = PassengerRefreshToken.for_passenger(passenger)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }
