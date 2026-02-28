"""Menu serializers."""

from rest_framework import serializers
from .models import Category, MenuItem, Review


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Review
        fields = ['id', 'username', 'rating', 'comment', 'sentiment_score', 'created_at']
        read_only_fields = ['id', 'username', 'sentiment_score', 'created_at']


class MenuItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    effective_price = serializers.ReadOnlyField()
    discount_percentage = serializers.ReadOnlyField()
    reviews = ReviewSerializer(many=True, read_only=True)
    
    class Meta:
        model = MenuItem
        fields = '__all__'


class MenuItemListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    category_name = serializers.CharField(source='category.name', read_only=True)
    effective_price = serializers.ReadOnlyField()
    discount_percentage = serializers.ReadOnlyField()
    
    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'slug', 'description', 'price', 'discount_price',
                  'effective_price', 'discount_percentage', 'image', 'category',
                  'category_name', 'calories', 'is_vegetarian', 'is_vegan',
                  'is_gluten_free', 'spice_level', 'avg_rating', 'total_reviews',
                  'total_orders', 'is_featured', 'is_available', 'is_new',
                  'is_bestseller', 'preparation_time', 'tags']


class CategorySerializer(serializers.ModelSerializer):
    items_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image', 'icon',
                  'display_order', 'is_active', 'items_count']
    
    def get_items_count(self, obj):
        return obj.items.filter(is_available=True).count()
