from django.contrib import admin

from .models import Passenger


@admin.register(Passenger)
class PassengerAdmin(admin.ModelAdmin):
    list_display = ('phone', 'is_active', 'date_joined')
    search_fields = ('phone',)
