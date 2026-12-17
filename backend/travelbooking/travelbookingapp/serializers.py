from oauth2_provider.views import TokenView
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed

from travelbookingapp.models import User, Category, Service, Booking


class RegisterSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(choices=[
        User.Role.PROVIDER,
        User.Role.CUSTOMER,
    ])
    avatar = serializers.ImageField(required=False)
    class Meta:
        model = User
        fields = (
            "id", "username", "password","first_name", "last_name", "phone","avatar", "role",
            "company_name", "address",
            "is_approved",
        )
        read_only_fields = ("id", "is_approved")
        extra_kwargs = {
            "password": {
                "write_only": True,
            },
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
    avatar = serializers.ImageField(required=False)

    class Meta:
        model = User
        fields = ('id', 'username', 'password', 'first_name', 'last_name','email','phone',
                  'avatar', 'role', 'company_name', 'address', 'description','is_approved')
        extra_kwargs = {
            'password': {'write_only': True},
        }
        read_only_fields = ('id','is_approved','role')
    def update(self, instance:User, validated_data):
        password = validated_data.pop('password',None)
        if password is not None:
            instance.set_password(password)
        return super().update(instance,validated_data)

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name','description')

class ServiceSerializer(serializers.ModelSerializer):
    avg_rating = serializers.FloatField(read_only=True,allow_null=True)
    class Meta:
        model = Service
        read_only_fields = ('id','provider','avg_rating', "available_quantity")
        fields = (
            "id", "name", "description", "image", "price","location", "departure_time",
            "total_quantity","available_quantity", "provider", "category", "active",'avg_rating'
        )
        extra_kwargs = {
            "price": {"min_value": 0},
        }

class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ("service", "quantity", "contact_name", "contact_phone", "check_in_date")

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