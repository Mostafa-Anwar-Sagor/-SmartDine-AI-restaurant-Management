"""AI Services utility functions — Powered by Google Gemini AI.

Uses real AI for chatbot responses, sentiment analysis, and smart recommendations.
Falls back to rule-based logic if the API is unavailable.
"""

import re
import json
import time
import logging
from django.conf import settings

logger = logging.getLogger(__name__)

# ========================
# GEMINI AI CLIENT (New SDK)
# ========================

_gemini_client = None


def get_gemini_client():
    """Lazy-load and cache the Gemini client."""
    global _gemini_client
    if _gemini_client is None:
        try:
            from google import genai
            _gemini_client = genai.Client(api_key=settings.GEMINI_API_KEY)
            logger.info("✅ Gemini AI client loaded successfully")
        except Exception as e:
            logger.error(f"❌ Failed to load Gemini AI: {e}")
            _gemini_client = None
    return _gemini_client


def ask_gemini(prompt, max_tokens=500, retries=3):
    """Send a prompt to Gemini and get a text response, with retry logic."""
    client = get_gemini_client()
    if not client:
        return None
    
    for attempt in range(retries):
        try:
            response = client.models.generate_content(
                model='gemini-2.0-flash',
                contents=prompt,
                config={
                    'max_output_tokens': max_tokens,
                    'temperature': 0.7,
                }
            )
            return response.text.strip()
        except Exception as e:
            error_str = str(e)
            if '429' in error_str or 'quota' in error_str.lower() or 'rate' in error_str.lower():
                wait_time = (attempt + 1) * 3
                logger.warning(f"Gemini rate limited (attempt {attempt+1}/{retries}), waiting {wait_time}s...")
                time.sleep(wait_time)
            else:
                logger.error(f"Gemini API error: {e}")
                return None
    
    logger.warning("Gemini API: max retries exceeded, falling back to rule-based")
    return None


# ========================
# SENTIMENT ANALYSIS (AI-Powered)
# ========================

POSITIVE_WORDS = {
    'amazing', 'awesome', 'excellent', 'fantastic', 'great', 'incredible',
    'wonderful', 'delicious', 'perfect', 'outstanding', 'superb', 'love',
    'loved', 'best', 'beautiful', 'fresh', 'tasty', 'flavorful', 'crispy',
    'tender', 'juicy', 'savory', 'divine', 'heavenly', 'brilliant',
    'recommend', 'favorite', 'enjoy', 'enjoyed', 'happy', 'satisfied',
    'impressed', 'pleasant', 'warm', 'cozy', 'friendly', 'attentive',
    'quick', 'fast', 'efficient', 'clean', 'stylish', 'elegant',
    'generous', 'authentic', 'rich', 'smooth', 'creamy', 'crunchy',
    'remarkable', 'exceptional', 'phenomenal', 'spectacular', 'marvelous',
    'good', 'nice', 'fine', 'decent', 'solid', 'quality',
}

NEGATIVE_WORDS = {
    'terrible', 'horrible', 'awful', 'disgusting', 'worst', 'bad',
    'disappointing', 'disappointed', 'poor', 'cold', 'stale', 'bland',
    'overpriced', 'expensive', 'slow', 'rude', 'dirty', 'noisy',
    'undercooked', 'overcooked', 'burnt', 'raw', 'soggy', 'greasy',
    'tasteless', 'flavorless', 'bitter', 'sour', 'salty', 'dry',
    'tough', 'chewy', 'mediocre', 'average', 'boring', 'unpleasant',
    'hate', 'hated', 'dislike', 'waste', 'regret', 'never',
    'uncomfortable', 'waited', 'waiting', 'long', 'missing', 'wrong',
    'complaint', 'problem', 'issue', 'unhappy', 'unsatisfied',
}

INTENSIFIERS = {'very', 'extremely', 'absolutely', 'incredibly', 'really', 'so', 'super', 'totally'}
NEGATORS = {'not', "n't", 'no', 'never', 'neither', 'nor', 'barely', 'hardly'}


def analyze_sentiment(text):
    """
    Analyze sentiment using Gemini AI — falls back to rule-based.
    Returns a score from -1.0 (negative) to 1.0 (positive).
    """
    if not text:
        return 0.0

    # Try Gemini AI first
    prompt = f"""Analyze the sentiment of this restaurant review. 
Return ONLY a single number between -1.0 and 1.0 where:
-1.0 = very negative, 0.0 = neutral, 1.0 = very positive.
Return ONLY the number, nothing else.

Review: "{text}"

Score:"""

    ai_result = ask_gemini(prompt, max_tokens=10)
    if ai_result:
        try:
            score = float(ai_result.strip())
            return max(-1.0, min(1.0, round(score, 3)))
        except (ValueError, TypeError):
            pass

    # Fallback: rule-based sentiment
    return _rule_based_sentiment(text)


def _rule_based_sentiment(text):
    """Fallback rule-based sentiment analysis."""
    words = re.findall(r'\b\w+\b', text.lower())
    score = 0.0
    total_words = len(words)
    if total_words == 0:
        return 0.0

    i = 0
    while i < len(words):
        word = words[i]
        multiplier = 1.0

        if i > 0 and words[i - 1] in INTENSIFIERS:
            multiplier = 1.5

        negate = False
        if i > 0 and (words[i - 1] in NEGATORS or
                       (i > 1 and words[i - 2] in NEGATORS)):
            negate = True

        if word in POSITIVE_WORDS:
            s = 1.0 * multiplier
            score += -s if negate else s
        elif word in NEGATIVE_WORDS:
            s = -1.0 * multiplier
            score += -s if negate else s
        i += 1

    sentiment = max(-1.0, min(1.0, score / max(1, total_words / 3)))
    return round(sentiment, 3)


# ========================
# AI CHATBOT (Gemini-Powered)
# ========================

RESTAURANT_CONTEXT = """You are the AI assistant for SmartDine AI, a premium modern restaurant.

Restaurant details:
- Name: SmartDine AI Restaurant
- Address: 123 Culinary Avenue, Food District, City 10001
- Phone: +1 (555) 123-4567
- Email: hello@smartdine-ai.com
- Hours: Mon-Thu 11AM-10PM, Fri 11AM-11PM, Sat 10AM-11PM, Sun 10AM-9PM
- Features: Indoor & Outdoor Seating, Private Dining Rooms, Rooftop Terrace, Full Bar, Live Music (Fri-Sat), Valet Parking, Free Wi-Fi
- Cuisine: International gourmet including appetizers, main courses, seafood, pizza & pasta, burgers, salads, desserts, beverages
- Dietary options: Vegetarian, Vegan, Gluten-Free, Halal available
- Order types: Dine-in, Takeaway, Delivery ($3.99 fee)
- Payment: Credit card, Cash, Digital wallet, Online banking

Your personality: Friendly, professional, knowledgeable about food. Use appropriate emojis.
Keep responses concise (2-4 sentences max). Be helpful and enthusiastic about the menu.
If asked about specific dishes, use your knowledge to describe them appetizingly.
Always try to guide the customer toward placing an order or reservation."""


def get_chatbot_response(message, user=None):
    """AI Chatbot engine powered by Google Gemini."""
    msg = message.lower().strip()

    response = {
        'text': '',
        'suggestions': [],
        'action': None,
        'data': None,
    }

    # Get menu info to provide context
    menu_context = _get_menu_context()
    user_context = ""
    if user:
        user_context = f"\nCustomer name: {user.first_name or user.username}"
        if hasattr(user, 'dietary_preferences') and user.dietary_preferences:
            user_context += f"\nDietary preferences: {', '.join(user.dietary_preferences)}"

    # Ask Gemini
    prompt = f"""{RESTAURANT_CONTEXT}

{menu_context}
{user_context}

Customer message: "{message}"

Reply as the restaurant AI assistant. Be helpful, warm, and professional.
Keep your response to 2-4 sentences. Use 1-2 relevant emojis."""

    ai_text = ask_gemini(prompt, max_tokens=300)

    if ai_text:
        response['text'] = ai_text
        # Smart suggestions based on message content
        response['suggestions'] = _generate_suggestions(msg)
        response['action'] = _detect_action(msg)

        # If recommending items, try to fetch actual data
        if any(w in msg for w in ['recommend', 'suggest', 'best', 'popular', 'special', 'what should']):
            recs = get_recommendations(user=user, max_results=3)
            if recs:
                response['data'] = [
                    {'id': r['item'].id, 'name': r['item'].name, 'price': str(r['item'].effective_price)}
                    for r in recs
                ]
    else:
        # Fallback to pattern-based response
        response = _fallback_chatbot(msg, user)

    return response


def _get_menu_context():
    """Get current menu items for AI context."""
    try:
        from menu.models import MenuItem
        items = MenuItem.objects.filter(is_available=True).values_list('name', 'price', 'category__name')[:20]
        if items:
            menu_lines = [f"- {name} (${price}, {cat})" for name, price, cat in items]
            return "Current menu items:\n" + "\n".join(menu_lines)
    except Exception:
        pass
    return ""


def _generate_suggestions(msg):
    """Generate smart suggestion buttons based on the conversation."""
    if any(w in msg for w in ['hello', 'hi', 'hey', 'morning', 'evening']):
        return ['View Menu', 'Make Reservation', 'Today\'s Specials', 'Get Recommendations']
    elif any(w in msg for w in ['menu', 'food', 'dishes', 'eat']):
        return ['Appetizers', 'Main Course', 'Desserts', 'Chef\'s Picks']
    elif any(w in msg for w in ['recommend', 'suggest', 'best', 'popular']):
        return ['View Menu', 'Add to Cart', 'See All Bestsellers']
    elif any(w in msg for w in ['reserve', 'book', 'table']):
        return ['Book Now', 'Check Availability', 'View Seating Options']
    elif any(w in msg for w in ['order', 'delivery', 'takeaway']):
        return ['Browse Menu', 'View Cart', 'Track Order']
    elif any(w in msg for w in ['vegetarian', 'vegan', 'gluten', 'diet', 'healthy']):
        return ['Vegetarian Menu', 'Vegan Options', 'Gluten-Free', 'Low Calorie']
    elif any(w in msg for w in ['price', 'cost', 'cheap', 'budget']):
        return ['Budget Friendly', 'Premium Selection', 'Current Deals']
    elif any(w in msg for w in ['hour', 'open', 'close', 'time']):
        return ['Make Reservation', 'Order Delivery']
    elif any(w in msg for w in ['thank', 'thanks', 'bye']):
        return ['View Menu', 'Make Reservation']
    else:
        return ['View Menu', 'Get Recommendations', 'Make Reservation', 'Track Order']


def _detect_action(msg):
    """Detect navigation actions from the message."""
    if any(w in msg for w in ['menu', 'food', 'dishes']):
        return 'navigate_menu'
    elif any(w in msg for w in ['reserve', 'book', 'table']):
        return 'navigate_reservation'
    elif any(w in msg for w in ['order', 'cart', 'checkout']):
        return 'navigate_order'
    elif any(w in msg for w in ['track', 'status', 'my order']):
        return 'track_order'
    elif any(w in msg for w in ['recommend', 'suggest', 'best']):
        return 'show_recommendations'
    return None


def _fallback_chatbot(msg, user=None):
    """Fallback pattern-based chatbot (used when Gemini is unavailable)."""
    import random
    response = {'text': '', 'suggestions': [], 'action': None, 'data': None}

    if any(w in msg for w in ['hello', 'hi', 'hey']):
        response['text'] = random.choice([
            "Welcome to SmartDine AI! 🍽️ How can I help you today?",
            "Hello! I'm your AI dining assistant. Would you like to explore our menu?",
        ])
        response['suggestions'] = ['View Menu', 'Make Reservation', 'Get Recommendations']
    elif any(w in msg for w in ['menu', 'food', 'eat']):
        response['text'] = "We have an amazing selection of gourmet dishes! 🍽️ Browse our menu to discover appetizers, main courses, desserts, and more."
        response['suggestions'] = ['Appetizers', 'Main Course', 'Desserts']
        response['action'] = 'navigate_menu'
    elif any(w in msg for w in ['recommend', 'suggest', 'best', 'popular']):
        recs = get_recommendations(user=user, max_results=3)
        if recs:
            items_text = ", ".join([r['item'].name for r in recs])
            response['text'] = f"I'd recommend: {items_text}. These are our top-rated dishes! 🌟"
            response['data'] = [{'id': r['item'].id, 'name': r['item'].name, 'price': str(r['item'].effective_price)} for r in recs]
        else:
            response['text'] = "Check out our menu for the best dishes! 🌟"
        response['suggestions'] = ['View Menu', 'Add to Cart']
    elif any(w in msg for w in ['reserve', 'book', 'table']):
        response['text'] = "I'd love to help you reserve a table! 🪑 We have indoor, outdoor, and private dining available."
        response['suggestions'] = ['Book Now', 'Check Availability']
        response['action'] = 'navigate_reservation'
    elif any(w in msg for w in ['order', 'delivery', 'takeaway']):
        response['text'] = "Ready to order? 🛒 Browse our menu and add items to your cart. We offer dine-in, takeaway, and delivery!"
        response['suggestions'] = ['Browse Menu', 'View Cart']
        response['action'] = 'navigate_order'
    elif any(w in msg for w in ['thank', 'bye']):
        response['text'] = random.choice(["Thank you! Enjoy your meal! 😊🍽️", "You're welcome! See you soon! 👋"])
        response['suggestions'] = ['View Menu', 'Make Reservation']
    else:
        response['text'] = "I'm here to help! I can assist with our menu, reservations, orders, and personalized recommendations. Ask me anything! 🤖"
        response['suggestions'] = ['View Menu', 'Make Reservation', 'Get Recommendations', 'Track Order']

    return response


# ========================
# MENU RECOMMENDATIONS (AI-Enhanced)
# ========================

def get_recommendations(user=None, current_items=None, time_of_day=None, max_results=6):
    """
    AI-powered menu recommendation engine.
    Combines scoring algorithm with Gemini AI insights.
    """
    from menu.models import MenuItem

    all_items = list(MenuItem.objects.filter(is_available=True))

    if not all_items:
        return []

    scored_items = []

    for item in all_items:
        score = 0.0
        reasons = []

        # Popularity score
        score += item.popularity_score * 0.2
        if item.is_bestseller:
            score += 2.0
            reasons.append("🔥 Bestseller")
        if item.is_featured:
            score += 1.5
            reasons.append("⭐ Chef's Featured")

        # Rating-based
        if item.avg_rating >= 4.5:
            score += 3.0
            reasons.append(f"Highly rated ({item.avg_rating}⭐)")
        elif item.avg_rating >= 4.0:
            score += 2.0

        # Order volume
        if item.total_orders > 50:
            score += 1.5
            reasons.append("Popular choice")

        # Time-of-day recommendations
        if time_of_day:
            item_tags = [t.lower() for t in (item.tags or [])]
            if time_of_day == 'morning' and any(t in item_tags for t in ['breakfast', 'brunch', 'morning']):
                score += 2.0
                reasons.append("Perfect for breakfast ☀️")
            elif time_of_day == 'afternoon' and any(t in item_tags for t in ['lunch', 'light', 'salad']):
                score += 2.0
                reasons.append("Great for lunch 🌤️")
            elif time_of_day == 'evening' and any(t in item_tags for t in ['dinner', 'hearty', 'special']):
                score += 2.0
                reasons.append("Perfect for dinner 🌙")

        # User preference matching
        if user and hasattr(user, 'dietary_preferences'):
            prefs = user.dietary_preferences or []
            if 'vegetarian' in prefs and item.is_vegetarian:
                score += 2.0
                reasons.append("Matches your vegetarian preference 🌱")
            if 'vegan' in prefs and item.is_vegan:
                score += 2.0
                reasons.append("Matches your vegan preference 🌿")

            # Avoid allergens
            allergies = getattr(user, 'allergies', None) or []
            item_allergens = item.allergens or []
            if any(a in item_allergens for a in allergies):
                score = -100
                reasons = ["Contains your allergens - excluded"]

        # Complementary items
        if current_items:
            current_categories = {i.category_id for i in current_items if hasattr(i, 'category_id')}
            if item.category_id not in current_categories:
                score += 1.0
                reasons.append("Complements your order")

        # Discount boost
        if item.discount_price:
            score += 1.0
            reasons.append(f"{item.discount_percentage}% off! 💰")

        # New item boost
        if item.is_new:
            score += 1.0
            reasons.append("✨ New on the menu!")

        # Exclude items already in cart
        if current_items:
            current_ids = {i.id for i in current_items if hasattr(i, 'id')}
            if item.id in current_ids:
                continue

        scored_items.append({
            'item': item,
            'score': score,
            'reasons': reasons[:3],
        })

    scored_items.sort(key=lambda x: x['score'], reverse=True)
    return scored_items[:max_results]


# ========================
# AI SMART SEARCH (Gemini-Enhanced)
# ========================

def ai_smart_search(query):
    """Use Gemini AI to understand complex search queries and extract filters."""
    prompt = f"""You are a restaurant menu search assistant. Parse this customer's search query and extract filters as JSON.

Query: "{query}"

Return ONLY valid JSON with these optional fields:
{{
  "is_vegetarian": true/false,
  "is_vegan": true/false,
  "is_gluten_free": true/false,
  "spice_level": "mild"/"medium"/"hot"/"extra_hot",
  "max_price": number,
  "min_price": number,
  "max_calories": number,
  "min_protein": number,
  "keywords": ["word1", "word2"],
  "category": "Appetizers"/"Main Course"/"Seafood"/"Desserts"/"Beverages"/"Pizza & Pasta"/"Burgers & Sandwiches"/"Salads"
}}

Only include fields that are relevant to the query. Return ONLY the JSON, no explanation."""

    ai_result = ask_gemini(prompt, max_tokens=200)
    if ai_result:
        try:
            # Clean up the response - remove markdown code blocks if present
            cleaned = ai_result.strip()
            if cleaned.startswith('```'):
                cleaned = cleaned.split('\n', 1)[1]
                if cleaned.endswith('```'):
                    cleaned = cleaned[:-3]
                cleaned = cleaned.strip()
            return json.loads(cleaned)
        except (json.JSONDecodeError, Exception) as e:
            logger.warning(f"Failed to parse AI search result: {e}")

    return None
