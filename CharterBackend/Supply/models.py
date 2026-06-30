import re

from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.db import models


class Supplier(AbstractUser):
    username = None
    phone = models.CharField(max_length=11, unique=True)

    groups = models.ManyToManyField(
        'auth.Group',
        related_name='supplier_set',
        related_query_name='supplier',
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='supplier_set',
        related_query_name='supplier',
        blank=True,
    )

    USERNAME_FIELD = 'phone'
    REQUIRED_FIELDS = []

    class Meta:
        db_table = 'supply_supplier'
        verbose_name = 'supplier'
        verbose_name_plural = 'suppliers'


JALALI_DATE_PATTERN = re.compile(
    r'^1[2-5]\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
)


def validate_jalali_date(value):
    if not JALALI_DATE_PATTERN.match(value):
        raise ValidationError(
            'تاریخ شمسی نامعتبر است. فرمت: 1405-03-12 (سال-ماه-روز)'
        )
    year, month, day = (int(x) for x in value.split('-'))
    if month < 1 or month > 12:
        raise ValidationError('ماه باید بین ۱ تا ۱۲ باشد.')
    if day < 1 or day > 31:
        raise ValidationError('روز نامعتبر است.')
    if month <= 6 and day > 31:
        raise ValidationError('روز اول تا ششم سال نمی‌تواند بیشتر از ۳۱ باشد.')
    if 7 <= month <= 11 and day > 30:
        raise ValidationError('روز ماه‌های هفتم تا یازدهم نمی‌تواند بیشتر از ۳۰ باشد.')
    if month == 12 and day > 30:
        raise ValidationError('روز اسفند نمی‌تواند بیشتر از ۳۰ باشد.')


class CharterRequest(models.Model):
    class CharterType(models.TextChoices):
        ONEWAY = 'oneway', 'رفت'
        ROUNDTRIP = 'roundtrip', 'رفت و برگشت'
        DISPOSAL = 'disposal', 'در اختیار'

    class BusType(models.TextChoices):
        CLASSIC = 'classic44', 'کلاسیک'
        SINGLE_SEAT = 'single32', 'تک صندلی'
        VIP = 'vip25', 'VIP'

    BUS_TYPE_CAPACITY = {
        BusType.VIP: 25,
        BusType.SINGLE_SEAT: 32,
        BusType.CLASSIC: 44,
    }

    @classmethod
    def validate_passenger_capacity(cls, bus_type, passenger_count, service_count):
        """Return a Persian error message if passengers exceed total bus capacity, else None."""
        capacity = cls.BUS_TYPE_CAPACITY.get(bus_type)
        if not capacity:
            return None
        total_capacity = service_count * capacity
        if passenger_count <= total_capacity:
            return None
        min_services = (passenger_count + capacity - 1) // capacity
        bus_label = dict(cls.BusType.choices).get(bus_type, bus_type)
        return (
            f'تعداد مسافران ({passenger_count} نفر) از ظرفیت کل سرویس‌ها '
            f'({total_capacity} نفر = {service_count} × {capacity} نفر {bus_label}) بیشتر است. '
            f'حداقل {min_services} سرویس (اتوبوس) لازم است.'
        )

    class TripPurpose(models.TextChoices):
        PILGRIMAGE = 'pilgrimage', 'زیارتی'
        TOUR = 'tour', 'تور'
        BUSINESS = 'business', 'کاری'
        OTHER = 'other', 'سایر'

    class Status(models.TextChoices):
        NEW = 'new', 'جدید'
        IN_PROGRESS = 'in_progress', 'در حال بررسی'
        WAIT_FOR_PASSENGER = 'wait_for_passenger', 'منتظر مسافر'
        ACCEPT_PASSENGER = 'accept_passenger', 'تأیید مسافر'
        DONE = 'done', 'انجام شد'
        DECLINE = 'decline', 'رد شده'
        CANCELLED = 'cancelled', 'لغو شده'

    class CancelledBy(models.TextChoices):
        PASSENGER = 'passenger', 'مسافر'
        SUPPLIER = 'supplier', 'تأمین‌کننده'

    passenger = models.ForeignKey(
        'Demand.Passenger',
        on_delete=models.CASCADE,
        related_name='charter_requests',
        verbose_name='مسافر',
    )
    registered_supplier = models.ForeignKey(
        Supplier,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='registered_charter_requests',
        verbose_name='ثبت‌کننده (تأمین‌کننده)',
        help_text='اگر مسافر خودش ثبت کرده باشد خالی است.',
    )
    origin = models.CharField(max_length=255, verbose_name='مبدا')
    departure_date_jalali = models.CharField(
        max_length=10,
        validators=[validate_jalali_date],
        verbose_name='تاریخ حرکت (شمسی)',
        help_text='مثال: 1405-03-12',
    )
    charter_type = models.CharField(
        max_length=20,
        choices=CharterType.choices,
        verbose_name='نوع دربستی',
    )
    departure_time = models.TimeField(verbose_name='ساعت حرکت')
    return_date_jalali = models.CharField(
        max_length=10,
        validators=[validate_jalali_date],
        null=True,
        blank=True,
        verbose_name='تاریخ برگشت (شمسی)',
        help_text='برای رفت و برگشت و در اختیار',
    )
    return_time = models.TimeField(
        null=True,
        blank=True,
        verbose_name='ساعت برگشت',
    )
    destination = models.CharField(max_length=255, verbose_name='مقصد')
    boarding_place = models.CharField(max_length=255, verbose_name='محل سوار شدن')
    bus_type = models.CharField(
        max_length=20,
        choices=BusType.choices,
        verbose_name='نوع اتوبوس',
    )
    trip_purpose = models.CharField(
        max_length=20,
        choices=TripPurpose.choices,
        verbose_name='هدف سفر',
    )
    passenger_count = models.PositiveSmallIntegerField(
        default=1,
        verbose_name='تعداد مسافر',
    )
    service_count = models.PositiveSmallIntegerField(
        default=1,
        verbose_name='تعداد سرویس (اتوبوس)',
    )
    proposed_price_toman = models.PositiveBigIntegerField(
        null=True,
        blank=True,
        verbose_name='قیمت پیشنهادی (تومان)',
    )
    previous_proposed_price_toman = models.PositiveBigIntegerField(
        null=True,
        blank=True,
        verbose_name='قیمت پیشنهادی قبلی (تومان)',
        help_text='هر بار که قیمت پیشنهادی تغییر کند، مقدار قبلی به‌صورت خودکار اینجا ذخیره می‌شود.',
    )
    notes = models.TextField(blank=True, verbose_name='سایر توضیحات')
    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.NEW,
        verbose_name='وضعیت',
    )
    cancelled_by = models.CharField(
        max_length=20,
        choices=CancelledBy.choices,
        null=True,
        blank=True,
        verbose_name='لغو شده توسط',
        help_text='مشخص می‌کند چه کسی درخواست را لغو کرده است.',
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ ایجاد')

    class Meta:
        db_table = 'supply_charter_request'
        verbose_name = 'درخواست چارتر'
        verbose_name_plural = 'درخواست‌های چارتر'
        ordering = ['-created_at']

    def clean(self):
        super().clean()
        capacity_error = self.validate_passenger_capacity(
            self.bus_type, self.passenger_count, self.service_count,
        )
        if capacity_error:
            raise ValidationError({'passenger_count': capacity_error})

    def save(self, *args, **kwargs):
        # whenever the proposed price changes, keep the old value as the previous price
        if self.pk:
            old_price = (
                type(self)
                .objects.filter(pk=self.pk)
                .values_list('proposed_price_toman', flat=True)
                .first()
            )
            if old_price != self.proposed_price_toman:
                self.previous_proposed_price_toman = old_price
                update_fields = kwargs.get('update_fields')
                if update_fields is not None:
                    update_fields = set(update_fields)
                    if 'proposed_price_toman' in update_fields:
                        update_fields.add('previous_proposed_price_toman')
                        kwargs['update_fields'] = update_fields
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.origin} → {self.destination} ({self.get_status_display()})'
