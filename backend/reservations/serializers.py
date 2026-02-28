"""Reservations serializers."""

from rest_framework import serializers
from .models import Table, Reservation


class TableSerializer(serializers.ModelSerializer):
    class Meta:
        model = Table
        fields = '__all__'


class ReservationSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    table_details = TableSerializer(source='table', read_only=True)
    
    class Meta:
        model = Reservation
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at', 'ai_table_suggestion']


class CreateReservationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reservation
        fields = ['guest_name', 'guest_email', 'guest_phone', 'party_size',
                  'date', 'time', 'special_requests', 'occasion', 'seating_preference']
