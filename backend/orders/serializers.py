"""Orders serializers."""

from rest_framework import serializers
from .models import Order, OrderItem
from menu.serializers import MenuItemListSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_details = MenuItemListSerializer(source='menu_item', read_only=True)
    total_price = serializers.ReadOnlyField()
    
    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item', 'menu_item_details', 'quantity',
                  'unit_price', 'total_price', 'special_instructions', 'customizations']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    order_type_display = serializers.CharField(source='get_order_type_display', read_only=True)
    
    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ['order_id', 'subtotal', 'tax', 'total_amount', 'created_at', 'updated_at']


class CreateOrderSerializer(serializers.Serializer):
    order_type = serializers.ChoiceField(choices=Order.ORDER_TYPE_CHOICES)
    payment_method = serializers.ChoiceField(choices=Order.PAYMENT_CHOICES)
    delivery_address = serializers.CharField(required=False, allow_blank=True)
    table_number = serializers.IntegerField(required=False, allow_null=True)
    special_instructions = serializers.CharField(required=False, allow_blank=True)
    guest_name = serializers.CharField(required=False, allow_blank=True)
    guest_email = serializers.EmailField(required=False, allow_blank=True)
    guest_phone = serializers.CharField(required=False, allow_blank=True)
    items = serializers.ListField(child=serializers.DictField())
    
    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must contain at least one item.")
        return value
