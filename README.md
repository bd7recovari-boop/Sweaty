# SWEATY — Wear Your Energy

A multi-page, vanilla HTML/CSS/JavaScript streetwear e-commerce frontend prototype.

## Pages included

- `index.html` — homepage and campaign sections
- `store.html` — product catalogue, category filters and sorting
- `product.html?id=core-tee-black` — reusable product detail page
- `collections.html` — collection landing page
- `about.html` — brand story
- `wishlist.html` — saved products
- `cart.html` — demo shopping bag and quantity controls
- `checkout.html` — demo delivery form and order summary
- `account.html` — account placeholder
- `contact.html`, `delivery.html`, `faq.html` — supporting pages

## Run locally

1. Open the `SWEATY` folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Use the navigation to explore the pages.

## Deploy to Vercel

This is a static site and does not need a build step.

1. Import the repository in [Vercel](https://vercel.com/new).
2. Set the framework preset to **Other** and leave the root directory as `./`.
3. Leave the build command empty and set the output directory to `.`.
4. Deploy. Vercel will serve `index.html` at the site root and the other `.html` pages directly.

Alternatively, install the Vercel CLI, run `vercel` from this folder to link the project, then run `vercel --prod` to publish production.

## Edit products

Open `js/products.js`. Each product has an ID, name, category, demo price, colour, description and image path. The catalogue uses a mix of local images in `assets/images/` and Unsplash placeholders. Replace any demo images with approved, licensed product photography before launch.

## Important production limitations

This is a frontend prototype, not a production-ready online store. Cart and wishlist data are stored in the visitor's browser with `localStorage`. There is no secure authentication, database, inventory control, order management, shipping integration, tax calculation or payment processing. Never collect real payment details with this demo checkout. A backend and a trusted payment provider must be integrated before taking orders.

Prices are sample USD values and must be replaced with approved commercial prices. Shipping, returns, contact and FAQ copy must be finalised before publication. External Google Fonts and Unsplash images require an internet connection.
