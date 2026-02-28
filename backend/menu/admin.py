from django.contrib import admin
from .models import Category, MenuItem, Review

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'icon', 'display_order', 'is_active']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'price', 'avg_rating', 'is_available', 'is_featured']
    list_filter = ['category', 'is_available', 'is_featured', 'is_vegetarian', 'spice_level']
    search_fields = ['name', 'description']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['menu_item', 'user', 'rating', 'sentiment_score', 'created_at']
