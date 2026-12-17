from gc import get_objects
from zoneinfo import ZoneInfo

from django.db.models import Avg, F, ProtectedError
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import viewsets, generics, permissions, parsers, status, filters
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from django.db import transaction

from travelbookingapp import serializers, paginators, perms
from travelbookingapp.models import User, Category, Service, Booking
from travelbookingapp.serializers import UserSerializer


# Create your views here.

class UserViewSet(viewsets.ViewSet, generics.CreateAPIView):
    queryset = User.objects.filter(is_active=True)
    serializer_class = serializers.RegisterSerializer
    parser_classes = {parsers.JSONParser, parsers.MultiPartParser}

    @action(methods=['get','patch'], detail=False, url_path='current-user',permission_classes=[permissions.IsAuthenticated])
    def get_current_user(self, request):
        u = request.user
        if request.method == 'PATCH':
            serializer = UserSerializer(u,data=request.data,partial=True)
            serializer.is_valid(raise_exception=True)
            u = serializer.save()
        return Response(serializers.UserSerializer(u).data,status=status.HTTP_200_OK)

class CategoryViewSet(viewsets.ViewSet, generics.ListAPIView):
    queryset = Category.objects.filter(active=True)
    serializer_class = serializers.CategorySerializer

class ServiceViewSet(viewsets.ViewSet,generics.ListAPIView,generics.RetrieveAPIView):
    queryset = Service.objects.filter(active=True)
    serializer_class = serializers.ServiceSerializer
    parser_classes = {parsers.MultiPartParser}
    pagination_class = paginators.ServicePaginator
    filter_backends = (filters.OrderingFilter,)
    ordering_fields = ('price','avg_rating')
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)

    def get_queryset(self):
        queryset = Service.objects.filter(active=True)
        #search params
        q = self.request.query_params.get('q', None)
        cate_id = self.request.query_params.get('category_id', None)
        location = self.request.query_params.get('location', None)
        departure = self.request.query_params.get('departure', None)
        min_price = self.request.query_params.get('min_price', None)
        max_price = self.request.query_params.get('max_price', None)
        if q is not None:
            queryset = queryset.filter(name__icontains=q)
        if cate_id is not None:
            queryset = queryset.filter(category__id=cate_id)
        if location is not None:
            queryset = queryset.filter(location__icontains=location)
        if departure is not None:
            queryset = queryset.filter(departure_time__gte=departure)
        if min_price is not None and max_price is not None:
            queryset = queryset.filter(price__gte=min_price, price__lte=max_price)
        elif min_price is not None and max_price is None:
            queryset = queryset.filter(price__gte=min_price)
        elif min_price is None and max_price is not None:
            queryset = queryset.filter(price__lte=max_price)
        return queryset.annotate(avg_rating=Avg('review__rating'))

class ProviderServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.all()
    serializer_class = serializers.ServiceSerializer
    parser_classes = {parsers.MultiPartParser,parsers.JSONParser}
    pagination_class = paginators.ServicePaginator
    filter_backends = (filters.OrderingFilter,)
    ordering_fields = ('price','avg_rating')

    def get_permissions(self):
        return [perms.IsServiceOwner()]

    def get_queryset(self):
        queryset = Service.objects.filter(provider=self.request.user)
        #search params
        q = self.request.query_params.get('q', None)
        cate_id = self.request.query_params.get('category_id', None)
        location = self.request.query_params.get('location', None)
        departure = self.request.query_params.get('departure', None)
        if q is not None:
            queryset = queryset.filter(name__icontains=q)
        if cate_id is not None:
            queryset = queryset.filter(category__id=cate_id)
        if location is not None:
            queryset = queryset.filter(location__icontains=location)
        if departure is not None:
            queryset = queryset.filter(departure_time__gte=departure)
        return queryset.annotate(avg_rating=Avg('review__rating'))

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise ValidationError({"detail": "Dịch vụ có đơn đặt, chỉ có thể ngừng bán."})

    def perform_update(self, serializer):
        with transaction.atomic():
            service = get_object_or_404(
                Service.objects.select_for_update(),
                pk=serializer.instance.pk,
                provider=self.request.user,
            )

            data = serializer.validated_data
            if data.get("active") is True and not service.active:
                raise ValidationError({
                    "detail": "Dịch vụ đã ngừng bán không thể bật lại."
                })

            service.avg_rating = serializer.instance.avg_rating
            serializer.instance = service

            if "total_quantity" in data:
                used_quantity = service.total_quantity - service.available_quantity
                new_total = data["total_quantity"]

                if new_total < used_quantity:
                    raise ValidationError({
                        "total_quantity": "Tổng số chỗ không được thấp hơn số đã đặt."
                    })
                serializer.save(available_quantity=new_total - used_quantity)
            else:
                serializer.save()

    def perform_create(self, serializer):
        serializer.save(provider=self.request.user,
                        available_quantity=serializer.validated_data["total_quantity"])

BOOKING_TIMEZONE = ZoneInfo("Asia/Ho_Chi_Minh")

class BookingViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    serializer_class = serializers.BookingSerializer
    pagination_class = paginators.BookingPaginator
    permission_classes = [perms.IsBookingOwner]

    def get_queryset(self):
        queryset = Booking.objects.filter(customer=self.request.user).select_related(
            'service', "customer").order_by('-created_date', "-id")

        if self.action == 'list':
            booking_status = self.request.query_params.get('status', None)
            if booking_status is not None:
                if booking_status not in Booking.Status.values:
                    raise ValidationError({"status":"Trạng thái booking không hợp lệ!"})
                queryset = queryset.filter(status=booking_status)

        return queryset

    def get_serializer_class(self):
        if self.action == "create":
            return serializers.BookingCreateSerializer
        return super().get_serializer_class()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        quantity = data['quantity']
        check_in_date = data.get('check_in_date')

        with transaction.atomic():
            service = get_object_or_404(
                Service.objects.select_for_update(),
                pk = data["service"].pk,
            )

            if not service.active:
                raise ValidationError({"service": "Dịch vụ đã ngừng bán!"})

            if service.category.name == "Khách sạn":
                today = timezone.localdate(timezone = BOOKING_TIMEZONE)
                if check_in_date is None or check_in_date < today:
                    raise ValidationError({"check_in_date": "Chọn ngày nhận phòng từ hôm nay trở đi!"})
            else:
                if check_in_date is not None:
                    raise ValidationError({"check_in_date": "Chỉ nhập ngày nhận phòng khi đặt khách sạn!"})
                if (service.departure_time is not None and service.departure_time <= timezone.now()):
                    raise ValidationError({"service": "Dịch vụ đã khởi hành."})

            if quantity > service.available_quantity:
                raise ValidationError({"quantity": "Dịch vụ không còn đủ chỗ."})

            unit_price = service.price
            if unit_price < 0:
                raise ValidationError({"service": "Giá dịch vụ không hợp lệ."})

            total_price = unit_price * quantity
            if total_price > 99_999_999_999:
                raise ValidationError({
                    "quantity": "Tổng tiền vượt giới hạn cho phép của một đơn."
                })

            booking = Booking.objects.create(
                customer=request.user,
                service=service,
                quantity=quantity,
                unit_price=unit_price,
                total_price=total_price,
                contact_name=data["contact_name"],
                contact_phone=data["contact_phone"],
                check_in_date=check_in_date,
            )

            service.available_quantity-=quantity
            service.save(update_fields=["available_quantity", "updated_date"])

        result = serializers.BookingSerializer(booking)
        return Response(result.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        bookings = Booking.objects.filter(customer=request.user)
        booking_ref = get_object_or_404(bookings.only("service_id"), pk=pk)

        with transaction.atomic():

            service = Service.objects.select_for_update().get(pk=booking_ref.service_id)

            booking = get_object_or_404(bookings.select_for_update(), pk=pk)

            if booking.status != Booking.Status.PENDING:
                raise ValidationError({
                    "status": "Chỉ có thể hủy đơn đang chờ thanh toán."
                })

            if booking.check_in_date is not None:
                today = timezone.localdate(timezone=BOOKING_TIMEZONE)
                if booking.check_in_date <= today:
                    raise ValidationError({
                        "check_in_date": "Phải hủy trước ngày nhận phòng."
                    })
            elif (service.departure_time is not None and service.departure_time <= timezone.now()):
                raise ValidationError({"service":"Dịch vụ đã khởi hành."})

            booking.status = Booking.Status.CANCELLED
            booking.save(update_fields=["status", "updated_date"])

            service.available_quantity += booking.quantity
            service.save(update_fields=["available_quantity", "updated_date"])

        return Response(self.get_serializer(booking).data,status.HTTP_200_OK)

class ProviderBookingViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    serializer_class = serializers.BookingSerializer
    pagination_class = paginators.BookingPaginator
    permission_classes = [perms.IsApprovedProvider]

    def get_queryset(self):
        queryset = Booking.objects.filter(service__provider=self.request.user).select_related(
            "customer", "service").order_by("-created_date", "-id")

        if self.action == "list":
            service_id = self.request.query_params.get("service_id")
            if service_id is not None:
                try:
                    service_id = int(service_id)
                except ValueError:
                    raise ValidationError({"service_id": "Mã dịch vụ phải là số nguyên."})
                if service_id < 1:
                    raise ValidationError({"service_id": "Mã dịch vụ phải lớn hơn 0."})
                queryset = queryset.filter(service_id=service_id)

            booking_status = self.request.query_params.get("status")
            if booking_status is not None:
                if booking_status not in Booking.Status.values:
                    raise ValidationError({"status": "Trạng thái không hợp lệ."})
                queryset = queryset.filter(status=booking_status)

        return queryset

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        booking_ref = get_object_or_404(Booking.objects.filter(
            service__provider=request.user).only("service_id"), pk=pk)

        with transaction.atomic():
            service = get_object_or_404(Service.objects.select_for_update(),
                                        pk=booking_ref.service_id,
                                        provider = request.user)
            booking = get_object_or_404(Booking.objects.select_for_update(), pk=pk, service_id = service.pk)

            if booking.status != Booking.Status.CONFIRMED:
                raise ValidationError({
                    "status": "Chỉ có thể hoàn thành đơn đã xác nhận."
                })

            if booking.check_in_date is not None:
                today = timezone.localdate(timezone=BOOKING_TIMEZONE)
                if booking.check_in_date > today:
                    raise ValidationError({"check_in_date": "Chưa đến ngày nhận phòng."})
            elif (service.departure_time is not None and service.departure_time > timezone.now()):
                raise ValidationError({"service": "Dịch vụ chưa khởi hành."})

            booking.status = Booking.Status.COMPLETED
            booking.save(update_fields=["status", "updated_date"])
        return Response(self.get_serializer(booking).data,status.HTTP_200_OK)