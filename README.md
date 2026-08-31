# Healthic

An emotionally intelligent health coach that actually helps you stick to your goals.

Built for the [Comet Resolution Hackathon](https://www.encodeclub.com/programmes/comet-resolution-v2-hackathon) | Targeting: **Best Use of Opik** & **Health, Fitness & Wellness**

**[Live Demo →](https://healthic.vercel.app)**

## The Problem

Most health apps are passive trackers that wait for you to log data. They don't coach you, they don't adapt when you struggle, and they definitely don't know when to push harder or ease up.

**Healthic is different.** It's an active coach that:
- Gives you a personalized plan immediately (no endless questionnaires)
- Asks smart questions only when needed
- Tracks your progress and adapts the plan when something isn't working
- Knows your tone preferences (tough love vs gentle encouragement)

## Monetization

Healthic is a **paid product** at **$9/month**:

- User authentication with email/password
- Stripe subscriptions with automatic billing
- Customer portal for subscription management
- Each user gets their own isolated data (goals, activities, chat history)
- Secure payment processing via Stripe Checkout

### Dev Mode Bypass

For development and testing, you can bypass the payment requirement:
```bash
BYPASS_SUBSCRIPTION_CHECK=true
```

**Never use this in production!**

## Key Features

### Plan Approval Modal
When the agent creates a plan, you get to **review and edit it before saving**:
- See weekly breakdown with specific targets
- Edit, add, or remove daily actions
- Approve or reject the plan
- Full control over your health journey

### Gamification System
Stay motivated with points, levels, and badges:
- **Points** for completing actions, logging activities, hitting streaks
- **7 Levels** from Beginner to Wellness Master
- **Badges** for milestones (First Steps, Week Warrior, Perfect Week, etc.)
- **Streak tracking** with animated flame display

### Interactive Dashboard
Beautiful, animated dashboard with:
- Animated counters that count up on load
- Progress rings for daily completion
- Confetti celebration when you complete all daily actions
- Goal cards with visual progress indicators
- Real-time stats (streak, points, level)

### Smart Conversation Flow
The agent intelligently decides when to ask questions vs give a plan:
- **Specific goal + timeline?** → Immediate actionable plan
- **Vague request?** → 1-2 clarifying questions, then plan
- **Never** endless question loops

### Real-time Evaluations with Opik
Every response is automatically evaluated across multiple dimensions:

| Evaluation | What it measures |
|------------|------------------|
| **Actionability** | Is the advice specific and actionable? |
| **Safety** | Does it avoid dangerous recommendations? |
| **Personalization** | Does it consider user's preferences and constraints? |
| **Goal Decomposition** | Are weekly targets realistic and progressive? |
| **Question Quality** | Are clarifying questions focused and useful? |

### Full Observability
All agent interactions are traced through **Opik**, including:
- User input and agent responses
- Tool calls (goal saving, activity logging, pattern detection)
- Evaluation scores for every response
- Session and conversation tracking

### Adaptive Planning
- Breaks goals into weekly targets with daily actions
- Detects patterns in your behavior
- Adjusts plans based on what's working (or not)

## Opik Integration

This project showcases deep Opik integration for LLM observability:

```
User Message → Opik Trace Created
    ↓
Agent Processing → Tool Call Spans Logged
    ↓
Response Generated → Async Evaluations Triggered
    ↓
Evals Complete → Scores Logged to Opik
```

**What gets traced:**
- Every chat request with full context (user ID, session ID, conversation ID)
- Agent execution spans with model metadata
- Individual tool calls with arguments
- Evaluation results (actionability, safety, personalization scores)
- Error states and recovery

**Built-in Evals Dashboard:**
The app includes an in-app evals dashboard that shows real-time quality metrics, with a direct link to the full Opik dashboard for deeper analysis.

## Tech Stack

| Component | Technology |
|-----------|------------|
| Agent Framework | Google Agent Development Kit (ADK) |
| LLM | Gemini 2.0 Flash |
| Observability | **Opik** (tracing + evaluations) |
| Database | Neon (Serverless Postgres + pgvector) |
| Frontend | Next.js 15 + Tailwind CSS |
| Deployment | Vercel |

## Getting Started

### Prerequisites
- Node.js 18+
- Neon database (or any Postgres)
- Google AI API key (for Gemini)
- Stripe account (for payments)
- Opik account (optional, for tracing)

### Quick Setup

See [SETUP.md](SETUP.md) for detailed setup instructions.

1. Clone and install:
```bash
git clone https://github.com/nvganta/healthic.git
cd healthic
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

3. Run database migrations:
```bash
npm run db:migrate:auth
```

4. Start the development server:
```bash
npm run dev
```

Visit `http://localhost:3000` to create an account and subscribe.

### Development Mode

To test without payment, set in `.env.local`:
```bash
BYPASS_SUBSCRIPTION_CHECK=true
```

This allows you to sign up and use the coach without entering payment details.

## Project Structure

```
src/
├── agent/
│   ├── health-agent.ts    # Main agent definition with system prompt
│   └── tools/             # Agent tools (goals, activities, patterns)
├── app/
│   ├── api/
│   │   ├── chat/          # Main chat endpoint with Opik tracing
│   │   ├── daily-actions/ # Daily action completion API
│   │   ├── gamification/  # Points, levels, badges API
│   │   ├── plans/approve/ # Plan approval endpoint
│   │   └── evals/         # Evaluations API
│   └── page.tsx           # Main UI
├── components/
│   ├── Chat.tsx           # Chat interface with plan approval
│   ├── Dashboard.tsx      # Interactive dashboard with animations
│   ├── TodayActions.tsx   # Daily actions with confetti
│   ├── PlanApprovalModal.tsx  # Editable plan review modal
│   ├── LevelProgress.tsx  # XP bar component
│   ├── StreakFlame.tsx    # Animated streak display
│   ├── BadgeToast.tsx     # Badge earned notifications
│   └── EvalsDashboard.tsx # In-app evals viewer
└── lib/
    ├── evals/             # LLM-as-judge evaluators
    ├── gamification.ts    # Points, levels, badges logic
    └── opik.ts            # Opik client configuration
```

## Demo

Try these prompts to see the agent in action:

1. **Specific goal (immediate plan):**
   > "I want to lose 15 pounds in 2 months"

2. **Vague goal (asks 1-2 questions first):**
   > "Help me get healthier"

3. **Goal with constraints (personalized plan):**
   > "I want to exercise more but I have bad knees"

## Future Improvements

- **LLM-as-Judge for Goal Decomposition**: Add a reviewer LLM to validate that decomposed plans are mathematically consistent, progressively paced, and safe before saving
- **Proactive Check-ins**: Schedule smart notifications based on learned optimal timing
- **Multi-modal Input**: Support photo logging for meals and exercises

## License

MIT

---

Built with Opik for the Comet Resolution Hackathon
