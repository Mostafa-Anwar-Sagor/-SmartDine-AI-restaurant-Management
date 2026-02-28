"""Menu URL configuration."""

from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.CategoryListView.as_view(), name='category_list'),
    path('items/', views.MenuItemListView.as_view(), name='menu_item_list'),
    path('items/featured/', views.FeaturedItemsView.as_view(), name='featured_items'),
    path('items/<slug:slug>/', views.MenuItemDetailView.as_view(), name='menu_item_detail'),
    path('items/<int:item_id>/review/', views.ReviewCreateView.as_view(), name='create_review'),
    # Admin
    path('admin/items/', views.MenuItemAdminView.as_view(), name='admin_menu_items'),
    path('admin/items/<int:pk>/', views.MenuItemAdminDetailView.as_view(), name='admin_menu_item_detail'),
]
