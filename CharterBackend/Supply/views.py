from django.shortcuts import get_object_or_404
import logging
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .authentication import SupplierJWTAuthentication
from .models import CharterRequest, Supplier
from .serializers import (
    CharterRequestReadSerializer,
    CharterRequestStatusSerializer,
    SupplierLoginSerializer,
    SupplierSerializer,
    SupplierSignupSerializer,
)
from .tokens import get_supplier_tokens

logger = logging.getLogger('charter.requests')


class SupplierSignupView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = SupplierSignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        password = serializer.validated_data['password']
        supplier = Supplier(phone=serializer.validated_data['phone'])
        supplier.set_password(password)
        supplier.save()

        tokens = get_supplier_tokens(supplier)
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': SupplierSerializer(supplier).data,
        }, status=status.HTTP_201_CREATED)


class SupplierLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = SupplierLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            supplier = Supplier.objects.get(phone=serializer.validated_data['phone'])
        except Supplier.DoesNotExist:
            supplier = None

        if supplier is None or not supplier.check_password(serializer.validated_data['password']):
            return Response(
                {'detail': 'شماره یا گذرواژه اشتباه است.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        tokens = get_supplier_tokens(supplier)
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': SupplierSerializer(supplier).data,
        })


class SupplierCharterRequestListView(APIView):
    authentication_classes = [SupplierJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        logger.info(
            'GET supplier requests user_id=%s phone=%s',
            request.user.id,
            request.user.phone,
        )
        try:
            queryset = CharterRequest.objects.select_related('passenger').all()
            data = CharterRequestReadSerializer(queryset, many=True).data
            logger.info('GET supplier requests ok count=%s', len(data))
            return Response(data)
        except Exception:
            logger.exception(
                'GET supplier requests failed user_id=%s',
                request.user.id,
            )
            raise


class SupplierCharterRequestDetailView(APIView):
    authentication_classes = [SupplierJWTAuthentication]
    permission_classes = [IsAuthenticated]

    SUPPLIER_STATUSES = {
        CharterRequest.Status.IN_PROGRESS,
        CharterRequest.Status.WAIT_FOR_PASSENGER,
        CharterRequest.Status.DONE,
        CharterRequest.Status.DECLINE,
        CharterRequest.Status.CANCELLED,
    }

    def patch(self, request, pk):
        logger.info(
            'PATCH supplier request id=%s user_id=%s body=%s',
            pk,
            request.user.id,
            request.data,
        )
        try:
            charter_request = get_object_or_404(CharterRequest, pk=pk)
            serializer = CharterRequestStatusSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            new_status = serializer.validated_data['status']
            if new_status not in self.SUPPLIER_STATUSES:
                logger.warning(
                    'PATCH supplier request invalid status id=%s status=%s',
                    pk,
                    new_status,
                )
                return Response(
                    {'detail': 'تغییر وضعیت مجاز نیست.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            update_fields = ['status']
            if new_status == CharterRequest.Status.CANCELLED:
                # cancellation is only allowed once a trip has been finalized
                if charter_request.status != CharterRequest.Status.DONE:
                    return Response(
                        {'detail': 'فقط سفرهای قطعی‌شده قابل لغو هستند.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                charter_request.cancelled_by = CharterRequest.CancelledBy.SUPPLIER
                update_fields.append('cancelled_by')
            # the supplier's offered price replaces the proposed price;
            # the model's save() keeps the old value as the previous price
            new_price = serializer.validated_data.get('proposed_price_toman')
            if new_price is not None:
                charter_request.proposed_price_toman = new_price
                update_fields.append('proposed_price_toman')
            charter_request.status = new_status
            charter_request.save(update_fields=update_fields)
            logger.info('PATCH supplier request ok id=%s new_status=%s', pk, new_status)
            return Response(CharterRequestReadSerializer(charter_request).data)
        except Exception:
            logger.exception(
                'PATCH supplier request failed id=%s user_id=%s',
                pk,
                request.user.id,
            )
            raise
