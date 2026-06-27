import logging

from rest_framework_simplejwt.tokens import RefreshToken

logger = logging.getLogger('charter.auth')


class SupplierRefreshToken(RefreshToken):
    @classmethod
    def for_supplier(cls, supplier):
        token = cls()
        token['supplier_id'] = supplier.id
        logger.debug('issued supplier refresh token supplier_id=%s', supplier.id)
        return token

    @property
    def access_token(self):
        access = super().access_token
        access['supplier_id'] = self['supplier_id']
        return access


def get_supplier_tokens(supplier):
    refresh = SupplierRefreshToken.for_supplier(supplier)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }
