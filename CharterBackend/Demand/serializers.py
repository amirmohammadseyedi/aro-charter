from rest_framework import serializers

from .models import Passenger


class PassengerSignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = Passenger
        fields = ('phone', 'password')

    def validate_phone(self, value):
        if Passenger.objects.filter(phone=value).exists():
            raise serializers.ValidationError('این شماره قبلاً ثبت شده است.')
        return value


class PassengerLoginSerializer(serializers.Serializer):
    phone = serializers.CharField()
    password = serializers.CharField(write_only=True)


class PassengerSerializer(serializers.ModelSerializer):
    date_joined = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Passenger
        fields = ('id', 'phone', 'date_joined')
        read_only_fields = ('id', 'phone', 'date_joined')
