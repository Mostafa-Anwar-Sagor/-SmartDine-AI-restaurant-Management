"""Orders URL configuration."""

from django.urls import path
from . import views

urlpatterns = [
    path('create/', views.CreateOrderView.as_view(), name='create_order'),
    path('', views.OrderListView.as_view(), name='order_list'),
    path('<uuid:order_id>/', views.OrderDetailView.as_view(), name='order_detail'),
    path('<uuid:order_id>/status/', views.OrderStatusUpdateView.as_view(), name='order_status_update'),
    path('<uuid:order_id>/track/', views.OrderTrackView.as_view(), name='order_track'),
]
