# Healthic Setup Guide

This guide will help you set up Healthic with authentication and Stripe payments.

## Prerequisites

- Node.js 18+
- Neon (or any Postgres) database
- Stripe account (free test mode available)
- Google AI API key
- Opik account (optional, for observability)

## Step 1: Clone and Install

```bash
git clone https://github.com/nvganta/healthic.git
cd healthic
npm install
```

## Step 2: Database Setup

### 2.1 Create Neon Database

1. Go to [Neon Console](https://console.neon.tech)
2. Create a new project
3. Copy the connection string

### 2.2 Run Migrations

```bash
# Set your DATABASE_URL first
export DATABASE_URL="your_neon_connection_string"

# Run the main schema
psql $DATABASE_URL -f src/db/schema.sql

# Run the auth/subscription migration
npm run db:migrate:auth
```

## Step 3: Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```bash
# Database
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require

# Google AI
GOOGLE_GENAI_API_KEY=your_gemini_api_key

# Opik (optional)
OPIK_API_KEY=your_opik_api_key
OPIK_WORKSPACE=your_opik_workspace

# Auth (generate: openssl rand -base64 32)
BETTER_AUTH_SECRET=your_random_secret_key_here

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Stripe (see Stripe Setup below)
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_MONTHLY=price_...

# Dev/Test Mode (set to 'true' to skip payment requirement)
BYPASS_SUBSCRIPTION_CHECK=false
```

## Step 4: Stripe Setup

### 4.1 Get API Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Switch to **Test Mode** (toggle in top right)
3. Go to **Developers → API Keys**
4. Copy:
   - **Publishable key** → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key** → `STRIPE_SECRET_KEY`

### 4.2 Create Monthly Product

1. Go to **Products → Add Product**
2. Set:
   - **Name**: Healthic Monthly
   - **Pricing model**: Recurring
   - **Price**: $9.00 USD
   - **Billing period**: Monthly
3. Click **Save product**
4. Copy the **Price ID** (starts with `price_`) → `STRIPE_PRICE_ID_MONTHLY`

### 4.3 Set Up Webhook (for production)

For local development, webhooks are optional (you can manually update subscription status in the database).

For production:

1. Go to **Developers → Webhooks → Add endpoint**
2. Set:
   - **Endpoint URL**: `https://your-domain.com/api/stripe/webhook`
   - **Select events**:
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
3. Click **Add endpoint**
4. Copy the **Signing secret** (starts with `whsec_`) → `STRIPE_WEBHOOK_SECRET`

## Step 5: Run the App

```bash
npm run dev
```

Visit http://localhost:3000

## Testing

### Testing Without Payment (Dev Mode)

Set in `.env.local`:
```bash
BYPASS_SUBSCRIPTION_CHECK=true
```

Now you can:
1. Sign up at `/signup`
2. Go directly to home (no payment required)
3. Use the coach freely

### Testing With Stripe (Test Mode)

Use test credit cards:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

Expiry: Any future date  
CVC: Any 3 digits  
ZIP: Any 5 digits

## Deployment to Vercel

### 1. Deploy via Vercel CLI or GitHub Integration

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### 2. Add Environment Variables

Go to your Vercel project → Settings → Environment Variables

Add all variables from `.env.local` (except `BYPASS_SUBSCRIPTION_CHECK` in production!)

### 3. Update Stripe Webhook

Update your webhook endpoint URL in Stripe Dashboard:
```
https://your-vercel-app.vercel.app/api/stripe/webhook
```

### 4. Run Database Migration

Connect to your Neon database and run:
```bash
npm run db:migrate:auth
```

## Troubleshooting

### "Unauthorized" errors
- Check `BETTER_AUTH_SECRET` is set
- Clear browser cookies and sign in again
- Check database connection

### "Subscription required" errors
- Check subscription status in database: `SELECT * FROM users WHERE auth_user_id = '...'`
- Verify webhook is receiving events (Stripe Dashboard → Webhooks → Events)
- Set `BYPASS_SUBSCRIPTION_CHECK=true` for testing

### Stripe checkout not working
- Verify `STRIPE_PRICE_ID_MONTHLY` is correct
- Check browser console for errors
- Ensure Stripe keys are in correct mode (both test or both live)

### Database connection issues
- Check `DATABASE_URL` format: `postgresql://user:pass@host/db?sslmode=require`
- Verify Neon project is not paused
- Test connection: `psql $DATABASE_URL -c "SELECT 1"`

## Going Live

When ready for production:

1. **Stripe**: Switch from Test Mode to Live Mode
   - Get new API keys (live mode)
   - Create live product and price
   - Set up live webhook
   
2. **Environment**:
   - Remove or set `BYPASS_SUBSCRIPTION_CHECK=false`
   - Update all Stripe keys to live versions
   - Set `NEXT_PUBLIC_APP_URL` to production domain

3. **Stripe Account**:
   - Complete Stripe onboarding (business details, bank account)
   - Enable payment methods
   - Set up tax settings if needed

4. **Legal** (recommended):
   - Add Terms of Service
   - Add Privacy Policy
   - Add Refund Policy
   - Update disclaimer if needed

## Support

For issues or questions:
- GitHub Issues: https://github.com/nvganta/healthic/issues
- Stripe Docs: https://stripe.com/docs
- Better Auth Docs: https://better-auth.com/docs
