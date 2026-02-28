"""AI Services URL configuration."""

from django.urls import path
from . import views

urlpatterns = [
    path('chat/', views.ChatbotView.as_view(), name='chatbot'),
    path('recommendations/', views.RecommendationsView.as_view(), name='recommendations'),
    path('sentiment/', views.SentimentAnalysisView.as_view(), name='sentiment_analysis'),
    path('search/', views.SmartSearchView.as_view(), name='smart_search'),
]
