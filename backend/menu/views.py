"""Menu views."""

from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q, Avg
from .models import Category, MenuItem, Review
from .serializers import (
    CategorySerializer, MenuItemSerializer,
    MenuItemListSerializer, ReviewSerializer
)


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class MenuItemListView(generics.ListAPIView):
    serializer_class = MenuItemListSerializer
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        queryset = MenuItem.objects.filter(is_available=True)
        
        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category__slug=category)
        
        # Filter by dietary
        if self.request.query_params.get('vegetarian'):
            queryset = queryset.filter(is_vegetarian=True)
        if self.request.query_params.get('vegan'):
            queryset = queryset.filter(is_vegan=True)
        if self.request.query_params.get('gluten_free'):
            queryset = queryset.filter(is_gluten_free=True)
        
        # Filter by spice level
        spice = self.request.query_params.get('spice_level')
        if spice:
            queryset = queryset.filter(spice_level=spice)
        
        # Search
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(tags__icontains=search)
            )
        
        # Sort
        sort = self.request.query_params.get('sort', '-popularity_score')
        if sort == 'price_low':
            queryset = queryset.order_by('price')
        elif sort == 'price_high':
            queryset = queryset.order_by('-price')
        elif sort == 'rating':
            queryset = queryset.order_by('-avg_rating')
        elif sort == 'newest':
            queryset = queryset.order_by('-created_at')
        elif sort == 'popular':
            queryset = queryset.order_by('-total_orders')
        
        # Featured filter
        if self.request.query_params.get('featured'):
            queryset = queryset.filter(is_featured=True)
        if self.request.query_params.get('bestseller'):
            queryset = queryset.filter(is_bestseller=True)
        
        return queryset


class MenuItemDetailView(generics.RetrieveAPIView):
    queryset = MenuItem.objects.filter(is_available=True)
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'


class FeaturedItemsView(generics.ListAPIView):
    queryset = MenuItem.objects.filter(is_available=True, is_featured=True)[:8]
    serializer_class = MenuItemListSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class ReviewCreateView(generics.CreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        menu_item = MenuItem.objects.get(pk=self.kwargs['item_id'])
        review = serializer.save(user=self.request.user, menu_item=menu_item)
        
        # Update menu item rating
        reviews = Review.objects.filter(menu_item=menu_item)
        menu_item.avg_rating = reviews.aggregate(Avg('rating'))['rating__avg'] or 0
        menu_item.total_reviews = reviews.count()
        menu_item.save()
        
        # AI Sentiment Analysis
        from ai_services.utils import analyze_sentiment
        if review.comment:
            review.sentiment_score = analyze_sentiment(review.comment)
            review.save()


class MenuItemAdminView(generics.ListCreateAPIView):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.IsAuthenticated]


class MenuItemAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.IsAuthenticated]
