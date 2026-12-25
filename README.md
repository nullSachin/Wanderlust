# WanderLust

WanderLust is a full-stack travel stay platform. People can discover places to stay, host their own listings with photos, save favourites, leave star-rated reviews, see every place on an interactive map, and make demo bookings with a simulated checkout.

**Live demo:** https://wanderlust-vf2g.onrender.com
**Repository:** https://github.com/nullSachin/Wanderlust

> **Please note:** WanderLust is a portfolio project built for learning. Listings and reviews are sample content, and payments are a **demo**. No real money is charged and no real bookings are made. The live site runs on a free hosting plan, so the first visit after a quiet period can take about a minute to wake up.

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Architecture](#architecture)
4. [Project structure](#project-structure)
5. [Database models](#database-models)
6. [Routes](#routes)
7. [Authentication and accounts](#authentication-and-accounts)
8. [Booking and demo payment flow](#booking-and-demo-payment-flow)
9. [Design system](#design-system)
10. [Security](#security)
11. [Getting started](#getting-started)
12. [Environment variables](#environment-variables)
13. [Seeding sample data](#seeding-sample-data)
14. [Helper scripts](#helper-scripts)
15. [Deployment (Render)](#deployment-render)
16. [Challenges and fixes](#challenges-and-fixes)
17. [Known limitations](#known-limitations)
18. [Roadmap](#roadmap)
19. [Author](#author)

---

## Features

### Stays and listings
- Browse all stays on the home page, with sections such as destinations, popular homes by country and all stays.
- Filter by category: Trending, Rooms, Iconic cities, Mountains, Castles, Amazing pools, Camping, Farms, Arctic, Domes and Boats. "Trending" is calculated automatically from hearts plus reviews.
- Search by place: every word you type must match the title, location or country.
- Listing details page with a photo gallery and thumbnails, the owner's name and `@username`, the price per night in rupees, a description, and an interactive map.
- Create a listing with 1 to 5 photos, a category, location, country and price. Photos are uploaded with Multer and stored on Cloudinary.
- The location text is turned into coordinates with the Mapbox Geocoding API and saved as a GeoJSON point. Unknown locations are refused, and the uploaded photos are cleaned up.
- Edit a listing, add or remove photos (the server enforces 1 to 5 photos), and the map position is recalculated when the location changes.
- Delete a listing. Its photos, reviews and favourite entries are removed with it.
- A "Display total after taxes" switch on listing cards shows the +18% GST note.

### Reviews
- 1 to 5 star ratings with comments, shown with the reviewer's name and photo.
- Owners cannot review their own listing, and only the author of a review can delete it.
- The review list scrolls inside its box when there are many reviews.

### Favourites
- Heart a listing from any card, and see all hearted stays on the Favourites page.

### Bookings (demo)
- A "Reserve this place" card on every listing page (not shown to the owner) with check-in, check-out and guests.
- A live price summary: price x nights, a 10% service fee, and the total.
- A checkout page with a demo payment method choice (UPI, Card, Net banking, Wallet) and a "Processing..." step.
- A "Booking confirmed" page with a reference number.
- A **My bookings** page with upcoming and past bookings.
- The server calculates all prices, so the browser cannot change them. It also refuses past dates, stays longer than 30 nights, invalid guest numbers and dates that are already booked.

### Accounts
- Sign up with a strong-password checklist, and log in with username or email.
- Email verification (a link valid for 24 hours, with a resend cooldown). Unverified users can log in, but cannot host or review.
- Forgot password and reset by email (a link valid for 1 hour).
- Edit profile: first and last name, profile photo (face-cropped by Cloudinary), verification status, and account deletion.
- My listings page for managing your own stays.
- Optional Google and Facebook sign-in code, currently paused (see [Authentication](#authentication-and-accounts)).

### Interface
- Responsive layout for phones, tablets and laptops.
- Light and dark mode with a toggle in the navbar. The choice is saved in the browser.
- A custom logo, favicon and share image.
- A themed confirmation pop-up for every delete button (listings and reviews), instead of the browser's plain pop-up. It shows the listing name.
- Flash messages (toasts) for success and error feedback, for example after logging in or creating a listing.
- An Experiences page, a searchable Help Centre, and information pages: About, How it works, Safety, Cancellation, Contact, Sitemap, Privacy and Terms.
- A friendly error page for unknown URLs.

### Code quality
- Server-side validation with Joi for listings, reviews and sign-up, plus Bootstrap validation in the browser.
- A custom `ExpressError` class, a `wrapAsync` helper for async routes, a 404 handler and an error handler that hides technical details in production.
- Persistent sessions stored in MongoDB with connect-mongo and a 7-day cookie.

---

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | HTML, CSS, JavaScript, EJS, ejs-mate (layouts), Bootstrap 5, Font Awesome, Plus Jakarta Sans font |
| Backend | Node.js 20, Express 4 |
| Database | MongoDB Atlas, Mongoose |
| Auth and sessions | Passport.js, passport-local, passport-local-mongoose, express-session, connect-mongo, connect-flash |
| Social login (optional) | passport-google-oauth20, passport-facebook |
| Files and maps | Multer, Cloudinary, Mapbox (Geocoding API and Mapbox GL JS) |
| Email | Brevo HTTPS API |
| Validation | Joi |
| Other | method-override, dotenv, sharp (scripts only) |
| Hosting | Render (auto-deploy from GitHub) |

---

## Architecture

The project follows the MVC pattern, with routes and controllers kept separate from `app.js`.

```text
Request -> Routes -> Middleware -> Controllers -> Models -> MongoDB
                                        |
                                        v
                                  Views (EJS) -> Response
```

1. A request arrives and the session is loaded from MongoDB.
2. Passport restores the logged-in user.
3. Shared values (`currUser`, flash messages, `needsVerification`, `isHome`) are made available to every view.
4. The router runs access checks (`isLoggedIn`, `isVerifiedUser`, `isOwner`, `isNotOwner`, `isReviewAuthor`) and Joi validation.
5. The controller reads or writes data with Mongoose.
6. The controller renders an EJS page, or redirects with a flash message.
7. Unknown URLs go to the 404 handler, then to the final error handler.

---

## Project structure

```text
WanderLust/
├── app.js                  # App setup, middleware order, routes, error handling
├── cloudConfig.js          # Cloudinary and multer storage
├── middleware.js           # Access checks and Joi validators
├── schema.js               # Joi schemas
├── controllers/            # account, bookings, listings, pages, reviews, users
├── models/                 # booking, listing, review, user
├── routes/                 # booking, listing, pages, review, user
├── utils/                  # ExpressError, wrapAsync, categories, email, helpTopics,
│                           # passwordReset, passwordRules, verification, social
├── views/
│   ├── layouts/            # boilerplate.ejs
│   ├── includes/           # navbar, footer, flash, listing-card, avatar, logo-mark,
│   │                       # home-intro, confirm-dialog
│   ├── listings/           # index, new, edit, show, search
│   ├── bookings/           # checkout, confirmed, trips (the My bookings page)
│   ├── users/              # login, signup, profile, forgot, reset, resend, verify-notice
│   ├── account/            # mylistings, favourites
│   ├── pages/              # about, how-it-works, sitemap, safety, cancellation,
│   │                       # contact, privacy, terms
│   ├── experiences/, help/
│   └── error.ejs
├── public/
│   ├── css/                # style.css, rating.css, booking.css
│   ├── js/                 # favourites.js, map.js, script.js
│   └── images/logo/        # logo files and share image
├── scripts/                # helper scripts
├── seed/                   # sample listing data
└── brand/                  # logo originals (not served by the site)
```

---

## Database models

**User:** `email` (unique), `username` and password hash (passport-local-mongoose), `firstName`, `lastName`, `avatar {url, filename}`, `isVerified`, hashed verification and reset tokens with expiry and sent-at times, `favourites` (list of listings), and optional `googleId` and `facebookId`. A virtual `displayName` shows the full name, or the username if there is no name.

**Listing:** `title`, `description`, `category`, `images` (1 to 5, plus a legacy single `image`), `price`, `location`, `country`, `reviews`, `owner`, and `geometry` (a GeoJSON point). Virtuals `photos`, `cover`, `card` and `hero` give resized Cloudinary images. Deleting a listing also deletes its reviews.

**Review:** `rating`, `comment` and `author`.

**Booking:** `listing`, `guest`, `checkIn`, `checkOut`, `guests`, `nights`, `pricePerNight`, `subtotal`, `serviceFee`, `total`, `paymentMethod`, `status` (`pending`, `paid` or `failed`) and `simulated` (true while payments are a demo). Timestamps are added automatically.

**Sessions** are stored in the `sessions_new` collection.

---

## Routes

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| GET | `/` | Public | Home page (same stays as `/listings`, plus an intro card for visitors) |
| GET | `/listings` | Public | All listings, or `?category=<slug>` |
| GET | `/listings/search?q=` | Public | Search by place |
| GET | `/listings/new` | Verified user | New listing form |
| POST | `/listings` | Verified user | Create a listing (photo upload and geocoding) |
| GET | `/listings/:id` | Public | Details, reviews, map and Reserve card |
| GET | `/listings/:id/edit` | Owner | Edit form |
| PUT | `/listings/:id` | Owner | Update (location is geocoded again) |
| DELETE | `/listings/:id` | Owner | Delete a listing |
| POST | `/listings/:id/favourite` | Logged in | Add or remove a favourite |
| POST | `/listings/:id/reviews` | Verified, not the owner | Add a review |
| DELETE | `/listings/:id/reviews/:reviewId` | Review author | Delete a review |
| GET | `/listings/:id/checkout` | Verified user | Checkout page |
| POST | `/listings/:id/book` | Verified user | Create a demo booking |
| GET | `/listings/:id/booked/:bookingId` | Booking guest | Booking confirmed page |
| GET | `/trips` | Logged in | The **My bookings** page |
| GET, POST | `/signup` | Public | Create an account |
| GET, POST | `/login` | Public | Log in |
| GET | `/logout` | Logged in | Log out |
| GET | `/verify-email/:token` | Public | Verify an email address |
| GET, POST | `/forgot-password`, `/reset-password/:token` | Public | Reset a password |
| GET | `/mylistings`, `/favourites` | Logged in | Your listings and favourites |
| GET, PUT, DELETE | `/profile` | Logged in | View, update or delete your account |
| GET | `/experiences`, `/help`, `/safety`, `/cancellation`, `/contact`, `/about`, `/how-it-works`, `/sitemap`, `/privacy`, `/terms` | Public | Information pages |

Optional social login routes (paused): `/auth/google`, `/auth/google/callback`, `/auth/facebook`, `/auth/facebook/callback`.

---

## Authentication and accounts

- **Passwords:** 8 to 64 characters with lowercase, uppercase, a digit and a special character. Passwords are salted and hashed by passport-local-mongoose.
- **Login:** by username or email.
- **Authorization:** only the owner of a listing can edit or delete it, and only the author of a review can delete it. Protected pages send the user to the login page and back.
- **Email verification:** a random token is stored only as a hash and expires after 24 hours. Resending has a 60-second cooldown.
- **Password reset:** the same token approach, valid for 1 hour. The message is the same whether or not the email exists, so nobody can find out which emails are registered.
- **Account deletion:** the user types their username and password, and the account is removed together with its listings, photos, reviews, favourites and avatar.
- **Google and Facebook login:** the code is included (`utils/social.js`), and a logged-in user can link an account from Edit profile. It only asks for the basic profile and email. This feature is paused while the verification with Google and Meta is not finished, and it needs your own keys to work.

---

## Booking and demo payment flow

1. On a listing page (not your own), choose check-in, check-out and guests. The total updates live.
2. Click **Reserve**. The server recalculates the price and opens the checkout page.
3. Choose a demo payment method and click **Confirm and pay**. A "Processing..." step runs for a moment.
4. The booking is saved and the **Booking confirmed** page shows a reference number.
5. Open **My bookings** in the profile menu to see upcoming and past bookings.

Rules enforced on the server: logged-in and verified users only, no booking of your own listing, no past dates, check-out after check-in, at most 30 nights, 1 to 16 guests, and no overlapping paid bookings for the same listing.

The payment step is a simulation. There is no payment gateway, so no card or bank details are collected.

---

## Design system

- **Font:** Plus Jakarta Sans.
- **Brand colour:** `#ff385c`, with a deeper red on primary buttons for contrast.
- **Dark mode:** set by `data-theme="dark"` on the page. The theme is applied before the page paints, so there is no flash. It follows the system setting until the user chooses.
- **Shapes:** pill buttons, rounded cards and inputs, soft shadows.
- **Components:** floating-label inputs, pill and standard buttons, toasts, themed dialogs, empty states, a photo upload grid, a gallery with thumbnails, review cards, and a restyled Mapbox pop-up.
- **CSS naming:** `wl-` (shared UI and navbar), `auth-`, `form-`, `show-`, `info-`, `help-`, `cat-`, `photo-`, `review-` and so on.
- **Navbar:** logo with the name, centred tabs on laptops, icon buttons (search, favourites, theme), and an avatar menu (My listings, My bookings, Edit profile, Log out). On small screens the tabs move into the menu.

---

## Security

Implemented:
- Hashed passwords, and hashed one-time tokens with an expiry.
- An `httpOnly` session cookie, with sessions stored in MongoDB.
- Joi validation on user input.
- Upload limits: images only, up to 5 files and 5 MB each.
- Owner and author checks on edit and delete routes.
- Server-side price calculation and date checks for bookings.
- Escaped regular expressions in search.
- Production error messages that hide technical details.
- Secrets live in environment variables. `.env` is kept out of Git, and password hashes are never logged.

Not done yet (see the roadmap): rate limiting, `helmet` security headers, CSRF protection, and a separate development database.

---

## Getting started

### Prerequisites

- Node.js 20
- Git
- A MongoDB Atlas cluster (or a local MongoDB)
- A Cloudinary account
- A Mapbox account and access token
- A Brevo account and API key (for verification and reset emails)

### Installation

```bash
git clone https://github.com/nullSachin/Wanderlust.git
cd Wanderlust
npm install
```

### Run the app

Create the `.env` file (next section), then:

```bash
npm start
```

Open `http://localhost:8080`. During development you can use `nodemon app.js` for automatic restarts.

---

## Environment variables

Create a `.env` file in the project root. **Never commit this file.**

```text
ATLASDB_URL=your_mongodb_connection_string
SECRET=a_long_random_string
MAP_TOKEN=your_mapbox_access_token
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
BASE_URL=http://localhost:8080

# Optional (social login is paused)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
```

| Variable | Purpose |
| --- | --- |
| `ATLASDB_URL` | MongoDB connection string. For a local database use `mongodb://127.0.0.1:27017/wanderlust`. |
| `SECRET` | Signs the session cookie. Use a long random string. |
| `MAP_TOKEN` | Mapbox access token for geocoding and maps. |
| `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` | Cloudinary credentials for image uploads. |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` | Sending verification and reset emails. |
| `BASE_URL` | The site address, used in email links and share tags (no trailing slash). |
| `PORT` | Optional. The default is 8080. |
| `NODE_ENV` | Set to `production` on the hosting service. |

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Seeding sample data

The sample listings are in `seed/listings.js` (50 listings, 5 per category, with 8 host accounts). The script `scripts/seed-listings.js` adds them, and it needs the matching photos in a local `seed-images/` folder, which is not stored in the repository because of its size.

```bash
node scripts/seed-listings.js
```

Read the script first and check which database `ATLASDB_URL` points to, because seeding changes real data. Local and live versions use the same database unless you create a separate development database.

---

## Helper scripts

Run these from the project root with `node scripts/<name>.js`. Read each script before you run it, because some of them change or delete data.

| Script | What it does |
| --- | --- |
| `seed-listings.js` | Adds the sample listings from `seed/listings.js` |
| `check-categories.js`, `check-listings.js` | Checks category and listing data |
| `find-missing-listings.js` | Finds sample listings that are missing from the database |
| `update-locations.js` | Makes locations more precise and re-geocodes them (a dry run by default) |
| `mark-existing-verified.js` | Marks existing users as verified |
| `clear-listings.js`, `delete-all-listings.js` | Removes listings (destructive) |
| `shrink-images.js`, `avif-to-jpg.js` | Prepares photos for upload |
| `make-logo-sizes.js`, `make-transparent-icon.js` | Creates favicons and app icons from the logo |
| `export-source.js` | Builds one Markdown file with the project's source code |

---

## Deployment (Render)

| Setting | Value |
| --- | --- |
| Build command | `npm install` |
| Start command | `npm start` |
| Node version | Read from `engines` in `package.json` (20.14.0) |

- Add all the variables from the table above in Render's **Environment** settings, set `NODE_ENV=production`, and set `BASE_URL` to the live address.
- In MongoDB Atlas, allow Render to connect under **Network Access**.
- The server listens on `process.env.PORT`, which Render provides.
- Render deploys automatically on every push to the `main` branch.
- Render's free plan blocks outgoing SMTP, so emails are sent through the Brevo HTTPS API instead.
- The free plan puts the service to sleep when it is idle, so the first request can be slow.

---

## Challenges and fixes

- **`ERR_HTTP_HEADERS_SENT`:** a controller redirected and then kept running. Fixed by returning after `res.redirect()`.
- **`geometry.type is required`:** every listing needs a GeoJSON point. The location is geocoded before saving, and the seed data is geocoded too.
- **Node 24 with MongoDB Atlas:** Node 24 caused `querySrv ECONNREFUSED` and TLS errors on Windows. Fixed by moving to Node 20.14.0 and pinning it in `engines`.
- **Express 5 and ejs-mate:** Express 5 broke the ejs-mate layouts, so Express is pinned to version 4.
- **Session store errors:** connect-mongo failed to read stored sessions (`"[object Object]" is not valid JSON`), which broke every page. Fixed by removing the session encryption option and using a fresh sessions collection.
- **Flash messages appearing one page late:** with a remote session store, the browser could follow a redirect before the session was saved. Fixed by saving the session before every redirect.
- **Map not updating after an edit:** the update route did not geocode again. It now recalculates the coordinates when the location changes.
- **Emails not sending on Render:** the free plan blocks SMTP. Fixed by using the Brevo HTTPS API.
- **Homepage cards squashed:** the navbar and the home page both used the same CSS class name (`.wl-row`). The navbar row was renamed to `.wl-navrow`.
- **Listing pages returning 500:** a view included a partial whose file name had a typo. Fixed by renaming it to `avatar.ejs`.
- **Secrets:** `.env` is kept out of Git, and password hashes are no longer logged.

---

## Known limitations

- Payments are simulated. There is no real payment gateway, no refunds and no cancellations yet.
- Guests cannot cancel a booking, and hosts cannot see incoming bookings yet.
- The free hosting plan causes slow first loads.
- Local and live versions may share one database unless you create a separate development database.
- Google and Facebook sign-in is paused, because the verification with those providers is not finished.
- There are no automated tests yet.
- Listings and reviews on the live site are sample content.

---

## Roadmap

- A real payment gateway in test mode (such as Razorpay), then refunds and a cancellation policy.
- Booking cancellation and a host view of incoming bookings.
- Finish Google and Facebook sign-in verification.
- A change-email flow with re-verification, and a "Report a listing" option.
- Advanced filters (price, guests, dates) and pagination.
- AI features: smart search, recommendations and help writing descriptions.
- Security hardening: `helmet`, rate limiting and CSRF protection.
- A separate development database, indexes, and automated tests.

---

## Author

**Sachin Kumar**

B.Tech Computer Science and Engineering student, interested in full-stack web development.

GitHub: [nullSachin](https://github.com/nullSachin)

---

Built as a learning project to practise full-stack development with Node.js, Express and MongoDB.