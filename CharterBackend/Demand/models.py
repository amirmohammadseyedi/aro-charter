from django.contrib.auth.models import AbstractUser
from django.db import models


class Passenger(AbstractUser):
    username = None
    phone = models.CharField(max_length=11, unique=True)

    groups = models.ManyToManyField(
        'auth.Group',
        related_name='passenger_set',
        related_query_name='passenger',
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='passenger_set',
        related_query_name='passenger',
        blank=True,
    )

    USERNAME_FIELD = 'phone'
    REQUIRED_FIELDS = []

    class Meta:
        db_table = 'demand_passenger'
        verbose_name = 'passenger'
        verbose_name_plural = 'passengers'
