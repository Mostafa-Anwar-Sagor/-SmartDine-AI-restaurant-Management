"""Orders views."""

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import Order, OrderItem
from .serializers import OrderSerializer, CreateOrderSerializer
from menu.models import MenuItem


class CreateOrderView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        
        order = Order.objects.create(
            user=request.user if request.user.is_authenticated else None,
            order_type=data['order_type'],
            payment_method=data['payment_method'],
            delivery_address=data.get('delivery_address', ''),
            table_number=data.get('table_number'),
            special_instructions=data.get('special_instructions', ''),
            guest_name=data.get('guest_name', ''),
            guest_email=data.get('guest_email', ''),
            guest_phone=data.get('guest_phone', ''),
        )
        
        total_prep_time = 0
        for item_data in data['items']:
            menu_item = get_object_or_404(MenuItem, pk=item_data['menu_item_id'])
            OrderItem.objects.create(
                order=order,
                menu_item=menu_item,
                quantity=item_data.get('quantity', 1),
                unit_price=menu_item.effective_price,
                special_instructions=item_data.get('special_instructions', ''),
                customizations=item_data.get('customizations', {}),
            )
            menu_item.total_orders += item_data.get('quantity', 1)
            menu_item.save()
            total_prep_time = max(total_prep_time, menu_item.preparation_time)
        
        order.estimated_time = total_prep_time + 10
        order.calculate_totals()
        
        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED
        )


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role in ['admin', 'manager', 'staff']:
            queryset = Order.objects.all()
        else:
            queryset = Order.objects.filter(user=user)
        
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        return queryset


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'order_id'


class OrderStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def patch(self, request, order_id):
        order = get_object_or_404(Order, order_id=order_id)
        new_status = request.data.get('status')
        if new_status:
            order.status = new_status
            order.save()
        return Response(OrderSerializer(order).data)


class OrderTrackView(APIView):
    """Track order by order_id (no auth required)."""
    permission_classes = [permissions.AllowAny]
    
    def get(self, request, order_id):
        order = get_object_or_404(Order, order_id=order_id)
        return Response({
            'order_id': str(order.order_id),
            'status': order.status,
            'status_display': order.get_status_display(),
            'order_type': order.order_type,
            'estimated_time': order.estimated_time,
            'total_amount': str(order.total_amount),
            'created_at': order.created_at,
            'items_count': order.items.count(),
        })
