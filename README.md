# LiftFlow 🏋️
 
**Stronger, together.** LiftFlow is a full-stack fitness platform where athletes and coaches can plan training, manage nutrition, and track progress, on your own or with a coach.

Users create an account as an **athlete**, a **coach**, or **both**, and the experience adapts to the role they choose.

![LiftFlow screenshot](./public/imgs/homescreen.png)

## Demo
🔗 [Live Demo](https://liftflow-s78e.onrender.com/)

### 🤖 AI body fat analysis: three ways to see your body
Most people misjudge their own body. LiftFlow estimates body fat **three different ways** and combines them:

| Source | How it works | Weight |
| --- | --- | --- |
| 📏 Measurements | US Navy body fat formula (neck, waist, hips, height) | **50%** |
| 🤖 AI photo analysis | Front photo uploaded to Cloudinary and analyzed by a vision model through OpenRouter | **30%** |
| 🧠 Self-estimate | The athlete's own perception | **20%** |

- The final value is a **weighted average**. If a source is missing, it's normalized by the weights actually used, so the result stays in a realistic range.
- The starting summary compares how athletes **see** themselves with what the **data** says, and splits bodyweight into **lean mass** and **fat mass**.
- **The AI never breaks the flow:** the AI call is isolated in its own `try/catch`, its JSON response is validated before saving, and the check-in is saved even if the AI fails.

### 📋 Onboarding that drives the plan
Every step feeds the plan engine: **Account → Background → Goals → Availability → Starting Point → Nutrition → Review**.

| Onboarding data | What it calculates |
| --- | --- |
| Body fat (3 sources) | Lean mass vs. fat mass → body-composition-based BMR |
| Training days + daily activity | Activity multiplier → TDEE |
| Goal + experience level | Calorie adjustment: −20% to lose fat, +10% (beginner) / +5% to build muscle |
| Competition + date | Contest prep timeline, estimated stage weight, and warnings if the weekly pace is unrealistic |
| Meals per day + tracking style | Macros in grams or portions, split by meal |
| Available days | Training split: Full Body, Upper/Lower, or Push/Pull/Legs |

Protein targets are based on sports nutrition research (Helms et al., 2014), using **lean mass** during contest prep.

### 🍽️ Nutrition tracking
- Daily food log by date, with totals vs. targets for calories, protein, carbs and fat
- Food search with the **FatSecret API**, with serving sizes and grams
- **Fallback search in MongoDB:** if FatSecret is down or finds nothing, LiftFlow searches foods athletes have already logged
- **Saved meals:** save a full meal and log it again on another day with one click
- Meal plan view with macros per meal

### 🧭 Coaching Hub
- Coaches matched by priority: **same zip code → same city (same country) → online coaches**
- Keyless Google Maps embed of the athlete's area, plus a "View on map" link for each coach
- Coach profile form with photo, bio, specialties, location, and in-person/online options

### 🔐 Accounts and security
- Passport (local strategy), bcrypt-hashed passwords, and sessions stored in MongoDB
- Server-side validation and role-based experience (athlete, coach, or both)
- **API keys never reach the browser:** the frontend calls Express routes, and the server talks to FatSecret and OpenRouter using environment variables
- Ownership checks on every query, so athletes only access their own data
- Output escaping in EJS and `textContent` in client-side JavaScript

## 🛠️ Technologies Used
**Front end**
- EJS templates with partials
- Tailwind CSS and custom CSS
- Vanilla JavaScript (fetch, AbortController for live search)

**Back end**
- Node.js and Express (MVC pattern)
- MongoDB Atlas with Mongoose (sub-schemas, conditional validation, partial unique indexes)
- Passport, bcrypt, express-session, connect-mongo, validator, connect-flash, morgan
- Multer and Cloudinary for image uploads

**APIs**
- OpenRouter (vision model for body fat estimation)
- FatSecret Platform API (OAuth 2.0 food database)
- Google Maps embed (no key required)

**Deployment**
- Render

## Getting Started
 
### Prerequisites
- Node.js 24
- A MongoDB Atlas cluster
- A Cloudinary account
- A FatSecret Platform API account (add your server's IP address to the allowed IP list)
- An OpenRouter API key

### Environment variables
Create a `.env` file in the root of the project (never commit it):
```
PORT=2121
DB_STRING=your_mongodb_connection_string

# Cloudinary
CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret

# FatSecret
FATSECRET_CLIENT_ID=your_fatsecret_client_id
FATSECRET_CLIENT_SECRET=your_fatsecret_client_secret

# OpenRouter
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=your_vision_model_id
```
### Run the app
```bash
pm install
npm start
``` 
Then open `http://localhost:2121` in your browser

## User Roles
| Role | Description |
| --- | --- |
| `athlete` | Plans workouts, manages nutrition, and tracks progress |
| `coach` | Guides athletes, builds plans, and manages their practice |
| `both` | Has access to both athlete and coach features |
 
## What I Learned
- Building a full-stack app with Express, EJS, and MongoDB, following the MVC pattern
- Implementing authentication with Passport and protecting passwords with bcrypt
- Integrating an AI vision model and treating its response as untrusted input: parsing, validating, and isolating failures so the app keeps working
- Turning user input into real calculations: BMR from lean mass, activity multipliers, calorie adjustments, macros, and meal splits
- Combining multiple estimates with a normalized weighted average
- Working with OAuth 2.0 (client credentials) and caching access tokens for the FatSecret API
- Designing fallbacks so an external API failure doesn't break the user experience
- Modeling data with Mongoose sub-schemas, conditional validation, and versioned plans with a partial unique index
- Making trade-offs: replacing paid geocoding APIs with database matching and a keyless map embed
- Debugging deployment differences between local and Render (IP allowlists, environment variables, case-sensitive file paths)