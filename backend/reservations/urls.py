"""Reservations URL configuration."""

from django.urls import path
from . import views

urlpatterns = [
    path('create/', views.CreateReservationView.as_view(), name='create_reservation'),
    path('', views.ReservationListView.as_view(), name='reservation_list'),
    path('<int:pk>/', views.ReservationDetailView.as_view(), name='reservation_detail'),
    path('availability/', views.AvailabilityCheckView.as_view(), name='check_availability'),
]
