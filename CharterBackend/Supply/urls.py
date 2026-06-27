from django.urls import path

from .views import (
    SupplierCharterRequestDetailView,
    SupplierCharterRequestListView,
    SupplierLoginView,
    SupplierSignupView,
)

urlpatterns = [
    path('auth/signup/', SupplierSignupView.as_view(), name='supplier-signup'),
    path('auth/login/', SupplierLoginView.as_view(), name='supplier-login'),
    path('requests/', SupplierCharterRequestListView.as_view(), name='supplier-requests'),
    path('requests/<int:pk>/', SupplierCharterRequestDetailView.as_view(), name='supplier-request-detail'),
]
