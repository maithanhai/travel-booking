from rest_framework import serializers

from travelbookingapp.models import User


class UserSerializer(serializers.ModelSerializer):
    avatar = serializers.ImageField(required=False)

    class Meta:
        model = User
        fields = ('id', 'username', 'password', 'first_name', 'last_name','email','phone',
                  'avatar', 'role', 'company_name', 'address', 'description','is_approved')
        extra_kwargs = {
            'password': {'write_only': True},
        }
        read_only_fields = ('id','is_approved')

    def create(self, validated_data):
        role = validated_data['role']
        u = User()
        if role == User.Role.PROVIDER:
            if validated_data['company_name'] is None:
                raise serializers.ValidationError('Tên nhà cung cấp không để trống')
            if validated_data['address'] is None:
                raise serializers.ValidationError('Địa chỉ nhà cung cấp không để trống')
            u=User(
                username=validated_data['username'],
                first_name=validated_data['first_name'],
                last_name=validated_data['last_name'],
                phone=validated_data['phone'],
                role=validated_data['role'],
                email=validated_data['email'],
                avatar=validated_data.get('avatar'),
                company_name=validated_data['company_name'],
                address=validated_data['address'],
                description=validated_data.get('description'),)
        elif role == User.Role.CUSTOMER:
            u=User(
                username=validated_data['username'],
                first_name=validated_data['first_name'],
                last_name=validated_data['last_name'],
                email=validated_data['email'],
                phone=validated_data['phone'],
                role=validated_data['role'],
                avatar=validated_data.get('avatar'))
        else:
            raise serializers.ValidationError('Dữ liệu không hợp lệ')
        u.set_password(validated_data['password'])
        u.save()
        return u


