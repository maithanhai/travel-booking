from django.contrib import admin
from django.urls import path

from travelbookingapp.models import Category, Payment, Service, User


# Register your models here.

class MyAdminSite(admin.AdminSite):
    site_header = 'Travel Booking'

    def get_urls(self):
        return [
            path('stats/', self.stats_view)
        ] + super().get_urls()

    def stats_view(self, request):
        pass


admin_site=MyAdminSite()
admin_site.register(User)
admin_site.register(Category)
admin_site.register(Service)
