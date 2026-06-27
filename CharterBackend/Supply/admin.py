from django.contrib import admin

from .models import CharterRequest, Supplier


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ('phone', 'is_active', 'date_joined')
    search_fields = ('phone',)


@admin.register(CharterRequest)
class CharterRequestAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'passenger',
        'registered_supplier',
        'origin',
        'destination',
        'departure_date_jalali',
        'return_date_jalali',
        'departure_time',
        'charter_type',
        'passenger_count',
        'service_count',
        'bus_type',
        'status',
        'created_at',
    )
    list_filter = ('status', 'charter_type', 'bus_type', 'trip_purpose')
    search_fields = ('origin', 'destination', 'boarding_place', 'passenger__phone')
    readonly_fields = ('created_at',)
    raw_id_fields = ('passenger', 'registered_supplier')
