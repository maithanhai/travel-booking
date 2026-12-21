from datetime import datetime

from ckeditor_uploader.widgets import CKEditorUploadingWidget
from django import forms
from django.contrib import admin, messages
from django.db.models import Sum, Count
from django.template.response import TemplateResponse
from django.urls import path
from django.utils.safestring import mark_safe
from django.contrib.auth.admin import UserAdmin as DefaultUserAdmin


from travelbookingapp.models import Category, Payment, Service, User, Booking, Review


# Register your models here.

class MyAdminSite(admin.AdminSite):
    site_header = 'Hệ thống đặt vé du lịch'
    site_title = 'Trang quản trị'
    index_title = 'Bảng điều khiển'
    def get_urls(self):
        return [
            path('stats/', self.admin_view(self.stats_view),name='stats_view'),
        ] + super().get_urls()

    def stats_view(self, request):
        now=datetime.now()
        year=request.GET.get('year',default=now.year)
        months = range(1, 13)
        active_service_count=Service.objects.filter(active=True).count()
        total_bookings=Booking.objects.filter(active=True,created_date__year=year).count()
        total_revenue=Payment.objects.filter(status=Payment.Status.SUCCESS,active=True,paid_date__year=year)\
                    .aggregate(sum_revenue=Sum('amount',default=0))["sum_revenue"]
        monthly_bookings=Booking.objects.filter(active=True,created_date__year=year)\
                    .values('created_date__month')\
                    .annotate(total_bookings=Count('id'))
        monthly_revenue=Payment.objects.filter(active=True,status=Payment.Status.SUCCESS,paid_date__year=year)\
                    .values('paid_date__month')\
                    .annotate(sum_revenue=Sum('amount'))

        return TemplateResponse(request,'admin/stats.html',{
            'year':year,
            'current_year':now.year,
            'active_service_count': active_service_count,
            'total_bookings': total_bookings,
            'total_revenue': total_revenue,
            'monthly_bookings': monthly_bookings,
            'monthly_revenue': monthly_revenue,
            'months':months,
        })
class ReviewInline(admin.TabularInline):
    model = Review
    fields = ("customer", "rating", "comment")
    readonly_fields = fields
    extra = 0
    can_delete = False
    def has_add_permission(self, request, obj=None):
        return False
    def has_change_permission(self, request, obj=None):
        return False

class ServiceAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'price', 'location', 'total_quantity', 'available_quantity','category']
    search_fields = ['name','location']
    list_filter = ['category', 'active']
    readonly_fields = ['image_view']
    fields = (
        "name", "description", "image_view","image", "price", "location",
        "departure_time", "total_quantity", "available_quantity", "provider", "category", "active",
    )
    inlines = [ReviewInline]
    def image_view(self, obj):
        return mark_safe(f'<img src="{obj.image.url}" width="200" style="border-radius: 5px;" />')

# duyet tai khoan nha cung cap
class CustomUserAdmin(DefaultUserAdmin):
    list_display = ['username','email','first_name','last_name','role','is_approved','phone']
    list_filter = ['is_approved','role','is_active']
    fieldsets = DefaultUserAdmin.fieldsets + (
        ("Thông tin nhà cung cấp",{"fields": ("role","is_approved","company_name","address","description",),},),
    )
    actions = ['approve_providers',]
    def approve_providers(self, request, queryset):
        providers_to_approve = queryset.filter(role=User.Role.PROVIDER,is_approved=False)
        count = providers_to_approve.update(is_approved=True)
        self.message_user(request,f'Đã duyệt thành công {count} tài khoản nhà cung ấp', level=messages.SUCCESS)
    approve_providers.short_description = 'Duyệt nhà cung cấp'

class PaymentAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False



admin_site=MyAdminSite()
admin_site.register(User,CustomUserAdmin)
admin_site.register(Category)
admin_site.register(Service, ServiceAdmin)
admin_site.register(Booking)
admin_site.register(Payment, PaymentAdmin)
