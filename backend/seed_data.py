"""Seed the database with sample data for SmartDine-AI."""

import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from menu.models import Category, MenuItem
from reservations.models import Table

User = get_user_model()


def seed():
    print("🌱 Seeding database...")
    
    # Create admin user
    if not User.objects.filter(username='admin').exists():
        User.objects.create_superuser(
            username='admin', email='admin@smartdine.com',
            password='admin123', role='admin',
            first_name='Admin', last_name='User'
        )
        print("  ✅ Admin user created (admin/admin123)")
    
    # Create categories
    categories_data = [
        {'name': 'Appetizers', 'slug': 'appetizers', 'icon': '🥗', 'description': 'Start your meal right', 'display_order': 1},
        {'name': 'Main Course', 'slug': 'main-course', 'icon': '🍖', 'description': 'Hearty and satisfying mains', 'display_order': 2},
        {'name': 'Seafood', 'slug': 'seafood', 'icon': '🦐', 'description': 'Fresh from the ocean', 'display_order': 3},
        {'name': 'Pizza & Pasta', 'slug': 'pizza-pasta', 'icon': '🍕', 'description': 'Italian classics', 'display_order': 4},
        {'name': 'Burgers & Sandwiches', 'slug': 'burgers-sandwiches', 'icon': '🍔', 'description': 'Gourmet handcrafted', 'display_order': 5},
        {'name': 'Salads', 'slug': 'salads', 'icon': '🥬', 'description': 'Fresh and healthy options', 'display_order': 6},
        {'name': 'Desserts', 'slug': 'desserts', 'icon': '🍰', 'description': 'Sweet endings', 'display_order': 7},
        {'name': 'Beverages', 'slug': 'beverages', 'icon': '🍹', 'description': 'Refreshing drinks', 'display_order': 8},
    ]
    
    categories = {}
    for cat_data in categories_data:
        cat, created = Category.objects.get_or_create(slug=cat_data['slug'], defaults=cat_data)
        categories[cat_data['slug']] = cat
        if created:
            print(f"  ✅ Category: {cat.name}")
    
    # Create menu items
    menu_items_data = [
        # Appetizers
        {'category': 'appetizers', 'name': 'Truffle Mushroom Bruschetta', 'slug': 'truffle-mushroom-bruschetta',
         'description': 'Crispy artisan bread topped with wild mushroom medley, truffle oil, and aged parmesan shavings',
         'price': 14.99, 'calories': 280, 'protein': 8, 'carbs': 24, 'fat': 16,
         'is_vegetarian': True, 'spice_level': 'none', 'preparation_time': 10,
         'tags': ['appetizer', 'vegetarian', 'truffle', 'italian'], 'is_featured': True,
         'avg_rating': 4.7, 'total_reviews': 89, 'total_orders': 234, 'popularity_score': 8.5},
        
        {'category': 'appetizers', 'name': 'Dynamite Shrimp Tempura', 'slug': 'dynamite-shrimp-tempura',
         'description': 'Crispy tempura shrimp tossed in spicy dynamite sauce with pickled daikon and microgreens',
         'price': 16.99, 'calories': 320, 'protein': 18, 'carbs': 22, 'fat': 18,
         'spice_level': 'medium', 'preparation_time': 12,
         'tags': ['appetizer', 'seafood', 'spicy', 'japanese'], 'is_bestseller': True,
         'avg_rating': 4.8, 'total_reviews': 156, 'total_orders': 412, 'popularity_score': 9.2},
        
        {'category': 'appetizers', 'name': 'Burrata & Heirloom Tomato', 'slug': 'burrata-heirloom-tomato',
         'description': 'Creamy burrata cheese with vine-ripened heirloom tomatoes, basil pesto, and balsamic reduction',
         'price': 15.99, 'calories': 310, 'protein': 14, 'carbs': 12, 'fat': 22,
         'is_vegetarian': True, 'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 8,
         'tags': ['appetizer', 'vegetarian', 'cheese', 'italian', 'gluten-free'],
         'avg_rating': 4.6, 'total_reviews': 67, 'total_orders': 189, 'popularity_score': 7.8},
        
        {'category': 'appetizers', 'name': 'Korean Fried Cauliflower', 'slug': 'korean-fried-cauliflower',
         'description': 'Crispy cauliflower bites glazed in gochujang sauce, topped with sesame seeds and scallions',
         'price': 12.99, 'calories': 250, 'protein': 6, 'carbs': 28, 'fat': 14,
         'is_vegan': True, 'is_vegetarian': True, 'spice_level': 'hot', 'preparation_time': 12,
         'tags': ['appetizer', 'vegan', 'korean', 'spicy', 'crispy'], 'is_new': True,
         'avg_rating': 4.5, 'total_reviews': 34, 'total_orders': 98, 'popularity_score': 7.2},

        # Main Course
        {'category': 'main-course', 'name': 'Wagyu Beef Ribeye', 'slug': 'wagyu-beef-ribeye',
         'description': 'Premium A5 Wagyu ribeye steak, chargrilled to perfection, served with truffle mashed potatoes and seasonal vegetables',
         'price': 58.99, 'calories': 780, 'protein': 52, 'carbs': 35, 'fat': 42,
         'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 25,
         'tags': ['dinner', 'premium', 'steak', 'wagyu', 'hearty', 'special'], 'is_featured': True,
         'avg_rating': 4.9, 'total_reviews': 201, 'total_orders': 567, 'popularity_score': 9.8},
        
        {'category': 'main-course', 'name': 'Herb-Crusted Lamb Rack', 'slug': 'herb-crusted-lamb-rack',
         'description': 'New Zealand lamb rack with rosemary-garlic crust, mint chimichurri, and roasted root vegetables',
         'price': 42.99, 'calories': 650, 'protein': 45, 'carbs': 28, 'fat': 38,
         'is_gluten_free': True, 'spice_level': 'mild', 'preparation_time': 30,
         'tags': ['dinner', 'premium', 'lamb', 'hearty'], 'is_bestseller': True,
         'avg_rating': 4.8, 'total_reviews': 134, 'total_orders': 345, 'popularity_score': 9.1},
        
        {'category': 'main-course', 'name': 'Thai Green Curry', 'slug': 'thai-green-curry',
         'description': 'Authentic Thai green curry with coconut milk, bamboo shoots, Thai basil, and jasmine rice',
         'price': 22.99, 'calories': 520, 'protein': 28, 'carbs': 45, 'fat': 24,
         'spice_level': 'hot', 'preparation_time': 20,
         'tags': ['dinner', 'thai', 'curry', 'spicy', 'coconut'],
         'avg_rating': 4.6, 'total_reviews': 98, 'total_orders': 278, 'popularity_score': 8.3},
        
        {'category': 'main-course', 'name': 'Mushroom & Truffle Risotto', 'slug': 'mushroom-truffle-risotto',
         'description': 'Creamy arborio rice with wild mushroom medley, black truffle, and aged parmesan',
         'price': 26.99, 'calories': 480, 'protein': 14, 'carbs': 52, 'fat': 22,
         'is_vegetarian': True, 'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 22,
         'tags': ['dinner', 'vegetarian', 'italian', 'truffle', 'comfort'],
         'avg_rating': 4.7, 'total_reviews': 112, 'total_orders': 301, 'popularity_score': 8.7},

        # Seafood
        {'category': 'seafood', 'name': 'Pan-Seared Chilean Sea Bass', 'slug': 'pan-seared-chilean-sea-bass',
         'description': 'Miso-glazed Chilean sea bass with edamame purée, crispy shallots, and yuzu beurre blanc',
         'price': 44.99, 'calories': 420, 'protein': 38, 'carbs': 18, 'fat': 22,
         'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 20,
         'tags': ['seafood', 'premium', 'dinner', 'healthy'], 'is_featured': True,
         'avg_rating': 4.9, 'total_reviews': 87, 'total_orders': 234, 'popularity_score': 9.0},
        
        {'category': 'seafood', 'name': 'Lobster Mac & Cheese', 'slug': 'lobster-mac-cheese',
         'description': 'Maine lobster tail with four-cheese béchamel, cavatappi pasta, and golden truffle breadcrumbs',
         'price': 34.99, 'calories': 680, 'protein': 32, 'carbs': 48, 'fat': 38,
         'spice_level': 'none', 'preparation_time': 18,
         'tags': ['seafood', 'comfort', 'dinner', 'pasta', 'cheese'], 'is_bestseller': True,
         'avg_rating': 4.8, 'total_reviews': 167, 'total_orders': 423, 'popularity_score': 9.3},
        
        {'category': 'seafood', 'name': 'Grilled Octopus', 'slug': 'grilled-octopus',
         'description': 'Tender chargrilled octopus with white bean cassoulet, chorizo crumble, and paprika oil',
         'price': 28.99, 'calories': 380, 'protein': 34, 'carbs': 22, 'fat': 16,
         'is_gluten_free': True, 'spice_level': 'mild', 'preparation_time': 22,
         'tags': ['seafood', 'grilled', 'mediterranean', 'dinner'],
         'avg_rating': 4.5, 'total_reviews': 56, 'total_orders': 145, 'popularity_score': 7.5},
        
        # Pizza & Pasta
        {'category': 'pizza-pasta', 'name': 'Black Truffle Pizza', 'slug': 'black-truffle-pizza',
         'description': 'Wood-fired pizza with black truffle cream, wild mushrooms, fontina, and fresh arugula',
         'price': 24.99, 'calories': 580, 'protein': 22, 'carbs': 52, 'fat': 28,
         'is_vegetarian': True, 'spice_level': 'none', 'preparation_time': 15,
         'tags': ['pizza', 'italian', 'truffle', 'dinner', 'vegetarian'], 'is_featured': True,
         'avg_rating': 4.7, 'total_reviews': 145, 'total_orders': 389, 'popularity_score': 8.9},
        
        {'category': 'pizza-pasta', 'name': 'Lobster Linguine', 'slug': 'lobster-linguine',
         'description': 'Fresh linguine with butter-poached lobster, cherry tomatoes, white wine, and fresh herbs',
         'price': 32.99, 'calories': 620, 'protein': 28, 'carbs': 58, 'fat': 26,
         'spice_level': 'none', 'preparation_time': 18,
         'tags': ['pasta', 'seafood', 'italian', 'dinner', 'premium'],
         'avg_rating': 4.8, 'total_reviews': 89, 'total_orders': 256, 'popularity_score': 8.6},
        
        {'category': 'pizza-pasta', 'name': 'Spicy Diavola Pizza', 'slug': 'spicy-diavola-pizza',
         'description': 'San Marzano tomato base, spianata calabrese, nduja, fresh chili, and buffalo mozzarella',
         'price': 21.99, 'calories': 540, 'protein': 24, 'carbs': 48, 'fat': 26,
         'spice_level': 'hot', 'preparation_time': 15,
         'tags': ['pizza', 'italian', 'spicy', 'dinner'],
         'avg_rating': 4.6, 'total_reviews': 78, 'total_orders': 201, 'popularity_score': 8.0},

        # Burgers
        {'category': 'burgers-sandwiches', 'name': 'SmartDine Signature Burger', 'slug': 'smartdine-signature-burger',
         'description': 'Double-stacked Angus patty, aged cheddar, caramelized onions, truffle aioli, on brioche bun with hand-cut fries',
         'price': 22.99, 'calories': 850, 'protein': 45, 'carbs': 55, 'fat': 48,
         'spice_level': 'none', 'preparation_time': 15,
         'tags': ['burger', 'lunch', 'comfort', 'beef'], 'is_bestseller': True, 'is_featured': True,
         'avg_rating': 4.8, 'total_reviews': 234, 'total_orders': 678, 'popularity_score': 9.5},
        
        {'category': 'burgers-sandwiches', 'name': 'Crispy Chicken Sandwich', 'slug': 'crispy-chicken-sandwich',
         'description': 'Buttermilk-brined crispy chicken, pickled slaw, spicy honey, on a potato bun',
         'price': 18.99, 'calories': 720, 'protein': 35, 'carbs': 52, 'fat': 38,
         'spice_level': 'medium', 'preparation_time': 14,
         'tags': ['sandwich', 'lunch', 'chicken', 'crispy'],
         'avg_rating': 4.6, 'total_reviews': 123, 'total_orders': 345, 'popularity_score': 8.4},

        # Salads
        {'category': 'salads', 'name': 'Grilled Halloumi Power Bowl', 'slug': 'grilled-halloumi-power-bowl',
         'description': 'Quinoa, grilled halloumi, roasted vegetables, avocado, pomegranate seeds, with tahini dressing',
         'price': 18.99, 'calories': 420, 'protein': 22, 'carbs': 38, 'fat': 20,
         'is_vegetarian': True, 'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 12,
         'tags': ['salad', 'healthy', 'lunch', 'vegetarian', 'protein', 'light'],
         'avg_rating': 4.5, 'total_reviews': 78, 'total_orders': 198, 'popularity_score': 7.6},
        
        {'category': 'salads', 'name': 'Asian Sesame Chicken Salad', 'slug': 'asian-sesame-chicken-salad',
         'description': 'Grilled chicken, mixed greens, mandarin oranges, crispy wontons, edamame, sesame-ginger dressing',
         'price': 17.99, 'calories': 380, 'protein': 28, 'carbs': 30, 'fat': 16,
         'spice_level': 'none', 'preparation_time': 10,
         'tags': ['salad', 'healthy', 'lunch', 'asian', 'chicken', 'light'],
         'avg_rating': 4.4, 'total_reviews': 56, 'total_orders': 167, 'popularity_score': 7.2},

        # Desserts
        {'category': 'desserts', 'name': 'Molten Chocolate Lava Cake', 'slug': 'molten-chocolate-lava-cake',
         'description': 'Warm Valrhona chocolate cake with a flowing molten center, vanilla bean ice cream, and gold leaf',
         'price': 14.99, 'calories': 480, 'protein': 8, 'carbs': 52, 'fat': 28,
         'is_vegetarian': True, 'spice_level': 'none', 'preparation_time': 15,
         'tags': ['dessert', 'chocolate', 'sweet', 'premium'], 'is_bestseller': True,
         'avg_rating': 4.9, 'total_reviews': 234, 'total_orders': 567, 'popularity_score': 9.6},
        
        {'category': 'desserts', 'name': 'Tiramisu Classico', 'slug': 'tiramisu-classico',
         'description': 'Traditional Italian tiramisu with mascarpone, espresso-soaked lady fingers, and cocoa dust',
         'price': 12.99, 'calories': 390, 'protein': 6, 'carbs': 42, 'fat': 22,
         'is_vegetarian': True, 'spice_level': 'none', 'preparation_time': 5,
         'tags': ['dessert', 'italian', 'coffee', 'sweet'],
         'avg_rating': 4.7, 'total_reviews': 145, 'total_orders': 389, 'popularity_score': 8.8},
        
        {'category': 'desserts', 'name': 'Mango Passion Fruit Panna Cotta', 'slug': 'mango-passion-panna-cotta',
         'description': 'Silky vanilla panna cotta with mango-passion fruit coulis and toasted coconut flakes',
         'price': 11.99, 'calories': 320, 'protein': 4, 'carbs': 38, 'fat': 18,
         'is_vegetarian': True, 'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 5,
         'tags': ['dessert', 'fruit', 'tropical', 'sweet', 'gluten-free'], 'is_new': True,
         'avg_rating': 4.6, 'total_reviews': 23, 'total_orders': 67, 'popularity_score': 7.0},

        # Beverages
        {'category': 'beverages', 'name': 'Signature Espresso Martini', 'slug': 'signature-espresso-martini',
         'description': 'Freshly pulled espresso, premium vodka, coffee liqueur, vanilla syrup, with coffee bean garnish',
         'price': 16.99, 'calories': 180, 'protein': 0, 'carbs': 22, 'fat': 0,
         'is_vegan': True, 'is_vegetarian': True, 'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 5,
         'tags': ['beverage', 'cocktail', 'coffee', 'evening'], 'is_featured': True,
         'avg_rating': 4.8, 'total_reviews': 167, 'total_orders': 456, 'popularity_score': 9.0},
        
        {'category': 'beverages', 'name': 'Fresh Berry Smoothie', 'slug': 'fresh-berry-smoothie',
         'description': 'Mixed berries, banana, Greek yogurt, honey, and chia seeds blended to perfection',
         'price': 9.99, 'calories': 220, 'protein': 8, 'carbs': 38, 'fat': 4,
         'is_vegetarian': True, 'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 5,
         'tags': ['beverage', 'healthy', 'smoothie', 'breakfast', 'morning'],
         'avg_rating': 4.5, 'total_reviews': 89, 'total_orders': 234, 'popularity_score': 7.8},
        
        {'category': 'beverages', 'name': 'Tropical Sunset Mocktail', 'slug': 'tropical-sunset-mocktail',
         'description': 'Mango, passion fruit, coconut cream, lime, grenadine — a non-alcoholic paradise',
         'price': 8.99, 'calories': 160, 'protein': 1, 'carbs': 34, 'fat': 2,
         'is_vegan': True, 'is_vegetarian': True, 'is_gluten_free': True, 'spice_level': 'none', 'preparation_time': 5,
         'tags': ['beverage', 'mocktail', 'tropical', 'non-alcoholic'], 'is_new': True,
         'avg_rating': 4.4, 'total_reviews': 34, 'total_orders': 89, 'popularity_score': 6.8},
    ]
    
    for item_data in menu_items_data:
        cat_slug = item_data.pop('category')
        item_data['category'] = categories[cat_slug]
        item, created = MenuItem.objects.get_or_create(
            slug=item_data['slug'],
            defaults=item_data
        )
        if created:
            print(f"  ✅ Menu Item: {item.name}")
    
    # Create tables
    table_configs = [
        (1, 2, 'indoor'), (2, 2, 'indoor'), (3, 4, 'indoor'), (4, 4, 'indoor'),
        (5, 6, 'indoor'), (6, 6, 'indoor'), (7, 8, 'indoor'),
        (8, 2, 'outdoor'), (9, 4, 'outdoor'), (10, 4, 'outdoor'), (11, 6, 'outdoor'),
        (12, 8, 'private'), (13, 10, 'private'), (14, 12, 'private'),
        (15, 2, 'bar'), (16, 2, 'bar'), (17, 4, 'bar'),
        (18, 4, 'rooftop'), (19, 6, 'rooftop'), (20, 2, 'rooftop'),
    ]
    
    for table_num, capacity, location in table_configs:
        table, created = Table.objects.get_or_create(
            table_number=table_num,
            defaults={'capacity': capacity, 'location': location}
        )
        if created:
            print(f"  ✅ Table {table_num}: {capacity} seats ({location})")
    
    print("\n🎉 Database seeded successfully!")
    print(f"   📦 Categories: {Category.objects.count()}")
    print(f"   🍽️  Menu Items: {MenuItem.objects.count()}")
    print(f"   🪑 Tables: {Table.objects.count()}")
    print(f"   👤 Users: {User.objects.count()}")


if __name__ == '__main__':
    seed()
