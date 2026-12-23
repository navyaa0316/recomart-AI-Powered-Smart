# SmartRecom — AI Personalized Product Recommendation System

A modern, responsive e-commerce web application featuring a **Hybrid AI Recommendation Engine** (Content-Based Filtering + Collaborative Filtering + Popularity + Category Diversity) with explainable Top 5 recommendations, Precision@5 evaluation, privacy-preserving anonymous UUIDs, and Supabase PostgreSQL integration.

## Key Features & Limitations Solved

1. **Cold Start**: New anonymous users complete a quick 3+ interest onboarding (`/onboarding`) combined with popularity-weighted scoring.
2. **Sparse Ratings**: Combines explicit likes & 1–5 star ratings with implicit browsing history, wishlist saves, and Content-Based + User-User Collaborative Filtering.
3. **Repetitive Recommendations**: Applies a Category Diversity re-ranking penalty so the Top 5 **For You** feed mixes products across categories.
4. **Privacy**: Uses anonymous UUIDs (`crypto.randomUUID()`) instead of names, emails, or PII.

## Pages Included (All 9)

1. **Home (`/`)**: Hero section, search bar, popular categories, personalized "You May Also Like", and trending products.
2. **User Onboarding (`/onboarding`)**: Select at least 3 interests (Electronics, Fashion, Books, Sports, Beauty, Gaming) + price/diversity preferences.
3. **Explore Products (`/explore`)**: 48 curated products with live search, category filter pills, max-price slider, and sorting.
4. **Product Details (`/product/:id`)**: High-res image, description, price, interactive 1–5 star rating, Like & Wishlist buttons, Add to Cart, and Content-Based Similar Products.
5. **For You (`/for-you`)**: Top 5 personalized recommendations with human-readable explanations and Content / Collaborative / Popularity score breakdowns.
6. **Wishlist (`/wishlist`)**: Save, remove, and move favorite products to cart.
7. **Shopping Cart (`/cart`)**: Add items, adjust quantities, view subtotal/tax/shipping, and complete demo checkout.
8. **User Profile (`/profile`)**: View/copy anonymous UUID, reset session to test Cold Start, edit interests & preferences, and view browsing history.
9. **Admin Dashboard (`/admin`)**: Total users, products, interactions, Precision@5 evaluation metrics, and interactive Recharts visualizations.

## Quick Start

### 1. Frontend (React + TypeScript + Tailwind CSS)
```bash
npm install
npm run dev
```

### 2. Optional: Connect Supabase Database
1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
*(Without `.env`, SmartRecom automatically runs in **Local Demo Mode** using `localStorage` and 12 realistic synthetic anonymous users.)*

### 3. Optional: Python FastAPI Microservice
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
