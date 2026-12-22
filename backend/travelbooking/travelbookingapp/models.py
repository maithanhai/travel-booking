from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from ckeditor.fields import RichTextField
from cloudinary.models import CloudinaryField

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'Quản trị viên'
        PROVIDER = 'PROVIDER', 'Nhà cung cấp'
        CUSTOMER = 'CUSTOMER', 'Khách hàng'
    avatar = CloudinaryField(null=True)
    phone = models.CharField(max_length=15)
    role = models.CharField(max_length=20, choices=Role)

    # Thông tin dành cho nhà cung cấp
    company_name = models.CharField(max_length=255, null=True, blank=True)
    address = models.CharField(max_length=255, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    is_approved = models.BooleanField(default=False)

class BaseModel(models.Model):
    created_date = models.DateTimeField(auto_now_add=True, null=True)
    updated_date = models.DateTimeField(auto_now=True, null=True)
    active = models.BooleanField(default=True)

    class Meta:
        abstract = True

class Category(BaseModel):
    class BookingType(models.TextChoices):
        STAY = 'STAY', 'Lưu trú'
        TRIP = 'TRIP', 'Theo chuyến'
    name = models.CharField(max_length=100, unique=True)
    booking_type = models.CharField(max_length=20, choices=BookingType)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name

class Service(BaseModel):
    name = models.CharField(max_length=255)
    description = RichTextField()
    image = CloudinaryField()
    price = models.DecimalField(max_digits=10, decimal_places=0)
    location = models.CharField(max_length=255)
    departure_time = models.DateTimeField(null=True, blank=True)
    total_quantity = models.PositiveIntegerField()
    available_quantity = models.PositiveIntegerField()

    provider = models.ForeignKey(User, on_delete=models.PROTECT)
    category = models.ForeignKey(Category, on_delete=models.PROTECT)

    def __str__(self):
        return self.name

class Booking(BaseModel):
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Chờ thanh toán'
        CONFIRMED = 'CONFIRMED', 'Đặt thành công'
        COMPLETED = 'COMPLETED', 'Hoàn thành' # nhà cung cấp thao tác thủ công
        CANCELLED = 'CANCELLED', 'Đã hủy'
    customer = models.ForeignKey(User, on_delete=models.PROTECT)
    service = models.ForeignKey(Service, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    unit_price = models.DecimalField(max_digits=10, decimal_places=0)
    total_price = models.DecimalField(max_digits=11, decimal_places=0)
    contact_name = models.CharField(max_length=100)
    contact_phone = models.CharField(max_length=15)
    check_in_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status, default=Status.PENDING)

    def __str__(self):
        return f'Mã đơn đặt #{self.pk}'

class Payment(BaseModel):
    class Method(models.TextChoices):
        CASH = 'CASH', 'Cash'
        PAYPAL = 'PAYPAL', 'PayPal'
        STRIPE = 'STRIPE', 'Stripe'
        MOMO = 'MOMO', 'MoMo'
        ZALOPAY = 'ZALOPAY', 'ZaloPay'
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Chưa thanh toán'
        SUCCESS = 'SUCCESS', 'Đã thanh toán'
        CANCELLED = 'CANCELLED', 'Đã hủy'
    booking = models.OneToOneField(Booking, on_delete=models.PROTECT)
    amount = models.DecimalField(max_digits=11, decimal_places=0)
    payment_method = models.CharField(max_length=20, choices=Method)
    status = models.CharField(max_length=20, choices=Status, default=Status.PENDING)
    paid_date = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f'Mã đơn thanh toán #{self.pk}'

class PaymentAttempt(BaseModel):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Chờ kết quả"
        SUCCESS = "SUCCESS", "Thành công"
        FAILED = "FAILED", "Thất bại"

    payment = models.ForeignKey(Payment,on_delete=models.PROTECT,related_name="attempts")
    order_id = models.CharField(max_length=64, unique=True)
    request_id = models.CharField(max_length=50, unique=True)
    gateway_transaction_id = models.CharField(
        max_length=64, null=True, blank=True, unique=True
    )
    pay_url = models.URLField(max_length=2048, blank=True)
    status = models.CharField(
        max_length=20, choices=Status, default=Status.PENDING
    )

class Review(BaseModel):
    customer = models.ForeignKey(User, on_delete=models.PROTECT)
    service = models.ForeignKey(Service, on_delete=models.PROTECT)
    rating = models.DecimalField(max_digits=1, decimal_places=0)
    comment = models.TextField()

    class Meta:
        unique_together = ('customer', 'service')
    def __str__(self):
        return f"Review {self.rating} sao của {self.customer.username} cho dịch vụ {self.service.name}"