from rest_framework import viewsets, generics, permissions, parsers, status
from rest_framework.decorators import action
from rest_framework.response import Response

from travelbookingapp import serializers
from travelbookingapp.models import User
from travelbookingapp.serializers import UserSerializer


# Create your views here.

class UserViewSet(viewsets.ViewSet, generics.CreateAPIView):
    queryset = User.objects.filter(is_active=True)
    serializer_class = serializers.UserSerializer
    parser_classes = {parsers.MultiPartParser}

    @action(methods=['get','patch'], detail=False, url_path='current-user',permission_classes=[permissions.IsAuthenticated])
    def get_current_user(self, request):
        u = request.user

        if request.method == 'PATCH':
            serializer = UserSerializer(u,data=request.data,partial=True)
            serializer.is_valid(raise_exception=True)
            u = serializer.save()
        return Response(serializers.UserSerializer(u).data,status=status.HTTP_200_OK)

