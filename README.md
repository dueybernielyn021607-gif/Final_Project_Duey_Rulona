# Final_Project_Duey_Rulona

Blossom Beauty is a responsive cosmetics storefront built with HTML, CSS and vanilla JavaScript.

**Live site:** https://finalprojectdueyrulona.vercel.app

## Features

- Landing page with About section, custom video player and contact form
- Sign up and log in with validation
- Product catalog with search, category filter, sorting and product details
- Shopping cart with Subscribe & save and promo codes
- Checkout with delivery options, Philippine address suggestions and demo payment
- Order tracking and order history
- Favorites and product reviews, with admin controls to show, hide or delete reviews
- Subscription plans (every 2 weeks or monthly) with pause, resume, skip and cancel
- Dashboard with sales stats
- Admin page for order status, delivery fees, discounts, promo codes, prices and stock
- FAQ, Shipping, Returns and "Page not found" pages
- Error messages, empty states, and light and dark themes

## How to run

No installation or build step is needed.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

Or serve it locally, if you have Python:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Trying the demo

1. Sign up, then log in.
2. Add products to the cart and try `BLOOM10`, `SAVE5` or `FREESHIP`.
3. Check out, then copy the order number into Track Order.
4. Log in as `admin` to change the order's status.

## Limitations

This is a front-end demo. Accounts, carts, orders and subscriptions are saved in your browser (`localStorage`), payments are not real, and the admin login is checked only in the browser, so it is not real security.