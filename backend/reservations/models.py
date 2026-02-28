"""Reservations models."""

from django.db import models
from django.conf import settings


class Table(models.Model):
    table_number = models.IntegerField(unique=True)
    capacity = models.IntegerField(default=4)
    location = models.CharField(max_length=50, choices=[
        ('indoor', 'Indoor'),
        ('outdoor', 'Outdoor'),
        ('private', 'Private Room'),
        ('bar', 'Bar Area'),
        ('rooftop', 'Rooftop'),
    ], default='indoor')
    is_active = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['table_number']
    
    def __str__(self):
        return f"Table {self.table_number} ({self.capacity} seats - {self.location})"


class Reservation(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('seated', 'Seated'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('no_show', 'No Show'),
    ]
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name='reservations', null=True, blank=True)
    table = models.ForeignKey(Table, on_delete=models.SET_NULL, null=True, blank=True,
                              related_name='reservations')
    
    guest_name = models.CharField(max_length=100)
    guest_email = models.EmailField()
    guest_phone = models.CharField(max_length=20)
    party_size = models.IntegerField(default=2)
    
    date = models.DateField()
    time = models.TimeField()
    duration = models.IntegerField(default=90, help_text="Duration in minutes")
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    special_requests = models.TextField(blank=True)
    occasion = models.CharField(max_length=50, blank=True, choices=[
        ('', 'None'),
        ('birthday', 'Birthday'),
        ('anniversary', 'Anniversary'),
        ('business', 'Business Dinner'),
        ('date', 'Date Night'),
        ('family', 'Family Gathering'),
        ('other', 'Other'),
    ])
    
    # Seating preference
    seating_preference = models.CharField(max_length=20, blank=True, choices=[
        ('', 'No Preference'),
        ('indoor', 'Indoor'),
        ('outdoor', 'Outdoor'),
        ('rooftop', 'Rooftop'),
        ('private', 'Private Room'),
        ('bar', 'Bar Area'),
    ], default='')
    
    # AI Enhancement
    ai_table_suggestion = models.IntegerField(blank=True, null=True,
                                               help_text="AI-suggested table number")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['date', 'time']
    
    def __str__(self):
        return f"{self.guest_name} - {self.date} at {self.time} ({self.party_size} guests)"
