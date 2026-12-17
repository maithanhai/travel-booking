from django.urls import path, include
from rest_framework.routers import DefaultRouter

from travelbookingapp.views import UserViewSet, CategoryViewSet, ServiceViewSet, ProviderServiceViewSet, BookingViewSet, ProviderBookingViewSet

r = DefaultRouter()

r.register('users', UserViewSet)
r.register('categories', CategoryViewSet)
r.register('services', ServiceViewSet)
r.register('provider/services',ProviderServiceViewSet,basename="provider-service")
r.register("bookings", BookingViewSet, basename="booking")
r.register("provider/bookings", ProviderBookingViewSet, basename="provider-booking")

urlpatterns = [
    path('',include(r.urls)),
]