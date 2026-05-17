from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    ArtistViewSet, 
    AlbumViewSet, 
    SongViewSet, 
    UserViewSet,
    register_view,
    login_view,
    logout_view,
    get_csrf_token
)

router = DefaultRouter()
router.register(r'artists', ArtistViewSet)
router.register(r'albums', AlbumViewSet)
router.register(r'songs', SongViewSet)
router.register(r'users', UserViewSet)



urlpatterns = [
    
    path('', include(router.urls)),

    path('register/', register_view, name='api-register'),
    path('login/', login_view, name='api-login'),
    path('logout/', logout_view, name='api-logout'),
    path('csrf/', get_csrf_token, name='api-csrf'),
]