from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .viewset import UrlViewSet
from . import views

app_name = 'url_shortner'

router = DefaultRouter()
router.register(r'urls', UrlViewSet, basename='url')

urlpatterns = [
    path('api/', include(router.urls)),
    path('r/<str:short_code>/', views.redirect_url, name='redirect'),
]
