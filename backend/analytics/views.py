"""Analytics views for admin dashboard."""

from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Sum, Count, Avg, Q
from django.db.models.functions import TruncDate, TruncMonth
from django.utils import timezone
from datetime import timedelta
from orders.models import Order, OrderItem
from reservations.models import Reservation
from menu.models import MenuItem, Review
from django.contrib.auth import get_user_model

User = get_user_model()


class DashboardStatsView(APIView):
    """Main dashboard statistics."""
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        today = timezone.now().date()
        month_start = today.replace(day=1)
        week_start = today - timedelta(days=today.weekday())
        
        # Revenue stats
        today_orders = Order.objects.filter(created_at__date=today)
        month_orders = Order.objects.filter(created_at__date__gte=month_start)
        
        today_revenue = today_orders.aggregate(total=Sum('total_amount'))['total'] or 0
        month_revenue = month_orders.aggregate(total=Sum('total_amount'))['total'] or 0
        
        total_orders = Order.objects.count()
        total_revenue = Order.objects.aggregate(total=Sum('total_amount'))['total'] or 0
        
        # Customer stats
        total_customers = User.objects.filter(role='customer').count()
        new_customers_month = User.objects.filter(
            role='customer',
            date_joined__date__gte=month_start
        ).count()
        
        # Popular items
        popular_items = MenuItem.objects.filter(
            is_available=True
        ).order_by('-total_orders')[:5].values(
            'id', 'name', 'total_orders', 'avg_rating', 'price'
        )
        
        # Today's reservations
        today_reservations = Reservation.objects.filter(date=today).count()
        pending_reservations = Reservation.objects.filter(
            status='pending'
        ).count()
        
        # Order status breakdown
        order_statuses = Order.objects.values('status').annotate(
            count=Count('id')
        )
        
        # Average order value
        avg_order_value = Order.objects.aggregate(avg=Avg('total_amount'))['avg'] or 0
        
        # Recent reviews
        recent_reviews = Review.objects.select_related(
            'user', 'menu_item'
        ).order_by('-created_at')[:5].values(
            'user__username', 'menu_item__name', 'rating',
            'comment', 'sentiment_score', 'created_at'
        )
        
        return Response({
            'revenue': {
                'today': float(today_revenue),
                'this_month': float(month_revenue),
                'total': float(total_revenue),
                'avg_order_value': round(float(avg_order_value), 2),
            },
            'orders': {
                'total': total_orders,
                'today': today_orders.count(),
                'this_month': month_orders.count(),
                'statuses': list(order_statuses),
            },
            'customers': {
                'total': total_customers,
                'new_this_month': new_customers_month,
            },
            'reservations': {
                'today': today_reservations,
                'pending': pending_reservations,
            },
            'popular_items': list(popular_items),
            'recent_reviews': list(recent_reviews),
        })


class RevenueChartView(APIView):
    """Revenue data for charts."""
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now().date() - timedelta(days=days)
        
        daily_revenue = Order.objects.filter(
            created_at__date__gte=start_date
        ).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(
            revenue=Sum('total_amount'),
            orders=Count('id'),
        ).order_by('date')
        
        return Response({
            'period': f'Last {days} days',
            'data': list(daily_revenue),
        })
