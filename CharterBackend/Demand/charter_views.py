import logging

from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from Supply.models import CharterRequest
from Supply.serializers import (
    CharterRequestCreateSerializer,
    CharterRequestReadSerializer,
    CharterRequestStatusSerializer,
)

from .authentication import PassengerJWTAuthentication

logger = logging.getLogger('charter.requests')


class PassengerCharterRequestListCreateView(APIView):
    authentication_classes = [PassengerJWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        logger.info(
            'GET passenger requests user_id=%s phone=%s',
            request.user.id,
            request.user.phone,
        )
        try:
            queryset = CharterRequest.objects.filter(passenger=request.user)
            count = queryset.count()
            logger.debug('passenger requests queryset count=%s', count)
            data = CharterRequestReadSerializer(queryset, many=True).data
            logger.info('GET passenger requests ok count=%s', len(data))
            return Response(data)
        except Exception:
            logger.exception(
                'GET passenger requests failed user_id=%s',
                request.user.id,
            )
            raise

    def post(self, request):
        logger.info(
            'POST passenger request user_id=%s phone=%s body=%s',
            request.user.id,
            request.user.phone,
            request.data,
        )
        try:
            serializer = CharterRequestCreateSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            charter_request = serializer.save(
                passenger=request.user,
                status=CharterRequest.Status.NEW,
            )
            logger.info(
                'POST passenger request created id=%s status=%s',
                charter_request.id,
                charter_request.status,
            )
            return Response(
                CharterRequestReadSerializer(charter_request).data,
                status=status.HTTP_201_CREATED,
            )
        except Exception:
            logger.exception(
                'POST passenger request failed user_id=%s body=%s',
                request.user.id,
                request.data,
            )
            raise


class PassengerCharterRequestDetailView(APIView):
    authentication_classes = [PassengerJWTAuthentication]
    permission_classes = [IsAuthenticated]

    PASSENGER_STATUSES = {
        CharterRequest.Status.ACCEPT_PASSENGER,
        CharterRequest.Status.DECLINE,
        CharterRequest.Status.CANCELLED,
    }

    def patch(self, request, pk):
        logger.info(
            'PATCH passenger request id=%s user_id=%s body=%s',
            pk,
            request.user.id,
            request.data,
        )
        try:
            charter_request = get_object_or_404(
                CharterRequest,
                pk=pk,
                passenger=request.user,
            )
            serializer = CharterRequestStatusSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            new_status = serializer.validated_data['status']
            if new_status not in self.PASSENGER_STATUSES:
                logger.warning(
                    'PATCH passenger request invalid status id=%s status=%s',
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
                charter_request.cancelled_by = CharterRequest.CancelledBy.PASSENGER
                update_fields.append('cancelled_by')
            charter_request.status = new_status
            charter_request.save(update_fields=update_fields)
            logger.info(
                'PATCH passenger request ok id=%s new_status=%s',
                pk,
                new_status,
            )
            return Response(CharterRequestReadSerializer(charter_request).data)
        except Exception:
            logger.exception(
                'PATCH passenger request failed id=%s user_id=%s',
                pk,
                request.user.id,
            )
            raise
