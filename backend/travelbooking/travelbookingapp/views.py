from django.db.models import Avg, F, ProtectedError
from rest_framework import viewsets, generics, permissions, parsers, status, filters
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from travelbookingapp import serializers, paginators, perms
from travelbookingapp.models import User, Category, Service
from travelbookingapp.serializers import UserSerializer


# Create your views here.

class UserViewSet(viewsets.ViewSet, generics.CreateAPIView):
    queryset = User.objects.filter(is_active=True)
    serializer_class = serializers.RegisterSerializer
    parser_classes = {parsers.MultiPartParser}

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
        if serializer.validated_data.get("active") is True and serializer.instance.active==False:
            raise ValidationError({'detail':'Dịch vụ đã ngừng bán không thể bật lại'})
        serializer.save()
    def perform_create(self, serializer):
        serializer.save(provider=self.request.user)



