#!/bin/bash
export PYTHONIOENCODING=utf8

echo "=== Cài đặt thư viện từ requirements.txt ==="
pip install -r requirements.txt

echo "=== Thực thi migrate cơ sở dữ liệu ==="
python manage.py makemigrations
python manage.py migrate

echo "=== Tạo superuser (Admin) ==="
export DJANGO_SUPERUSER_USERNAME=admin
export DJANGO_SUPERUSER_EMAIL=admin@example.com
export DJANGO_SUPERUSER_PASSWORD=123456

python manage.py createsuperuser --no-input || echo "SuperUser đã tồn tại!"

echo "=== Chèn dữ liệu mẫu TravelBooking ==="
python manage.py shell << 'EOF'
import sys
sys.stdout.reconfigure(encoding='utf-8')

from datetime import timedelta
from django.utils import timezone
from django.contrib.auth.hashers import make_password
from travelbookingapp.models import Category, Service, Booking, Payment, Review
from django.contrib.auth import get_user_model

User = get_user_model()

# 1. Users
admin, _ = User.objects.get_or_create(username='admin', defaults={
    'email': 'admin@example.com', 'password': make_password('123456'),
    'role': User.Role.ADMIN, 'is_staff': True, 'is_superuser': True,
    'phone': '0900000001'
})
admin.role = User.Role.ADMIN
admin.is_staff = True
admin.is_superuser = True
admin.save(update_fields=['role', 'is_staff', 'is_superuser'])

providers = []
for username, company, address, approved in [
    ('provider1', 'Du lịch Việt', 'TP. Hồ Chí Minh', True),
    ('provider2', 'Khách sạn Ánh Dương', 'Đà Nẵng', True),
    ('provider3', 'Vận tải Phương Nam', 'TP. Hồ Chí Minh', True),
    ('provider_pending', 'Du lịch Biển Xanh', 'Nha Trang', False),
]:
    user, _ = User.objects.get_or_create(username=username, defaults={
        'email': username + '@example.com',
        'password': make_password('123456'),
        'role': User.Role.PROVIDER,
        'company_name': company,
        'address': address,
        'description': 'Nhà cung cấp dịch vụ du lịch',
        'is_approved': approved,
        'phone': '0901234567'
    })
    providers.append(user)

customers = []
for username, first, last in [('customer', 'An', 'Nguyễn Văn'), ('customer2', 'Hải', 'Trần Minh'), ('customer3', 'Linh', 'Lê Ngọc')]:
    user, _ = User.objects.get_or_create(username=username, defaults={
        'email': username + '@example.com',
        'password': make_password('123456'),
        'role': User.Role.CUSTOMER,
        'first_name': first,
        'last_name': last,
        'phone': '0912345678'
    })
    customers.append(user)

# 2. Categories
tour, _ = Category.objects.get_or_create(name='Tour du lịch', defaults={'description': 'Các tour tham quan và nghỉ dưỡng'})
hotel, _ = Category.objects.get_or_create(name='Khách sạn', defaults={'description': 'Dịch vụ lưu trú và thuê phòng'})
transport, _ = Category.objects.get_or_create(name='Vé di chuyển', defaults={'description': 'Vé máy bay, tàu hỏa và xe khách'})

# CloudinaryField lưu resource identifier, không lưu URL đầy đủ.
images = {
    tour.pk: 'https://res.cloudinary.com/esydshgf/image/upload/v1797213335/tour.jpg',
    hotel.pk: 'https://res.cloudinary.com/esydshgf/image/upload/v1797213336/hotel.jpg',
    transport.pk: 'https://res.cloudinary.com/esydshgf/image/upload/v1797213335/transport.jpg',
}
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
services = []
for i, (category, provider, name, location, price) in enumerate(data):
    service, _ = Service.objects.get_or_create(name=name, category=category, provider=provider, defaults={
        'description': f'<p>{name}. Dịch vụ du lịch tại {location}.</p>',
        'image': images[category.pk], 'price': price, 'location': location,
        'departure_time': None if category == hotel else timezone.now() + timedelta(days=7+i),
        'total_quantity': 40, 'available_quantity': 40,
    })
    services.append(service)

# 4. Bookings, Payments, Reviews
# Mỗi đơn mẫu có contact_name riêng để chạy lại không trừ tồn kho lần nữa.
statuses = [Booking.Status.PENDING, Booking.Status.CONFIRMED, Booking.Status.COMPLETED, Booking.Status.CANCELLED]
for i, service in enumerate(services):
    customer = customers[i % len(customers)]
    status = statuses[i % len(statuses)]
    quantity = 2
    contact = f'{customer.last_name} {customer.first_name} (Mẫu {i+1})'
    booking = Booking.objects.filter(customer=customer, service=service, contact_name=contact).first()
    if booking is None:
        locked = Service.objects.get(pk=service.pk)
        if status != Booking.Status.CANCELLED and locked.available_quantity < quantity:
            continue
        booking = Booking.objects.create(customer=customer, service=locked, quantity=quantity,
            unit_price=locked.price, total_price=locked.price * quantity,
            contact_name=contact, contact_phone=customer.phone,
            check_in_date=(timezone.localdate() + timedelta(days=7) if service.category_id == hotel.pk else None),
            status=status)
        if status != Booking.Status.CANCELLED:
            locked.available_quantity -= quantity
            locked.save(update_fields=['available_quantity', 'updated_date'])
    paid = booking.status in (Booking.Status.CONFIRMED, Booking.Status.COMPLETED)
    Payment.objects.get_or_create(booking=booking, defaults={
        'amount': booking.total_price, 'payment_method': [Payment.Method.MOMO, Payment.Method.CASH, Payment.Method.ZALOPAY, Payment.Method.PAYPAL, Payment.Method.STRIPE][i % 5],
        'status': Payment.Status.SUCCESS if paid else Payment.Status.PENDING,
    })
    if booking.status == Booking.Status.COMPLETED:
        Review.objects.get_or_create(customer=customer, service=service, defaults={
            'rating': 4 + i % 2, 'comment': 'Dịch vụ tốt, trải nghiệm hài lòng.'
        })

print('=> Đã chèn dữ liệu mẫu TravelBooking thành công!')
EOF

echo "=== Chạy server Django ==="
python manage.py runserver
