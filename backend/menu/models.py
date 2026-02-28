"""Menu models."""

from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='categories/', blank=True, null=True)
    icon = models.CharField(max_length=50, blank=True, help_text="Emoji or icon name")
    display_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['display_order', 'name']
    
    def __str__(self):
        return self.name


class MenuItem(models.Model):
    SPICE_LEVELS = [
        ('none', 'None'),
        ('mild', 'Mild'),
        ('medium', 'Medium'),
        ('hot', 'Hot'),
        ('extra_hot', 'Extra Hot'),
    ]
    
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='items')
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    price = models.DecimalField(max_digits=8, decimal_places=2)
    discount_price = models.DecimalField(max_digits=8, decimal_places=2, blank=True, null=True)
    image = models.ImageField(upload_to='menu_items/', blank=True, null=True)
    
    # Nutritional & dietary info
    calories = models.IntegerField(blank=True, null=True)
    protein = models.DecimalField(max_digits=6, decimal_places=1, blank=True, null=True)
    carbs = models.DecimalField(max_digits=6, decimal_places=1, blank=True, null=True)
    fat = models.DecimalField(max_digits=6, decimal_places=1, blank=True, null=True)
    
    is_vegetarian = models.BooleanField(default=False)
    is_vegan = models.BooleanField(default=False)
    is_gluten_free = models.BooleanField(default=False)
    is_halal = models.BooleanField(default=True)
    spice_level = models.CharField(max_length=20, choices=SPICE_LEVELS, default='none')
    allergens = models.JSONField(default=list, blank=True)
    
    # AI-related fields
    tags = models.JSONField(default=list, blank=True, help_text="Tags for AI recommendation")
    ingredients = models.JSONField(default=list, blank=True)
    preparation_time = models.IntegerField(default=15, help_text="In minutes")
    popularity_score = models.FloatField(default=0.0)
    avg_rating = models.FloatField(default=0.0)
    total_reviews = models.IntegerField(default=0)
    total_orders = models.IntegerField(default=0)
    
    is_featured = models.BooleanField(default=False)
    is_available = models.BooleanField(default=True)
    is_new = models.BooleanField(default=False)
    is_bestseller = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-popularity_score', '-is_featured', 'name']
    
    def __str__(self):
        return self.name
    
    @property
    def effective_price(self):
        return self.discount_price if self.discount_price else self.price
    
    @property
    def discount_percentage(self):
        if self.discount_price and self.price:
            return round((1 - self.discount_price / self.price) * 100)
        return 0


class Review(models.Model):
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey('accounts.User', on_delete=models.CASCADE, related_name='reviews')
    rating = models.IntegerField(choices=[(i, str(i)) for i in range(1, 6)])
    comment = models.TextField(blank=True)
    sentiment_score = models.FloatField(blank=True, null=True, help_text="AI-generated sentiment: -1 to 1")
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        unique_together = ['menu_item', 'user']
    
    def __str__(self):
        return f"{self.user.username} - {self.menu_item.name} ({self.rating}⭐)"
