from django.urls import path, include
from rest_framework.routers import DefaultRouter

from travelbookingapp.views import UserViewSet, CategoryViewSet, ServiceViewSet, ProviderServiceViewSet, BookingViewSet, \
    ProviderBookingViewSet, ProviderStatsViewSet, PaymentViewSet, ProviderPaymentViewSet, ReviewViewSet, \
    ProviderReviewViewSet

r = DefaultRouter()

r.register('users', UserViewSet)
r.register('categories', CategoryViewSet)
r.register('services', ServiceViewSet)
r.register('provider/services',ProviderServiceViewSet,basename="provider-service")
r.register("bookings", BookingViewSet, basename="booking")
r.register("provider/bookings", ProviderBookingViewSet, basename="provider-booking")
r.register("reviews", ReviewViewSet, basename="review")
r.register("provider/reviews", ProviderReviewViewSet, basename="provider-review")
r.register("provider", ProviderStatsViewSet,basename="provider-stats")
r.register("payments", PaymentViewSet, basename="payment")
r.register("provider/payments", ProviderPaymentViewSet, basename="provider-payment")


urlpatterns = [
    path('',include(r.urls)),
]