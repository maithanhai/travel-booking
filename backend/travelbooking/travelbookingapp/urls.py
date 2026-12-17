from django.urls import path, include
from rest_framework.routers import DefaultRouter

from travelbookingapp.views import UserViewSet, CategoryViewSet, ServiceViewSet, ProviderServiceViewSet

r = DefaultRouter()

r.register('users', UserViewSet)
r.register('categories', CategoryViewSet)
r.register('services', ServiceViewSet)
r.register('provider/services/',ProviderServiceViewSet,basename="provider-service")
urlpatterns = [
    path('',include(r.urls)),
]