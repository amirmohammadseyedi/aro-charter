from django.utils import timezone
from django.utils.dateparse import parse_time
import logging
from rest_framework import serializers

from .models import CharterRequest, Supplier, validate_jalali_date

logger = logging.getLogger('charter.requests')

STATUS_HISTORY_LABELS = {
    CharterRequest.Status.NEW: 'ثبت درخواست',
    CharterRequest.Status.IN_PROGRESS: 'شروع بررسی',
    CharterRequest.Status.WAIT_FOR_PASSENGER: 'ارسال پیشنهاد قیمت',
    CharterRequest.Status.ACCEPT_PASSENGER: 'تأیید پیشنهاد توسط مسافر',
    CharterRequest.Status.DONE: 'سفر قطعی شد',
    CharterRequest.Status.DECLINE: 'رد شده',
    CharterRequest.Status.CANCELLED: 'سفر لغو شد',
}


def jalali_string_to_dict(value):
    year, month, day = value.split('-')
    return {'jy': int(year), 'jm': int(month), 'jd': int(day)}


def format_stamp(dt):
    local = timezone.localtime(dt)
    fa_digits = '۰۱۲۳۴۵۶۷۸۹'
    def to_fa(s):
        return ''.join(fa_digits[int(c)] if c.isdigit() else c for c in s)

    return to_fa(local.strftime('%Y/%m/%d • %H:%M'))


class CharterRequestCreateSerializer(serializers.ModelSerializer):
    return_date_jalali = serializers.CharField(
        required=False,
        allow_null=True,
        allow_blank=True,
        validators=[validate_jalali_date],
    )
    return_time = serializers.CharField(
        required=False,
        allow_null=True,
        allow_blank=True,
    )

    class Meta:
        model = CharterRequest
        fields = (
            'origin',
            'destination',
            'departure_date_jalali',
            'departure_time',
            'return_date_jalali',
            'return_time',
            'charter_type',
            'boarding_place',
            'bus_type',
            'trip_purpose',
            'passenger_count',
            'service_count',
            'proposed_price_toman',
            'notes',
        )

    def validate_passenger_count(self, value):
        if value < 1:
            raise serializers.ValidationError('حداقل یک مسافر.')
        return value

    def validate_service_count(self, value):
        if value < 1:
            raise serializers.ValidationError('حداقل یک سرویس.')
        return value

    def validate(self, attrs):
        data = self.initial_data if isinstance(self.initial_data, dict) else {}
        charter_type = attrs.get('charter_type') or data.get('charter_type')
        needs_return = charter_type in (
            CharterRequest.CharterType.ROUNDTRIP,
            CharterRequest.CharterType.DISPOSAL,
        )

        errors = {}
        return_date = attrs.get('return_date_jalali') or data.get('return_date_jalali')
        return_time_raw = attrs.get('return_time') or data.get('return_time')
        return_time = None
        if return_time_raw is not None and str(return_time_raw).strip() != '':
            return_time = parse_time(str(return_time_raw).strip())
            if return_time is None:
                errors.setdefault('return_time', 'فرمت ساعت برگشت نامعتبر است.')
            else:
                attrs['return_time'] = return_time

        if needs_return:
            if not return_date or str(return_date).strip() == '':
                errors['return_date_jalali'] = 'تاریخ برگشت الزامی است.'
            else:
                attrs['return_date_jalali'] = str(return_date).strip()

            if not return_time and 'return_time' not in errors:
                errors['return_time'] = 'ساعت برگشت الزامی است.'
        else:
            attrs['return_date_jalali'] = None
            attrs['return_time'] = None

        if errors:
            raise serializers.ValidationError(errors)

        bus_type = attrs.get('bus_type') or data.get('bus_type')
        passenger_count = attrs.get('passenger_count', data.get('passenger_count', 1))
        service_count = attrs.get('service_count', data.get('service_count', 1))
        capacity_error = CharterRequest.validate_passenger_capacity(
            bus_type, passenger_count, service_count,
        )
        if capacity_error:
            raise serializers.ValidationError({'passenger_count': capacity_error})

        return attrs


class CharterRequestReadSerializer(serializers.ModelSerializer):
    class Meta:
        model = CharterRequest
        fields = (
            'id',
            'status',
            'origin',
            'destination',
            'departure_date_jalali',
            'departure_time',
            'charter_type',
            'boarding_place',
            'bus_type',
            'trip_purpose',
            'proposed_price_toman',
            'notes',
            'created_at',
            'passenger',
        )

    def to_representation(self, instance):
        try:
            year = instance.departure_date_jalali.split('-')[0]
            passenger = instance.passenger
            return {
                'id': instance.id,
                'code': f'REQ-{year}-{instance.id}',
                'status': instance.status,
                'cancelledBy': instance.cancelled_by or None,
                'origin': instance.origin,
                'destination': instance.destination,
                'jDate': jalali_string_to_dict(instance.departure_date_jalali),
                'departureTime': instance.departure_time.strftime('%H:%M'),
                'returnDate': (
                    jalali_string_to_dict(instance.return_date_jalali)
                    if instance.return_date_jalali
                    else None
                ),
                'returnTime': (
                    instance.return_time.strftime('%H:%M')
                    if instance.return_time
                    else None
                ),
                'charterType': instance.charter_type,
                'boardingPlace': instance.boarding_place,
                'busType': instance.bus_type,
                'purpose': instance.trip_purpose,
                'proposedPrice': instance.proposed_price_toman,
                'previousProposedPrice': instance.previous_proposed_price_toman,
                'notes': instance.notes,
                'passengerName': passenger.phone,
                'passengerPhone': passenger.phone,
                'passengerCount': instance.passenger_count,
                'serviceCount': instance.service_count,
                'quotedPrice': None,
                'createdAt': format_stamp(instance.created_at),
                'history': [
                    {
                        'key': instance.status,
                        'label': STATUS_HISTORY_LABELS.get(instance.status, instance.get_status_display()),
                        'time': format_stamp(instance.created_at),
                    },
                ],
            }
        except Exception:
            logger.exception(
                'serialize charter request failed id=%s departure_date=%s departure_time=%s',
                instance.id,
                instance.departure_date_jalali,
                instance.departure_time,
            )
            raise


class CharterRequestStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=CharterRequest.Status.choices)
    cancelled_by = serializers.ChoiceField(
        choices=CharterRequest.CancelledBy.choices,
        required=False,
        allow_null=True,
    )
    proposed_price_toman = serializers.IntegerField(
        required=False,
        allow_null=True,
        min_value=0,
    )


class SupplierSignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = Supplier
        fields = ('phone', 'password')

    def validate_phone(self, value):
        if Supplier.objects.filter(phone=value).exists():
            raise serializers.ValidationError('این شماره قبلاً ثبت شده است.')
        return value


class SupplierLoginSerializer(serializers.Serializer):
    phone = serializers.CharField()
    password = serializers.CharField(write_only=True)


class SupplierSerializer(serializers.ModelSerializer):
    date_joined = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Supplier
        fields = ('id', 'phone', 'date_joined')
        read_only_fields = ('id', 'phone', 'date_joined')
