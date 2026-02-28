"""Reservations views."""

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from datetime import datetime, timedelta
from .models import Table, Reservation
from .serializers import ReservationSerializer, CreateReservationSerializer, TableSerializer


class CreateReservationView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = CreateReservationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        
        # Find available table
        party_size = data['party_size']
        date = data['date']
        time = data['time']
        seating_pref = data.get('seating_preference', '')
        
        # AI Table Suggestion - find best matching table
        available_tables = Table.objects.filter(
            is_active=True,
            capacity__gte=party_size
        ).exclude(
            reservations__date=date,
            reservations__time=time,
            reservations__status__in=['pending', 'confirmed', 'seated']
        ).order_by('capacity')
        
        # Filter by seating preference if specified
        if seating_pref:
            preferred_tables = available_tables.filter(location=seating_pref)
            if preferred_tables.exists():
                suggested_table = preferred_tables.first()
            else:
                # Fallback: no tables in that area, use any available
                suggested_table = available_tables.first()
        else:
            suggested_table = available_tables.first()
        
        location_label = dict(Table._meta.get_field('location').choices).get(
            suggested_table.location, suggested_table.location
        ) if suggested_table else ''
        
        reservation = serializer.save(
            user=request.user if request.user.is_authenticated else None,
            table=suggested_table,
            ai_table_suggestion=suggested_table.table_number if suggested_table else None,
            status='confirmed' if suggested_table else 'pending',
        )
        
        ai_msg = None
        if suggested_table:
            ai_msg = f'Table {suggested_table.table_number} ({location_label}) recommended for your party of {party_size}'
            if seating_pref and suggested_table.location != seating_pref:
                pref_label = dict(Table._meta.get_field('location').choices).get(seating_pref, seating_pref)
                ai_msg += f' — {pref_label} was fully booked, so we found the next best option!'
        
        return Response({
            'reservation': ReservationSerializer(reservation).data,
            'message': 'Reservation confirmed!' if suggested_table else 'Reservation pending - we will contact you shortly.',
            'ai_suggestion': ai_msg,
        }, status=status.HTTP_201_CREATED)


class ReservationListView(generics.ListAPIView):
    serializer_class = ReservationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role in ['admin', 'manager', 'staff']:
            queryset = Reservation.objects.all()
        else:
            queryset = Reservation.objects.filter(user=user)
        
        date_filter = self.request.query_params.get('date')
        if date_filter:
            queryset = queryset.filter(date=date_filter)
        
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        return queryset


class ReservationDetailView(generics.RetrieveUpdateAPIView):
    queryset = Reservation.objects.all()
    serializer_class = ReservationSerializer
    permission_classes = [permissions.AllowAny]


class AvailabilityCheckView(APIView):
    """Check available time slots for a given date and party size."""
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        date = request.query_params.get('date')
        party_size = int(request.query_params.get('party_size', 2))
        
        if not date:
            return Response({'error': 'Date is required'}, status=400)
        
        time_slots = []
        for hour in range(11, 22):  # 11 AM to 9 PM
            for minute in [0, 30]:
                time_str = f"{hour:02d}:{minute:02d}"
                available_tables = Table.objects.filter(
                    is_active=True,
                    capacity__gte=party_size
                ).exclude(
                    reservations__date=date,
                    reservations__time=time_str,
                    reservations__status__in=['pending', 'confirmed', 'seated']
                ).count()
                
                time_slots.append({
                    'time': time_str,
                    'available': available_tables > 0,
                    'tables_available': available_tables,
                })
        
        return Response({
            'date': date,
            'party_size': party_size,
            'time_slots': time_slots,
        })
