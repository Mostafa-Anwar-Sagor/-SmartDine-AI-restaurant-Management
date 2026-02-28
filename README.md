# SmartDine AI — AI-Powered Restaurant Management & Ordering Platform

<div align="center">

  <h3>A full-stack restaurant platform with AI chatbot, smart search, personalized recommendations, real-time order tracking, and an admin dashboard — powered by Google Gemini AI.</h3>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" />
    <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite" />
    <img src="https://img.shields.io/badge/Django-5-092E20?logo=django" />
    <img src="https://img.shields.io/badge/DRF-REST%20API-A30000?logo=django" />
    <img src="https://img.shields.io/badge/Google%20Gemini-2.0%20Flash-4285F4?logo=google" />
    <img src="https://img.shields.io/badge/JWT-Auth-000000?logo=jsonwebtokens" />
    <img src="https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite" />
  </p>
</div>

---

## ✨ Features

### 🤖 AI Features (Powered by Google Gemini 2.0 Flash)

| Feature | Description |
|---|---|
| **AI Chatbot** | Conversational assistant that answers questions about the menu, takes suggestions, and navigates users — with suggestion buttons and contextual actions |
| **AI Smart Search** | Natural-language menu search (e.g. *"spicy seafood under $30"*) — Gemini parses queries into structured filters for category, price, calories, dietary, spice level |
| **Personalized Recommendations** | Hybrid scoring algorithm using popularity, ratings, time-of-day matching, user dietary preferences, allergen avoidance, and featured/discount boosts |
| **Review Sentiment Analysis** | Automatic sentiment scoring (-1.0 to 1.0) on every review using Gemini, with rule-based fallback |
| **AI Table Suggestions** | Intelligent table assignment recommendations for reservations based on party size, occasion, and seating preference |

> All AI features include **3-retry exponential backoff** and **full rule-based fallbacks** if the API is unavailable.

### 🍽️ Customer Features
- **Menu Browsing** — categories, dietary filters (vegetarian/vegan/gluten-free/halal), spice levels, sorting
- **Shopping Cart** — slide-out sidebar cart with quantity management & localStorage persistence
- **Checkout** — dine-in / takeaway / delivery with multiple payment methods (cash, card, digital, online)
- **Real-time Order Tracking** — step-by-step visual progress (pending → confirmed → preparing → ready → delivery → delivered)
- **Table Reservations** — date/time/party-size picker, seating preferences (indoor, outdoor, rooftop, private, bar), occasion tagging
- **User Auth** — email/password registration + **Google OAuth 2.0** (One Tap & button)
- **User Profiles** — dietary preferences, allergies, favorite cuisines, avatar, phone, address
- **Reviews & Ratings** — star ratings per menu item with AI sentiment analysis
- **Responsive Design** — dark glassmorphism theme, animated particles, mobile-first

### 📊 Admin Dashboard (5 Tabs)
- **Overview** — revenue stats (today/monthly/total), order counts, customer counts, pending reservations, popular items, recent reviews
- **Orders** — list, search, and update order statuses
- **Menu Management** — full CRUD for menu items (create, read, update, delete)
- **Reservations** — view and manage reservation statuses
- **Revenue Charts** — daily revenue data visualization

---

## 🖥️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 7, React Router DOM 7, Axios, React Icons, custom CSS (dark glassmorphism) |
| **State** | React Context API (AuthContext, CartContext) |
| **Backend** | Django 5, Django REST Framework, Python |
| **AI Engine** | Google Gemini 2.0 Flash (google-genai SDK) |
| **Auth** | JWT (djangorestframework-simplejwt) + Google OAuth 2.0 |
| **Database** | SQLite 3 (dev) — easily swappable to PostgreSQL |
| **CORS** | django-cors-headers |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend Setup

```bash
cd backend

# Create & activate virtual environment
python -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate

# Install dependencies
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers google-genai google-auth Pillow

# Run migrations
python manage.py migrate

# Seed the database (admin user + 8 categories + 24 menu items + 20 tables)
python seed_data.py

# Start the server
python manage.py runserver
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Visit: **http://localhost:5173**

---

## 🔑 Environment Variables

### Backend — `backend/config/settings.py`
Set your Google Gemini API key:
```python
GEMINI_API_KEY = "your-gemini-api-key"
```

### Frontend — `frontend/.env`
```env
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

---

## 👥 Demo Credentials

After running `python seed_data.py`:

| Role | Username | Password |
|---|---|---|
| Admin | admin | admin123 |

---

## 📁 Project Structure

```
smartdine-ai-restaurant/
├── backend/
│   ├── accounts/            # Custom user model, auth views, Google OAuth
│   ├── ai_services/         # 5 AI modules (chatbot, search, recommendations, sentiment, tables)
│   ├── analytics/           # Dashboard stats & revenue charts
│   ├── config/              # Django settings, root URLs
│   ├── menu/                # Categories, menu items, reviews
│   ├── orders/              # Order & order item management
│   ├── reservations/        # Tables & reservation system
│   ├── seed_data.py         # Database seeder (gourmet restaurant data)
│   └── manage.py
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, CartSidebar, Chatbot, MenuCard
│   │   ├── context/         # AuthContext, CartContext, JWT helper
│   │   ├── pages/           # 9 pages (Home, Menu, Reservation, Checkout, OrderTracking, Login, Dashboard, About, Contact)
│   │   ├── services/        # Axios API client (all endpoints)
│   │   ├── App.jsx          # Router with 9 routes
│   │   └── main.jsx         # Entry point
│   └── package.json
│
└── README.md
```

---

## 🤖 AI Architecture

```
SmartDine AI Layer (backend/ai_services/)
├── chatbot      → Gemini 2.0 Flash: Conversational assistant with menu context & user preferences
├── smart_search → Gemini 2.0 Flash: Natural-language → structured JSON filters
├── recommend    → Hybrid algorithm: popularity + ratings + time + dietary + allergens
├── sentiment    → Gemini 2.0 Flash: Review text → sentiment score [-1.0, 1.0]
└── tables       → AI-powered table assignment suggestions for reservations
```

All modules include retry logic (3 retries, exponential backoff) and rule-based fallbacks.

---

## 🌐 API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | User registration |
| POST | `/api/auth/login/` | JWT login |
| POST | `/api/auth/token/refresh/` | Refresh JWT token |
| GET/PUT | `/api/auth/profile/` | View/update profile |
| GET | `/api/auth/stats/` | User order statistics |
| POST | `/api/auth/google/` | Google OAuth login |

### Menu
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/menu/categories/` | List all categories |
| GET | `/api/menu/items/` | List items (with filters & sorting) |
| GET | `/api/menu/items/featured/` | Featured menu items |
| GET | `/api/menu/items/<slug>/` | Item detail |
| POST | `/api/menu/items/<id>/review/` | Submit a review |
| GET/POST | `/api/menu/admin/items/` | Admin: list / create items |
| PUT/DELETE | `/api/menu/admin/items/<id>/` | Admin: update / delete item |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders/create/` | Place an order |
| GET | `/api/orders/` | List user orders |
| GET | `/api/orders/<uuid>/` | Order detail |
| PATCH | `/api/orders/<uuid>/status/` | Update order status |
| GET | `/api/orders/<uuid>/track/` | Track order in real-time |

### Reservations
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reservations/create/` | Make a reservation |
| GET | `/api/reservations/` | List reservations |
| GET/PATCH | `/api/reservations/<id>/` | Detail / update reservation |
| GET | `/api/reservations/availability/` | Check table availability |

### AI
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/chat/` | AI chatbot conversation |
| GET | `/api/ai/recommendations/` | Personalized recommendations |
| POST | `/api/ai/sentiment/` | Sentiment analysis |
| GET | `/api/ai/search/` | AI natural-language menu search |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/dashboard/` | Dashboard statistics |
| GET | `/api/analytics/revenue/` | Revenue chart data |

---

## 🗄️ Database Models

| Model | Key Fields |
|---|---|
| **User** | role (customer/staff/manager/admin), dietary_preferences, allergies, favorite_cuisines, avatar |
| **Category** | name, slug, icon, display_order, is_active |
| **MenuItem** | price, calories, protein, carbs, fat, spice_level, dietary flags, popularity_score, avg_rating |
| **Review** | rating (1-5), comment, sentiment_score (AI-generated) |
| **Order** | order_type, status (8 states), payment_method, payment_status, tax, delivery_fee |
| **OrderItem** | quantity, special_instructions, customizations (JSON) |
| **Table** | table_number, capacity, location (indoor/outdoor/private/bar/rooftop) |
| **Reservation** | party_size, date, time, occasion, seating_preference, ai_table_suggestion |

---

## 🛠️ Development Scripts

```bash
# Backend
python manage.py runserver       # Start Django dev server
python manage.py migrate         # Run database migrations
python manage.py createsuperuser # Create admin user
python seed_data.py              # Seed demo data

# Frontend
npm run dev                      # Vite dev server with HMR
npm run build                    # Production build
npm run preview                  # Preview production build
npm run lint                     # ESLint check
```

---

## 📄 License

MIT License

---

<div align="center">
  <p>Built with ❤️ by <strong>Mostafa Anwar Sagor</strong></p>
  <p>
    <a href="https://linkedin.com/in/mostafa-anwar-sagor">LinkedIn</a> ·
    <a href="https://github.com/Mostafa-Anwar-Sagor">GitHub</a>
  </p>
</div>
