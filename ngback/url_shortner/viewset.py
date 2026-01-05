from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.request import Request
from typing import Any

from .models import URL
from .serializer import URLSerializer, URLCreateSerializer
from .services import shorten_url, get_url_by_code


class UrlViewSet(viewsets.ModelViewSet):
    queryset = URL.objects.all()
    serializer_class = URLSerializer
    http_method_names = ['get', 'post', 'head', 'options']

    def get_serializer_class(self):
        if self.action == 'create':
            return URLCreateSerializer
        return URLSerializer

    def create(self, request: Request, *args: Any, **kwargs: Any) -> Response:
        serializer = URLCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        url, created = shorten_url(serializer.validated_data['long_url'])

        response_status = status.HTTP_201_CREATED if created else status.HTTP_200_OK

        return Response(
            URLSerializer(url).data,
            status=response_status
        )

    @action(detail=False, methods=['get'], url_path='code/(?P<short_code>[a-zA-Z0-9]+)')
    def get_by_code(self, request: Request, short_code: str = None) -> Response:
        url_obj = get_url_by_code(short_code)

        if not url_obj:
            return Response(
                {'error': 'URL courte introuvable'},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response(URLSerializer(url_obj).data)