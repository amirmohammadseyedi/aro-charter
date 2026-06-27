from django.urls import path

from .charter_views import (
    PassengerCharterRequestDetailView,
    PassengerCharterRequestListCreateView,
)
from .views import PassengerLoginView, PassengerSignupView

urlpatterns = [
    path('auth/signup/', PassengerSignupView.as_view(), name='passenger-signup'),
    path('auth/login/', PassengerLoginView.as_view(), name='passenger-login'),
    path('requests/', PassengerCharterRequestListCreateView.as_view(), name='passenger-requests'),
    path('requests/<int:pk>/', PassengerCharterRequestDetailView.as_view(), name='passenger-request-detail'),
]
