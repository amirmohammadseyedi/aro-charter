from rest_framework import status
import logging
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Passenger
from .serializers import (
    PassengerLoginSerializer,
    PassengerSerializer,
    PassengerSignupSerializer,
)
from .tokens import get_passenger_tokens

logger = logging.getLogger('charter.auth')


class PassengerSignupView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = PassengerSignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        password = serializer.validated_data['password']
        passenger = Passenger(phone=serializer.validated_data['phone'])
        passenger.set_password(password)
        passenger.save()

        tokens = get_passenger_tokens(passenger)
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': PassengerSerializer(passenger).data,
        }, status=status.HTTP_201_CREATED)


class PassengerLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        logger.info('POST passenger login phone=%s', request.data.get('phone'))
        serializer = PassengerLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            passenger = Passenger.objects.get(phone=serializer.validated_data['phone'])
        except Passenger.DoesNotExist:
            passenger = None

        if passenger is None or not passenger.check_password(serializer.validated_data['password']):
            logger.warning('passenger login failed phone=%s', serializer.validated_data['phone'])
            return Response(
                {'detail': 'شماره یا گذرواژه اشتباه است.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            tokens = get_passenger_tokens(passenger)
        except Exception:
            logger.exception('passenger login token error passenger_id=%s', passenger.id)
            raise

        logger.info('passenger login ok passenger_id=%s', passenger.id)
        return Response({
            'access': tokens['access'],
            'refresh': tokens['refresh'],
            'user': PassengerSerializer(passenger).data,
        })
