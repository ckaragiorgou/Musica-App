from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db import models
from .models import Artist, Album, Song
from .serializers import ArtistSerializer, AlbumSerializer, SongSerializer, UserSerializer
from django.contrib.auth import get_user_model, authenticate, login, logout
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_exempt  

User = get_user_model() 

class ArtistViewSet(viewsets.ModelViewSet):
    queryset = Artist.objects.all()
    serializer_class = ArtistSerializer
    permission_classes = [AllowAny]

class AlbumViewSet(viewsets.ModelViewSet):
    queryset = Album.objects.all()
    serializer_class = AlbumSerializer
    permission_classes = [AllowAny]

class SongViewSet(viewsets.ModelViewSet):
    queryset = Song.objects.all()
    serializer_class = SongSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Song.objects.all()
        search_param = self.request.query_params.get('search', None)
        if search_param:
            queryset = queryset.filter(
                models.Q(title__icontains=search_param) | 
                models.Q(artists__firstname__icontains=search_param) |
                models.Q(artists__lastname__icontains=search_param)
            ).distinct()
        return queryset

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    
    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsAuthenticated()]

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def toggle_favorite(self, request):
        song_id = request.data.get('song_id')
        if not song_id:
            return Response({"error": "Το πεδίο song_id είναι υποχρεωτικό"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            song = Song.objects.get(id=song_id)
            user = request.user
            if song in user.favorites.all():
                user.favorites.remove(song)
                return Response({"is_favorite": False}, status=status.HTTP_200_OK)
            else:
                user.favorites.add(song)
                return Response({"is_favorite": True}, status=status.HTTP_200_OK)
        except Song.DoesNotExist:
            return Response({"error": "Το τραγούδι δεν βρέθηκε"}, status=status.HTTP_404_NOT_FOUND)



@csrf_exempt  
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(request, username=username, password=password)
    
    if user is not None:
        login(request, user)  # Δημιουργεί τη συνεδρία και θέτει το cookie
        return Response({
            'message': 'Επιτυχής σύνδεση',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        }, status=status.HTTP_200_OK)
    else:
        return Response({'error': 'Λανθασμένο username ή password'}, status=status.HTTP_400_BAD_REQUEST)

@csrf_exempt  # 👈 Παρακάμπτει το CSRF και στο logout για σιγουριά
@api_view(['POST'])
@permission_classes([AllowAny])  # 👈 Το αλλάξαμε σε AllowAny για να μην κολλάει το frontend αν λήξει η συνεδρία
def logout_view(request):
    
    logout(request)
    return Response({'message': 'Επιτυχής αποσύνδεση'}, status=status.HTTP_200_OK)

@api_view(['GET'])
@ensure_csrf_cookie
@permission_classes([AllowAny])
def get_csrf_token(request):
    
    return JsonResponse({'message': 'CSRF cookie set'})

api_view(['POST'])
@permission_classes([AllowAny]) 
def register_view(request):
    data = request.data
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return Response({'error': 'Παρακαλώ συμπληρώστε email και κωδικό'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(email=email).exists():
        return Response({'error': 'Αυτό το email χρησιμοποιείται ήδη'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        
        user = User.objects.create_user(
            username=username if username else email,
            email=email,
            password=password
        )
        return Response({'success': 'Ο χρήστης δημιουργήθηκε επιτυχώς!'}, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)