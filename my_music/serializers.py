from rest_framework import serializers
from .models import Artist, Album, Song
from django.contrib.auth import get_user_model

User = get_user_model()

class ArtistSerializer(serializers.ModelSerializer):
    class Meta:
        model = Artist
        fields = '__all__'  

class AlbumSerializer(serializers.ModelSerializer):
    artist = ArtistSerializer(read_only=True)
    artist_id = serializers.PrimaryKeyRelatedField(
        queryset=Artist.objects.all(), source='artist', write_only=True
    )

    class Meta:
        model = Album
        fields = ['id', 'title', 'publication_date', 'cover_image', 'artist', 'artist_id']

class SongSerializer(serializers.ModelSerializer):
    artists = ArtistSerializer(many=True, read_only=True)
    album = AlbumSerializer(read_only=True)
    artist_ids = serializers.PrimaryKeyRelatedField(
        queryset=Artist.objects.all(), write_only=True, many=True, source='artists'
    )
    album_id = serializers.PrimaryKeyRelatedField(
        queryset=Album.objects.all(), write_only=True, source='album', required=False, allow_null=True
    )

    class Meta:
        model = Song
        fields = ['id', 'title', 'audio_file', 'duration', 'lyrics', 'producer', 'created_at', 'album', 'album_id', 'artists', 'artist_ids']

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'phone_number', 'favorites']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        favorites_data = validated_data.pop('favorites', [])
        user = User.objects.create_user(**validated_data)
        if favorites_data:
            user.favorites.set(favorites_data)
        return user