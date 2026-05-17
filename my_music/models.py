from django.db import models
from django.contrib.auth.models import AbstractUser

class Artist(models.Model):
    firstname = models.CharField(max_length=100)
    lastname = models.CharField(max_length=100)
    followers = models.IntegerField(default=0)
    bio = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='artists/', blank=True, null=True)

    def __str__(self):
        return f"{self.firstname} {self.lastname}"

class Album(models.Model):
    title = models.CharField(max_length=100)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='albums')
    publication_date = models.DateField()
    cover_image = models.ImageField(upload_to='covers/', blank=True, null=True)
    
    def __str__(self):
        return self.title

class Song(models.Model):
    title = models.CharField(max_length=100)
    audio_file = models.FileField(upload_to='songs/')
    album = models.ForeignKey(Album, on_delete=models.SET_NULL, null=True, blank=True, related_name='songs')
    artists = models.ManyToManyField(Artist, related_name='songs')
    duration = models.FloatField(help_text="Διάρκεια σε δευτερόλεπτα")
    lyrics = models.TextField(blank=True, null=True)
    producer = models.CharField(max_length=125, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

class User(AbstractUser):
    email = models.EmailField(unique=True, null=False, blank=False)
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    following = models.ManyToManyField(Artist, blank=True, related_name='user_followers')
    favorites = models.ManyToManyField(Song, blank=True, related_name='favorited_by')

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    def __str__(self):
        return self.email