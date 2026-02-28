"""AI Services views — Powered by Google Gemini."""

from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .utils import get_chatbot_response, get_recommendations, analyze_sentiment, ai_smart_search
from menu.models import MenuItem, Category
from menu.serializers import MenuItemListSerializer


class ChatbotView(APIView):
    """AI Chatbot endpoint — powered by Google Gemini."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        message = request.data.get('message', '')
        if not message:
            return Response({'error': 'Message is required'}, status=400)

        user = request.user if request.user.is_authenticated else None
        response = get_chatbot_response(message, user=user)

        return Response(response)


class RecommendationsView(APIView):
    """AI Recommendations endpoint."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        user = request.user if request.user.is_authenticated else None

        # Determine time of day
        from datetime import datetime
        hour = datetime.now().hour
        if hour < 11:
            time_of_day = 'morning'
        elif hour < 15:
            time_of_day = 'afternoon'
        else:
            time_of_day = 'evening'

        recs = get_recommendations(
            user=user,
            time_of_day=time_of_day,
            max_results=int(request.query_params.get('limit', 6))
        )

        results = []
        for rec in recs:
            item_data = MenuItemListSerializer(rec['item']).data
            item_data['ai_score'] = round(rec['score'], 2)
            item_data['ai_reasons'] = rec['reasons']
            results.append(item_data)

        return Response({
            'recommendations': results,
            'time_of_day': time_of_day,
            'personalized': user is not None,
            'ai_powered': True,
        })


class SentimentAnalysisView(APIView):
    """Analyze sentiment of text using Gemini AI."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        text = request.data.get('text', '')
        if not text:
            return Response({'error': 'Text is required'}, status=400)

        score = analyze_sentiment(text)

        if score > 0.3:
            label = 'positive'
            emoji = '😊'
        elif score < -0.3:
            label = 'negative'
            emoji = '😟'
        else:
            label = 'neutral'
            emoji = '😐'

        return Response({
            'text': text,
            'score': score,
            'label': label,
            'emoji': emoji,
            'ai_powered': True,
        })


class SmartSearchView(APIView):
    """AI-powered natural language menu search using Gemini."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        query = request.query_params.get('q', '').lower()
        if not query:
            return Response({'error': 'Query is required'}, status=400)

        # Try AI-powered search first
        ai_filters = ai_smart_search(query)
        
        from django.db.models import Q
        queryset = MenuItem.objects.filter(is_available=True)
        filters_applied = {}

        if ai_filters:
            # Apply AI-extracted filters
            if ai_filters.get('is_vegetarian'):
                queryset = queryset.filter(is_vegetarian=True)
                filters_applied['is_vegetarian'] = True
            if ai_filters.get('is_vegan'):
                queryset = queryset.filter(is_vegan=True)
                filters_applied['is_vegan'] = True
            if ai_filters.get('is_gluten_free'):
                queryset = queryset.filter(is_gluten_free=True)
                filters_applied['is_gluten_free'] = True
            if ai_filters.get('spice_level'):
                queryset = queryset.filter(spice_level=ai_filters['spice_level'])
                filters_applied['spice_level'] = ai_filters['spice_level']
            if ai_filters.get('max_price'):
                queryset = queryset.filter(price__lte=ai_filters['max_price'])
                filters_applied['max_price'] = ai_filters['max_price']
            if ai_filters.get('min_price'):
                queryset = queryset.filter(price__gte=ai_filters['min_price'])
                filters_applied['min_price'] = ai_filters['min_price']
            if ai_filters.get('max_calories'):
                queryset = queryset.filter(calories__lte=ai_filters['max_calories'])
                filters_applied['max_calories'] = ai_filters['max_calories']
            if ai_filters.get('min_protein'):
                queryset = queryset.filter(protein__gte=ai_filters['min_protein'])
                filters_applied['min_protein'] = ai_filters['min_protein']
            if ai_filters.get('category'):
                queryset = queryset.filter(category__name__icontains=ai_filters['category'])
                filters_applied['category'] = ai_filters['category']
            
            # Keywords from AI
            keywords = ai_filters.get('keywords', [])
            if keywords:
                text_q = Q()
                for word in keywords:
                    text_q |= Q(name__icontains=word) | Q(description__icontains=word) | Q(tags__icontains=word)
                keyword_results = MenuItem.objects.filter(is_available=True).filter(text_q)
                queryset = (queryset | keyword_results).distinct()
                filters_applied['keywords'] = keywords
        else:
            # Fallback: basic keyword search
            clean_words = [w for w in query.split() if len(w) > 2]
            text_q = Q()
            for word in clean_words:
                text_q |= Q(name__icontains=word) | Q(description__icontains=word) | Q(tags__icontains=word)
            
            # Dietary filters
            if any(w in query for w in ['vegetarian', 'veggie', 'veg']):
                queryset = queryset.filter(is_vegetarian=True)
                filters_applied['is_vegetarian'] = True
            if any(w in query for w in ['vegan', 'plant-based']):
                queryset = queryset.filter(is_vegan=True)
                filters_applied['is_vegan'] = True
            if any(w in query for w in ['gluten-free', 'gluten free']):
                queryset = queryset.filter(is_gluten_free=True)
                filters_applied['is_gluten_free'] = True
            if any(w in query for w in ['spicy', 'hot']):
                queryset = queryset.filter(spice_level__in=['hot', 'extra_hot'])
                filters_applied['spice_level'] = 'hot'
            if any(w in query for w in ['cheap', 'budget', 'affordable']):
                queryset = queryset.filter(price__lte=15.00)
                filters_applied['max_price'] = 15
            if any(w in query for w in ['healthy', 'low calorie', 'light']):
                queryset = queryset.filter(calories__lte=500)
                filters_applied['max_calories'] = 500

            if text_q:
                text_results = MenuItem.objects.filter(is_available=True).filter(text_q)
                queryset = (queryset | text_results).distinct()

        serializer = MenuItemListSerializer(queryset[:20], many=True)

        return Response({
            'query': query,
            'filters_applied': {k: str(v) for k, v in filters_applied.items()},
            'results_count': queryset.count(),
            'results': serializer.data,
            'ai_powered': ai_filters is not None,
        })
