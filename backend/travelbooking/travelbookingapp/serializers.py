from datetime import datetime, date

from django.contrib.auth.password_validation import validate_password
from oauth2_provider.views import TokenView
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed

from travelbookingapp.models import User, Category, Service, Booking, Payment, Review


class RegisterSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(choices=[
        User.Role.PROVIDER,
        User.Role.CUSTOMER,
    ])
    class Meta:
        model = User
        fields = (
            "id", "username", "password","first_name", "last_name", "phone","avatar", "role",
            "company_name", "address",
            "is_approved",
        )
        read_only_fields = ("id", "is_approved")
        extra_kwargs = {
            "password": {"write_only": True},
            'avatar': {'required': False},
        }
    def validate(self, attrs):
        provider_fields = ['company_name', 'address']
        if attrs['role'] == User.Role.PROVIDER:
            if not attrs.get('company_name') or not attrs.get('address'):
                raise serializers.ValidationError('Thông tin nhà cung cấp không được trống')
        else:
            for field in provider_fields:
                attrs.pop(field,None)
        return attrs
    def create(self, validated_data):
        return User.objects.create_user(**validated_data)
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'first_name', 'last_name','email','phone',
                  'avatar', 'role', 'company_name', 'address', 'description','is_approved')
        extra_kwargs = {
            'avatar':{'required':False},
        }
        read_only_fields = ('id','is_approved','role')
    def update(self, instance:User, validated_data):
        password = validated_data.pop('password',None)
        if password is not None:
            instance.set_password(password)
        return super().update(instance,validated_data)
    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.avatar:
            data['avatar'] = instance.avatar.url
        return data

class ChangePasswordSerializer(serializers.ModelSerializer):
    old_password = serializers.CharField(write_only=True, trim_whitespace=False)
    new_password = serializers.CharField(write_only=True, trim_whitespace=False)
    def validate(self, attrs):
        user = self.context["request"].user
        if not user.check_password(attrs["old_password"]):
            raise serializers.ValidationError({"old_password": "Mật khẩu hiện tại không chính xác."})
        return attrs
    def update(self, instance, validated_data):
        instance.set_password(validated_data["new_password"])
        instance.save(update_fields=["password"])
        return instance


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name','booking_type','description')

class ServiceSerializer(serializers.ModelSerializer):
    avg_rating = serializers.FloatField(read_only=True,allow_null=True)
    review_count = serializers.IntegerField(read_only=True)
    booking_type = serializers.CharField(source='category.booking_type',read_only=True)
    class Meta:
        model = Service
        read_only_fields = ('id','provider','avg_rating', "available_quantity")
        fields = (
            "id", "name", "description", "image", "price","location", "departure_time",
            "total_quantity","available_quantity", "provider","booking_type", "category",'avg_rating', "review_count"
        )
        extra_kwargs = {
            "price": {"min_value": 0},
        }
    def validate(self, attrs):
        service = self.instance
        category = attrs.get("category",service.category if service else None)
        booking_type = category.booking_type if category else None
        departure = attrs.get("departure_time",service.departure_time if service else None,)
        if booking_type == Category.BookingType.TRIP and departure is None:
            raise serializers.ValidationError({"departure_time": "Dịch vụ theo chuyến phải có thời gian khởi hành."})
        if booking_type == Category.BookingType.STAY and departure is not None:
            raise serializers.ValidationError({"departure_time": "Dịch vụ lưu trú không có thời gian khởi hành."})

        if service is None:
            return attrs
        if not service.active and attrs.get('active') is True:
            raise serializers.ValidationError({"active": "Dịch vụ đã ngừng bán không thể mở bán lại."})

        used_quantity = service.total_quantity - service.available_quantity
        new_total = attrs.get("total_quantity", service.total_quantity)
        if new_total < used_quantity:
            raise serializers.ValidationError({"total_quantity": "Tổng số chỗ không được thấp hơn số đã đặt."})
        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.image:
            data['image'] = instance.image.url
        return data

class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ("service", "quantity", "contact_name", "contact_phone", "check_in_date")

    def validate(self, attrs):
        service = attrs["service"]
        quantity = attrs["quantity"]
        check_in_date = attrs.get("check_in_date")
        if not service.active:
            raise serializers.ValidationError({"service": "Dịch vụ đã ngừng bán."})
        if service.category.booking_type == Category.BookingType.STAY:
            if check_in_date is None or check_in_date < date.today():
                raise serializers.ValidationError({"check_in_date": "Chọn ngày nhận phòng từ hôm nay trở đi."})
        else:
            if check_in_date is not None:
                raise serializers.ValidationError({"check_in_date": "Chỉ nhập ngày nhận phòng với dịch vụ lưu trú."})
            if service.departure_time is not None and service.departure_time <= datetime.now():
                raise serializers.ValidationError({"service": "Dịch vụ đã khởi hành."})

        if quantity > service.available_quantity:
            raise serializers.ValidationError({"quantity": "Dịch vụ không còn đủ chỗ."})

        if service.price < 0:
            raise serializers.ValidationError({"service": "Giá dịch vụ không hợp lệ."})
        return attrs

class BookingSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='service.name', read_only=True)
    departure_time = serializers.DateTimeField(source="service.departure_time" ,read_only=True, allow_null=True)
    customer_name = serializers.CharField(source='customer.get_full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    class Meta:
        model = Booking
        fields = (
            "id", "service", "service_name", "departure_time",
            "customer", "customer_name", "quantity", "unit_price", "total_price",
            "contact_name", "contact_phone", "check_in_date", "created_date",
            "status", "status_display",
        )
        read_only_fields = fields

class PaymentCreateSerializer(serializers.Serializer):
    booking = serializers.IntegerField(min_value=1)
    payment_method = serializers.ChoiceField(choices=[Payment.Method.CASH])

class PaymentSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='booking.service.name', read_only=True)
    customer_name = serializers.CharField(source='booking.customer.get_full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)

    class Meta:
        model = Payment
        fields = (
            "id", "booking", "service_name", "customer_name", "amount", "payment_method", "payment_method_display",
            "status", "status_display", "created_date", "paid_date"
        )
        read_only_fields = fields

class ReviewWriteSerializer(serializers.ModelSerializer):
    rating = serializers.IntegerField(min_value=1, max_value=5)
    comment = serializers.CharField(allow_blank=False, trim_whitespace=True)

    class Meta:
        model = Review
        fields = ("rating", "comment")

class ProviderReviewFilterSerializer(serializers.Serializer):
    service_id = serializers.IntegerField(min_value=1, required=False)

class ReviewSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='service.name', read_only=True)
    customer_name = serializers.CharField(source='customer.get_full_name', read_only=True)
    customer_avatar = serializers.SerializerMethodField()
    rating = serializers.IntegerField(read_only=True)

    def get_customer_avatar(self, obj):
        avatar = obj.customer.avatar
        return avatar.url if avatar else None

    class Meta:
        model = Review
        fields = (
            "id", "service", "service_name",
            "customer_name", "customer_avatar",
            "rating", "comment",
            "created_date", "updated_date"
        )
        read_only_fields = fields