#!/bin/bash
set -e
export PYTHONIOENCODING=utf8

echo "=== Cài đặt thư viện từ requirements.txt ==="
pip install -r requirements.txt

echo "=== Collecting static files ==="
python manage.py collectstatic --no-input

echo "=== Thực thi migrate cơ sở dữ liệu ==="
python manage.py migrate

echo "=== CẢNH BÁO: Xóa toàn bộ dữ liệu, kể cả OAuth application/token ==="
python manage.py flush --no-input

echo "=== Tạo superuser (Admin) ==="
export DJANGO_SUPERUSER_USERNAME=admin
export DJANGO_SUPERUSER_EMAIL=admin@example.com
export DJANGO_SUPERUSER_PASSWORD=123456

python manage.py createsuperuser --no-input || echo "SuperUser đã tồn tại!"

echo "=== Chèn dữ liệu mẫu TravelBooking ==="
python manage.py shell -c "import sys; exec(compile(sys.stdin.read(), 'TravelBooking seed', 'exec'))" << 'EOF'
import sys
sys.stdout.reconfigure(encoding='utf-8')

from datetime import timedelta
from itertools import zip_longest
from django.utils import timezone
from django.contrib.auth.hashers import make_password
from django.db.models import Sum
from travelbookingapp.models import Category, Service, Booking, Payment, Review
from django.contrib.auth import get_user_model

User = get_user_model()
now = timezone.now()
today = timezone.localdate()
service_start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0) - timedelta(days=1)
password = make_password('123456')
avatar = 'image/upload/v1797213335/tour.jpg'

# 1. Users
admin, _ = User.objects.get_or_create(username='admin', defaults={
    'email': 'admin@example.com', 'password': password,
    'role': User.Role.ADMIN, 'is_staff': True, 'is_superuser': True,
    'phone': '0900000001'
})
admin.role = User.Role.ADMIN
admin.is_staff = True
admin.is_superuser = True
admin.phone = admin.phone or '0900000001'
admin.avatar = admin.avatar or avatar
admin.first_name = admin.first_name or 'Quản trị'
admin.last_name = admin.last_name or 'Hệ thống'
admin.full_clean()
admin.save()

providers = []
for username, company, address, approved in [
    ('provider1', 'Du lịch Việt', 'TP. Hồ Chí Minh', True),
    ('provider2', 'Khách sạn Ánh Dương', 'Đà Nẵng', True),
    ('provider3', 'Vận tải Phương Nam', 'TP. Hồ Chí Minh', True),
    ('provider_pending', 'Du lịch Biển Xanh', 'Nha Trang', False),
]:
    user, _ = User.objects.get_or_create(username=username, defaults={
        'email': username + '@example.com',
        'password': password,
        'role': User.Role.PROVIDER,
        'company_name': company,
        'address': address,
        'description': 'Nhà cung cấp dịch vụ du lịch',
        'is_approved': approved,
        'phone': '0901234567',
        'first_name': company,
        'last_name': 'Nhà cung cấp',
        'avatar': avatar,
    })
    user.first_name = user.first_name or company
    user.last_name = user.last_name or 'Nhà cung cấp'
    user.avatar = user.avatar or avatar
    user.full_clean()
    user.save()
    providers.append(user)

customers = []
for username, first, last in [('customer', 'An', 'Nguyễn Văn'), ('customer2', 'Hải', 'Trần Minh'), ('customer3', 'Linh', 'Lê Ngọc')]:
    user, _ = User.objects.get_or_create(username=username, defaults={
        'email': username + '@example.com',
        'password': password,
        'role': User.Role.CUSTOMER,
        'first_name': first,
        'last_name': last,
        'phone': '0912345678',
        'avatar': avatar,
    })
    user.avatar = user.avatar or avatar
    user.full_clean()
    user.save()
    customers.append(user)

# 2. Categories: mỗi danh mục quyết định một kiểu đặt chỗ.
categories = []
for name, booking_type, description in [
    ('Tour du lịch', Category.BookingType.TRIP, 'Các tour tham quan và nghỉ dưỡng'),
    ('Khách sạn', Category.BookingType.STAY, 'Dịch vụ lưu trú và thuê phòng'),
    ('Vé di chuyển', Category.BookingType.TRIP, 'Vé máy bay, tàu hỏa và xe khách'),
]:
    category, _ = Category.objects.get_or_create(name=name, defaults={
        'booking_type': booking_type,
        'description': description,
    })
    category.booking_type = booking_type
    category.created_date = min(category.created_date, service_start)
    category.full_clean()
    category.save()
    categories.append(category)
tour, hotel, transport = categories

# Resource identifier dùng cùng cloud_name đã cấu hình trong settings.
images = {
    tour.pk: 'image/upload/v1797213335/tour.jpg',
    hotel.pk: 'image/upload/v1797213336/hotel.jpg',
    transport.pk: 'image/upload/v1797213335/transport.jpg',
}
statuses = [Booking.Status.PENDING, Booking.Status.CONFIRMED, Booking.Status.COMPLETED, Booking.Status.CANCELLED]
# 3. Services: 10 dịch vụ mỗi danh mục
data = [
    (tour, providers[0], 'Tour Đà Lạt 3 ngày 2 đêm', 'Đà Lạt', 2500000),
    (tour, providers[0], 'Tour Nha Trang 3 ngày 2 đêm', 'Nha Trang', 3200000),
    (tour, providers[0], 'Tour Phú Quốc 4 ngày 3 đêm', 'Phú Quốc', 5500000),
    (tour, providers[0], 'Tour Đà Nẵng - Hội An', 'Đà Nẵng', 3900000),
    (tour, providers[0], 'Tour Huế 2 ngày 1 đêm', 'Huế', 1800000),
    (tour, providers[0], 'Tour Hạ Long', 'Quảng Ninh', 2800000),
    (tour, providers[0], 'Tour Sa Pa', 'Lào Cai', 3500000),
    (tour, providers[0], 'Tour miền Tây', 'Cần Thơ', 1200000),
    (tour, providers[0], 'Tour Mũi Né', 'Phan Thiết', 1600000),
    (tour, providers[0], 'Tour Côn Đảo', 'Côn Đảo', 4800000),
    (hotel, providers[1], 'Phòng Standard Đà Nẵng', 'Đà Nẵng', 450000),
    (hotel, providers[1], 'Phòng Deluxe Đà Nẵng', 'Đà Nẵng', 850000),
    (hotel, providers[1], 'Phòng Suite hướng biển', 'Nha Trang', 1800000),
    (hotel, providers[1], 'Phòng đôi Đà Lạt', 'Đà Lạt', 550000),
    (hotel, providers[1], 'Phòng gia đình Phú Quốc', 'Phú Quốc', 1400000),
    (hotel, providers[1], 'Phòng Superior Hội An', 'Hội An', 750000),
    (hotel, providers[1], 'Phòng đơn Huế', 'Huế', 350000),
    (hotel, providers[1], 'Phòng Deluxe Sa Pa', 'Lào Cai', 950000),
    (hotel, providers[1], 'Phòng đôi Hạ Long', 'Quảng Ninh', 800000),
    (hotel, providers[1], 'Phòng nghỉ Mũi Né', 'Phan Thiết', 650000),
    (transport, providers[2], 'Vé xe TP.HCM - Đà Lạt', 'Đà Lạt', 320000),
    (transport, providers[2], 'Vé xe TP.HCM - Nha Trang', 'Nha Trang', 380000),
    (transport, providers[2], 'Vé máy bay TP.HCM - Hà Nội', 'Hà Nội', 1800000),
    (transport, providers[2], 'Vé máy bay TP.HCM - Đà Nẵng', 'Đà Nẵng', 1250000),
    (transport, providers[2], 'Vé tàu TP.HCM - Huế', 'Huế', 950000),
    (transport, providers[2], 'Vé xe TP.HCM - Cần Thơ', 'Cần Thơ', 180000),
    (transport, providers[2], 'Vé máy bay TP.HCM - Phú Quốc', 'Phú Quốc', 1100000),
    (transport, providers[2], 'Vé tàu Hà Nội - Lào Cai', 'Lào Cai', 450000),
    (transport, providers[2], 'Vé xe TP.HCM - Phan Thiết', 'Phan Thiết', 220000),
    (transport, providers[2], 'Vé máy bay Hà Nội - Nha Trang', 'Nha Trang', 1650000),
]
# Xen kẽ danh mục khi lưu, giữ chỉ số gốc để không đổi khách hàng/trạng thái/tổng tiền mẫu.
category_rows = {category.pk: [] for category in categories}
for i, row in enumerate(data):
    category_rows[row[0].pk].append((i, row))
mixed_rows = (
    row
    for batch in zip_longest(*category_rows.values())
    for row in batch
    if row is not None
)
services = []
for position, (i, (category, provider, name, location, price)) in enumerate(mixed_rows):
    booking_type = category.booking_type
    departure = None
    if booking_type == Category.BookingType.TRIP:
        departure = now - timedelta(days=7) if statuses[i % 4] == Booking.Status.COMPLETED else now + timedelta(days=7+i)
    service, _ = Service.objects.get_or_create(name=name, category=category, provider=provider, defaults={
        'description': f'<p>{name}. Dịch vụ du lịch tại {location}.</p>',
        'image': images[category.pk], 'price': price, 'location': location,
        'departure_time': departure,
        'total_quantity': 40, 'available_quantity': 40,
    })
    if booking_type == Category.BookingType.STAY:
        service.departure_time = None
    elif service.departure_time is None:
        service.departure_time = departure
    if str(service.image).startswith('https://res.cloudinary.com/esydshgf/'):
        service.image = images[category.pk]
    service.created_date = service_start + timedelta(seconds=position)
    User.objects.filter(pk=provider.pk, date_joined__gt=service.created_date).update(date_joined=service.created_date)
    service.full_clean()
    service.save()
    services.append((i, service))

# 4. Bookings, Payments, Reviews
# Mỗi đơn mẫu có contact_name riêng để chạy lại không tạo trùng.
paid_index = 0
for i, service in services:
    customer = customers[i % len(customers)]
    status = statuses[i % len(statuses)]
    quantity = 2
    contact = f'{customer.last_name} {customer.first_name} (Mẫu {i+1})'
    booking = Booking.objects.filter(customer=customer, service=service, contact_name=contact).first()
    if booking is None:
        check_in_date = None
        if service.category.booking_type == Category.BookingType.STAY:
            check_in_date = today - timedelta(days=7) if status == Booking.Status.COMPLETED else today + timedelta(days=7)
        booking = Booking(customer=customer, service=service, quantity=quantity,
            unit_price=service.price, total_price=service.price * quantity,
            contact_name=contact, contact_phone=customer.phone,
            check_in_date=check_in_date, status=status)
        booking.full_clean()
        booking.save()
    paid = booking.status in (Booking.Status.CONFIRMED, Booking.Status.COMPLETED)
    paid_date = None
    booking_created = now
    if paid:
        booking_created = now.replace(
            month=1 + paid_index % now.month, day=1,
            hour=0, minute=0, second=0, microsecond=0,
        )
        paid_date = min(booking_created + timedelta(hours=12), now)
        paid_index += 1
        payment_status = Payment.Status.SUCCESS
    elif booking.status == Booking.Status.CANCELLED:
        payment_status = Payment.Status.CANCELLED
    else:
        payment_status = Payment.Status.PENDING

    completed_at = min(paid_date + timedelta(days=1), now) if booking.status == Booking.Status.COMPLETED else None
    if service.category.booking_type == Category.BookingType.STAY:
        booking.check_in_date = timezone.localtime(completed_at).date() if completed_at else today + timedelta(days=7)
    else:
        service.departure_time = completed_at or now + timedelta(days=7+i)
        service.save(update_fields=['departure_time', 'updated_date'])
        booking.check_in_date = None

    # Backdate cả các bản ghi liên quan, không chỉ riêng ngày thanh toán.
    User.objects.filter(pk__in=[customer.pk, service.provider_id], date_joined__gt=booking_created).update(date_joined=booking_created)
    Category.objects.filter(pk=service.category_id, created_date__gt=booking_created).update(created_date=booking_created)
    Service.objects.filter(pk=service.pk, created_date__gt=booking_created).update(created_date=booking_created)
    booking.total_price = booking.unit_price * booking.quantity
    booking.full_clean()
    booking.save()
    booking_updated = completed_at or paid_date or now
    Booking.objects.filter(pk=booking.pk).update(created_date=booking_created, updated_date=booking_updated)

    payment, _ = Payment.objects.get_or_create(booking=booking, defaults={
        'amount': booking.total_price, 'payment_method': [Payment.Method.MOMO, Payment.Method.CASH, Payment.Method.ZALOPAY, Payment.Method.PAYPAL, Payment.Method.STRIPE][i % 5],
        'status': payment_status,
        'paid_date': paid_date,
    })
    payment.amount = booking.total_price
    payment.status = payment_status
    payment.paid_date = paid_date
    payment.full_clean()
    payment.save()
    Payment.objects.filter(pk=payment.pk).update(
        created_date=booking_created, updated_date=paid_date or now,
    )
    if booking.status == Booking.Status.COMPLETED:
        review, _ = Review.objects.get_or_create(customer=customer, service=service, defaults={
            'rating': 4 + i % 2, 'comment': 'Dịch vụ tốt, trải nghiệm hài lòng.'
        })
        review.full_clean()
        Review.objects.filter(pk=review.pk).update(created_date=completed_at, updated_date=completed_at)

for category in (tour, hotel, transport):
    category.full_clean()
# Tính lại từ các đơn hiện có để chạy lại không trừ/hoàn chỗ nhiều lần.
# STAY hoàn thành đã trả phòng; TRIP hoàn thành vẫn tiêu thụ chỗ của chuyến.
for _, service in services:
    service.refresh_from_db()
    held_bookings = service.booking_set.exclude(status=Booking.Status.CANCELLED)
    if service.category.booking_type == Category.BookingType.STAY:
        held_bookings = held_bookings.exclude(status=Booking.Status.COMPLETED)
    used_quantity = held_bookings.aggregate(total=Sum('quantity', default=0))['total']
    if used_quantity > service.total_quantity:
        raise ValueError(f'Dịch vụ {service.pk} có số chỗ đã đặt vượt tổng số chỗ.')
    service.available_quantity = service.total_quantity - used_quantity
    service.full_clean()
    service.save(update_fields=['available_quantity', 'updated_date'])

print('=> Đã chèn và kiểm tra dữ liệu mẫu TravelBooking thành công!')
EOF

echo "=== Hoàn tất chuẩn bị deploy ==="
