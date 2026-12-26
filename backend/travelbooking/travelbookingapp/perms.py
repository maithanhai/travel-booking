from operator import and_

from rest_framework import permissions

from travelbookingapp.models import User


class IsApprovedProvider(permissions.IsAuthenticated):
    def has_permission(self, request, view):
        return (super().has_permission(request, view) and
                request.user.role == User.Role.PROVIDER and
                request.user.is_approved)

class IsServiceOwner(IsApprovedProvider):
    def has_object_permission(self, request, view,obj):
        return obj.provider_id == request.user.pk

class IsCustomer(permissions.IsAuthenticated):
    def has_permission(self, request, view):
        return (super().has_permission(request, view) and
                request.user.role == User.Role.CUSTOMER)

class IsBookingOwner(IsCustomer):
    def has_object_permission(self, request, view, obj):
        return obj.customer_id == request.user.pk

class IsReviewOwner(IsCustomer):
    def has_object_permission(self, request, view, obj):
        return obj.customer_id == request.user.pk