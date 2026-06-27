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
    notes = models.TextField(blank=True, verbose_name='سایر توضیحات')
    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.NEW,
        verbose_name='وضعیت',
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='تاریخ ایجاد')

    class Meta:
        db_table = 'supply_charter_request'
        verbose_name = 'درخواست چارتر'
        verbose_name_plural = 'درخواست‌های چارتر'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.origin} → {self.destination} ({self.get_status_display()})'
