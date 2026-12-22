from gc import get_objects
from datetime import date, datetime
from uuid import uuid4

from django.db import transaction
from django.db.models import Avg, F, ProtectedError
from django.db.models.aggregates import Sum, Count
from rest_framework import viewsets, generics, permissions, parsers, status, filters
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.response import Response

from django.conf import settings
from travelbookingapp import serializers, paginators, perms
from travelbookingapp.models import User, Category, Service, Booking, Payment, PaymentAttempt
from travelbookingapp.serializers import UserSerializer
from travelbookingapp.momo_client import create_checkout, verify_ipn_signature, MoMoGatewayError
from requests.exceptions import RequestException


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
    parser_classes = {parsers.MultiPartParser}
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
        service = serializer.instance

        if "total_quantity" in serializer.validated_data:
            used_quantity = service.total_quantity - service.available_quantity
            new_total = serializer.validated_data["total_quantity"]
            serializer.save(available_quantity=new_total - used_quantity)
        else:
            serializer.save()

    def perform_create(self, serializer):
        serializer.save(provider=self.request.user,available_quantity=serializer.validated_data["total_quantity"])

class BookingViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    serializer_class = serializers.BookingSerializer
    pagination_class = paginators.BookingPaginator
    permission_classes = [perms.IsBookingOwner]

    def get_queryset(self):
        queryset = Booking.objects.filter(customer=self.request.user).select_related(
            'service', "customer").order_by('-created_date', "-id")# co the bo created_date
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
        quantity = data["quantity"]

        with transaction.atomic():
            service = Service.objects.select_for_update().get(pk = data["service"].pk)

            if not service.active:
                raise ValidationError({"service": "Dịch vụ đã ngừng bán."})
            if quantity > service.available_quantity:
                raise ValidationError({"quantity": "Dịch vụ không còn đủ chỗ."})

            booking = Booking.objects.create(
                customer=request.user,
                service=service,
                quantity=quantity,
                unit_price=service.price,
                total_price=service.price * quantity,
                contact_name=data["contact_name"],
                contact_phone=data["contact_phone"],
                check_in_date=data.get("check_in_date"),
            )
            service.available_quantity-=quantity
            service.save(update_fields=["available_quantity", "updated_date"])
        return Response(serializers.BookingSerializer(booking).data,status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    @transaction.atomic()
    def cancel(self, request, pk=None):
        try:
            booking = Booking.objects.select_for_update().get(pk=pk, customer_id=request.user.pk)
        except Booking.DoesNotExist:
            raise NotFound("Không tìm thấy đơn đặt.") from None

        if booking.status != Booking.Status.PENDING:
            raise ValidationError({
                "status": "Chỉ có thể hủy đơn đang chờ thanh toán."
            })

        payment = Payment.objects.select_for_update().filter(booking_id=booking.pk).first()

        if payment is not None and payment.status == Payment.Status.SUCCESS:
            raise ValidationError({"status": "Không thể hủy đơn đã thanh toán."})

        if payment is not None and payment.payment_method == Payment.Method.MOMO:
            has_pending_attempt = payment.attempts.select_for_update().filter(status=PaymentAttempt.Status.PENDING).exists()

            if has_pending_attempt:
                raise ValidationError({"payment": "Giao dịch MoMo đang chờ kết quả, chưa thể hủy đơn."})

        service = Service.objects.select_for_update().get(pk=booking.service_id)
        if booking.check_in_date is not None:
            today = date.today()
            if booking.check_in_date <= today:
                raise ValidationError({
                    "check_in_date": "Phải hủy trước ngày nhận phòng."
                })
        elif service.departure_time is not None and service.departure_time <= datetime.now().astimezone():
            raise ValidationError({"service":"Dịch vụ đã khởi hành."})

        if payment is not None and payment.status == Payment.Status.PENDING:
            payment.status = Payment.Status.CANCELLED
            payment.save(update_fields=["status", "updated_date"])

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
            "customer", "service").order_by("-created_date", "-id") # co the bo created_date
        if self.action == "list":
            service_id = self.request.query_params.get("service_id")
            if service_id is None:
                raise ValidationError({"service_id": "Mã dịch vụ không hợp lệ"})
            try:
                service_id = int(service_id)
            except ValueError:
                raise ValidationError({"service_id": "Mã dịch vụ không hợp lệ"})

            queryset = queryset.filter(service_id=service_id)
            booking_status = self.request.query_params.get("status")
            if booking_status is not None:
                if booking_status not in Booking.Status.values:
                    raise ValidationError({"status": "Trạng thái Booking không hợp lệ."})
                queryset = queryset.filter(status=booking_status)
        return queryset

    @action(detail=True, methods=['post'])
    @transaction.atomic()
    def complete(self, request, pk=None):
        booking = self.get_object()
        service = booking.service
        if booking.status != Booking.Status.CONFIRMED:
            raise ValidationError({"status": "Chỉ có thể hoàn thành đơn đã xác nhận."})

        if booking.check_in_date is not None:
            today = date.today()
            if booking.check_in_date > today:
                raise ValidationError({"check_in_date": "Chưa đến ngày nhận phòng."})
        elif service.departure_time is not None and service.departure_time > datetime.now():
            raise ValidationError({"service": "Dịch vụ chưa khởi hành."})

        booking.status = Booking.Status.COMPLETED
        booking.save(update_fields=["status", "updated_date"])
        # Nếu STAY thi tái số phòng += quantity
        if service.category.booking_type == Category.BookingType.STAY:
            service.available_quantity+=booking.quantity
            service.save(update_fields=["available_quantity", "updated_date"])
        return Response(self.get_serializer(booking).data,status.HTTP_200_OK)

@transaction.atomic
def prepare_momo_attempt(*, booking_id, customer_id):
    try:
        booking = Booking.objects.select_for_update().get(pk=booking_id,customer_id=customer_id)
    except Booking.DoesNotExist:
        raise NotFound("Không tìm thấy đơn đặt.") from None

    if booking.status != Booking.Status.PENDING:
        raise ValidationError({"booking": "Đơn không còn chờ thanh toán."})

    if booking.total_price <= 0:
        raise ValidationError({"booking": "Đơn này không cần thanh toán."})

    payment = (Payment.objects.select_for_update().filter(booking_id=booking.pk).first())

    if payment is None:
        payment = Payment.objects.create(
            booking=booking,
            amount=booking.total_price,
            payment_method=Payment.Method.MOMO,
        )
    elif (payment.payment_method != Payment.Method.MOMO
        or payment.status != Payment.Status.PENDING
    ):
        raise ValidationError({"booking": "Đơn đã có giao dịch không thể dùng lại."})

    attempt = payment.attempts.select_for_update().filter(status=PaymentAttempt.Status.PENDING).first()

    if attempt is not None:
        return attempt

    return PaymentAttempt.objects.create(
        payment=payment,
        order_id=uuid4().hex,
        request_id=uuid4().hex,
    )

def start_momo_checkout(*, booking_id, customer_id, redirect_url, ipn_url):
    attempt = prepare_momo_attempt(
        booking_id=booking_id,
        customer_id=customer_id,
    )

    if attempt.pay_url:
        return attempt

    pay_url = create_checkout(
        order_id=attempt.order_id,
        request_id=attempt.request_id,
        amount=int(attempt.payment.amount),
        redirect_url=redirect_url,
        ipn_url=ipn_url,
    )

    attempt.pay_url = pay_url
    attempt.save(update_fields=["pay_url", "updated_date"])
    return attempt

def apply_momo_ipn(payload):
    if not verify_ipn_signature(payload):
        raise ValidationError({"signature": "Chữ ký MoMo không hợp lệ."})

    if payload["partnerCode"] != settings.MOMO_PARTNER_CODE:
        raise ValidationError({"partnerCode": "Mã đối tác không khớp."})

    result_code = payload["resultCode"]
    if type(result_code) is not int:
        raise ValidationError({"resultCode": "Mã kết quả MoMo không hợp lệ."})

    trans_id = payload["transId"]
    if result_code == 0 and (type(trans_id) is not int or trans_id <= 0):
        raise ValidationError({"transId": "Mã giao dịch MoMo không hợp lệ."})

    ref = PaymentAttempt.objects.filter(order_id=payload["orderId"]).values(
        "pk", "payment_id", "payment__booking_id"
    ).first()
    if ref is None:
        raise NotFound("Không tìm thấy lần thanh toán.")

    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(pk=ref["payment__booking_id"])
        payment = Payment.objects.select_for_update().get(pk=ref["payment_id"])
        attempt = PaymentAttempt.objects.select_for_update().get(pk=ref["pk"])

        if payment.payment_method != Payment.Method.MOMO:
            raise ValidationError({"payment": "Đây không phải giao dịch MoMo."})

        if attempt.request_id != payload["requestId"]:
            raise ValidationError({"requestId": "Mã yêu cầu không khớp."})

        if payload["amount"] != payment.amount:
            raise ValidationError({"amount": "Số tiền không khớp."})

        if result_code != 0:
            if (result_code == 1006
                    and attempt.status == PaymentAttempt.Status.PENDING
                    and payment.status == Payment.Status.PENDING
                    and booking.status == Booking.Status.PENDING
            ):
                attempt.status = PaymentAttempt.Status.FAILED
                attempt.save(update_fields=["status", "updated_date"])

            return attempt

        if (attempt.status == PaymentAttempt.Status.SUCCESS
            and attempt.gateway_transaction_id == str(trans_id)
            and payment.status == Payment.Status.SUCCESS
            and booking.status in (Booking.Status.CONFIRMED, Booking.Status.COMPLETED)
        ):
            return attempt

        if (attempt.status != PaymentAttempt.Status.PENDING
            or payment.status != Payment.Status.PENDING
            or booking.status != Booking.Status.PENDING
        ):
            raise ValidationError({"status": "Đơn hoặc giao dịch không còn chờ thanh toán."})

        attempt.status = PaymentAttempt.Status.SUCCESS
        attempt.gateway_transaction_id = str(trans_id)
        attempt.save(update_fields=["status", "gateway_transaction_id", "updated_date"])

        payment.status = Payment.Status.SUCCESS
        payment.paid_date = datetime.now()
        payment.save(update_fields=["status", "paid_date", "updated_date"])

        booking.status = Booking.Status.CONFIRMED
        booking.save(update_fields=["status", "updated_date"])

    return attempt

class PaymentViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    serializer_class = serializers.PaymentSerializer
    pagination_class = paginators.PaymentPaginator
    permission_classes = [perms.IsCustomer]

    def get_queryset(self):
        queryset = Payment.objects.filter(booking__customer=self.request.user).select_related(
            "booking__service", "booking__customer").order_by("-created_date", "-id")

        if self.action == "list":
            payment_status = self.request.query_params.get("status")
            if payment_status is not None:
                if payment_status not in Payment.Status.values:
                    raise ValidationError({"status": "Trạng thái thanh toán không hợp lệ."})
                queryset = queryset.filter(status=payment_status)

            payment_method = self.request.query_params.get("payment_method")
            if payment_method is not None:
                if payment_method not in Payment.Method.values:
                    raise ValidationError({"payment_method": "Phương thức thanh toán không hợp lệ."})
                queryset = queryset.filter(payment_method=payment_method)
        return queryset

    def create(self, request):
        serializer = serializers.PaymentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if data["payment_method"] == Payment.Method.MOMO:
            if not all((settings.MOMO_PARTNER_CODE,
                        settings.MOMO_ACCESS_KEY,
                        settings.MOMO_SECRET_KEY,
                        settings.MOMO_REDIRECT_URL,
                        settings.MOMO_IPN_URL)):
                return Response({"detail": "MoMo Sandbox chưa được cấu hình đầy đủ."},
                                status=status.HTTP_503_SERVICE_UNAVAILABLE)

            try:
                attempt = start_momo_checkout(booking_id=data["booking"],
                                            customer_id=request.user.pk,
                                            redirect_url=settings.MOMO_REDIRECT_URL,
                                            ipn_url=settings.MOMO_IPN_URL)
            except (RequestException, MoMoGatewayError):
                return Response({"detail": "Chưa lấy được link MoMo. Hãy thử lại trên cùng đơn đặt."},
                                status=status.HTTP_502_BAD_GATEWAY)

            result = self.get_serializer(attempt.payment).data
            return Response({**result, "pay_url": attempt.pay_url}, status=status.HTTP_200_OK)

        with transaction.atomic():
            try:
                booking = Booking.objects.select_for_update().get(pk=data["booking"], customer_id=request.user.pk)
            except Booking.DoesNotExist:
                raise NotFound("Không tìm thấy đơn đặt!") from None

            if booking.status != Booking.Status.PENDING:
                raise ValidationError({"booking": "Chỉ thanh toán đơn đang chờ thanh toán."})

            if booking.total_price <= 0:
                raise ValidationError({"booking": "Đơn này không cần thanh toán tiền mặt."})

            payment = Payment.objects.select_for_update().filter(booking=booking).first()

            if payment is None:
                payment = Payment.objects.create(
                    booking=booking,
                    amount=booking.total_price,
                    payment_method=data["payment_method"],
                    status=Payment.Status.PENDING,
                )
                response_status = status.HTTP_201_CREATED
            elif (payment.payment_method == data["payment_method"] and
                payment.status == Payment.Status.PENDING):
                response_status = status.HTTP_200_OK
            else:
                raise ValidationError({"booking": "Đơn này đã có giao dịch!"})
        return Response(serializers.PaymentSerializer(payment).data,response_status)

    @action(detail=False, methods=["post"], url_path="momo/ipn", authentication_classes=[],
        permission_classes=[permissions.AllowAny], parser_classes=[parsers.JSONParser])
    def momo_ipn(self, request):
        if not isinstance(request.data, dict):
            raise ValidationError({"detail": "IPN phải là một JSON object."})

        apply_momo_ipn(request.data)
        return Response(status=status.HTTP_204_NO_CONTENT)

class ProviderPaymentViewSet(viewsets.ViewSet, generics.ListAPIView, generics.RetrieveAPIView):
    serializer_class = serializers.PaymentSerializer
    pagination_class = paginators.PaymentPaginator
    permission_classes = [perms.IsApprovedProvider]

    def get_queryset(self):
        queryset = Payment.objects.filter(booking__service__provider=self.request.user).select_related(
            "booking__service", "booking__customer").order_by("-created_date", "-id")

        if self.action == "list":
            service_id = self.request.query_params.get("service_id")
            if service_id is not None:
                try:
                    service_id = int(service_id)
                except ValueError:
                    raise ValidationError({"service_id": "Mã dịch vụ không hợp lệ."})
                queryset = queryset.filter(booking__service_id=service_id)

            payment_status = self.request.query_params.get("status")
            if payment_status is not None:
                if payment_status not in Payment.Status.values:
                    raise ValidationError({"status": "Trạng thái thanh toán không hợp lệ."})
                queryset = queryset.filter(status=payment_status)

            payment_method = self.request.query_params.get("payment_method")
            if payment_method is not None:
                if payment_method not in Payment.Method.values:
                    raise ValidationError({"payment_method": "Phương thức thanh toán không hợp lệ."})
                queryset = queryset.filter(payment_method=payment_method)

        return queryset
    @action(detail=True, methods=["post"])
    def confirm(self, request, pk=None):
        payment_ref = self.get_object()

        with transaction.atomic():
            booking = Booking.objects.select_for_update().get(pk=payment_ref.booking_id)
            try:
                payment = Payment.objects.select_for_update().get(pk=payment_ref.pk, booking_id=booking.pk)
            except Payment.DoesNotExist:
                raise NotFound("Không tìm thấy giao dịch.") from None

            if payment.payment_method != Payment.Method.CASH:
                raise ValidationError({"payment_method": "Chỉ xác nhận giao dịch tiền mặt."})

            if payment.status == Payment.Status.SUCCESS:
                if booking.status not in (
                        Booking.Status.CONFIRMED, Booking.Status.COMPLETED
                ):
                    raise ValidationError({"booking": "Trạng thái đơn và giao dịch không khớp."})
            else:
                if payment.status != Payment.Status.PENDING or booking.status != Booking.Status.PENDING:
                    raise ValidationError({"status": "Giao dịch hoặc đơn không còn chờ thanh toán."})

                if payment.amount <= 0 or payment.amount != booking.total_price:
                    raise ValidationError({"amount": "Số tiền thanh toán không hợp lệ."})

                payment.status = Payment.Status.SUCCESS
                payment.paid_date = datetime.now()
                payment.save(update_fields=["status", "paid_date", "updated_date"])

                booking.status = Booking.Status.CONFIRMED
                booking.save(update_fields=["status", "updated_date"])

            return Response(self.get_serializer(payment).data, status=status.HTTP_200_OK)

class ProviderStatsViewSet(viewsets.ViewSet):
    permission_classes = [perms.IsApprovedProvider]
    @action(url_path="stats",detail=False,methods=['get'])
    def stats(self, request):
        now=datetime.now()
        total_customers=Booking.objects.filter(
            service__provider=request.user,
            created_date__year=now.year)\
        .aggregate(total_customer=Count("customer__id", distinct=True))['total_customer']
        total_revenue=Payment.objects.filter(
            booking__service__provider=request.user,
            status=Payment.Status.SUCCESS,
            paid_date__year=now.year)\
        .aggregate(total_revenue=Sum("amount",default=0))['total_revenue']
        top5_services=Payment.objects.filter(
            booking__service__provider=request.user,
            status=Payment.Status.SUCCESS,
            paid_date__year=now.year
        )\
        .values("booking__service_id", "booking__service__name")\
        .annotate(
            customers=Count("booking__customer__id",distinct=True),
            revenue=Sum("amount")
        ) \
            .values(
            "customers",
            "revenue",
            id=F("booking__service_id"),
            name=F("booking__service__name"),
        )\
        .order_by("-revenue","id")[:5]
        return Response({
                "total_customers": total_customers,
                "total_revenue": total_revenue,
                "top5_services": list(top5_services)
        },status.HTTP_200_OK)

    @action(url_path="stats/revenue",detail=False,methods=['get'])
    def stats_revenue(self, request):
        now=datetime.now()
        period=self.request.query_params.get("period","month")
        payments = Payment.objects.filter(
            booking__service__provider=request.user,
            status=Payment.Status.SUCCESS,
            paid_date__year=now.year
        )
        if period == "month":
            revenue=payments.values(month=F("paid_date__month"))\
                .annotate(revenue=Sum("amount"))\
                .order_by("month")
        elif period == "quarter":
            revenue=payments.values(quarter=F("paid_date__quarter"))\
                .annotate(revenue=Sum("amount"))\
                .order_by("quarter")
        else: raise ValidationError({"period": "Loại thời gian không hợp lệ"})
        return Response(revenue,status.HTTP_200_OK)