# Search Tool (LangChain + Next.js)

An AI search assistant. You ask a question and the app either answers it directly with an LLM or searches the web, reads the top pages, and gives back a summarized answer with source links.

> **Status: work in progress.** The search pipeline in `agent/src` is partly built. The Express server (`agent/src/index.ts`) and the search UI (`client/src/app/page.tsx`) are still empty starters. See [Project status](#project-status).

## What it does

Every question goes through a pipeline built with LangChain runnables:

1. **Route.** `routeStrategy` decides whether the question needs fresh information from the web or can be answered directly:
   - **`web`:** questions that mention recent dates or years, news, rankings, comparisons, prices, stocks or weather, and any question longer than 70 characters.
   - **`direct`:** everything else, which the LLM answers on its own.
2. **Search.** For `web` questions, `webSearch` calls the [Tavily](https://tavily.com) search API and returns up to 5 results (title, URL, snippet), checked with Zod.
3. **Open pages.** `openUrl` fetches each result page, removes navigation, headers, footers, scripts and styles, converts the HTML to plain text, and keeps the first 8,000 characters.
4. **Summarize.** `summarize` sends the page text to the chosen LLM and asks for a short, factual summary that's easy to follow.
5. **Fall back.** Pages are processed in parallel with `Promise.allSettled`. If every page fails to load, the pipeline uses the search snippets instead.

The final result is meant to look like this:

```ts
{ answer: string; sources: string[]; mode: "web" | "direct" }
```

### Switching the LLM provider

One setting, `MODEL_PROVIDER`, picks which provider the app uses:

| Provider | Default model |
|---|---|
| `gemini` (default) | `gemini-2.5-flash` |
| `openai` | `gpt-4o-mini` |
| `groq` | `llama-3.3-70b-versatile` |

## Technologies

**Agent (backend), in `agent/`**
- Node.js + TypeScript, run with [`tsx`](https://github.com/privatenumber/tsx) in watch mode
- [LangChain.js](https://js.langchain.com): `@langchain/core` runnables plus the OpenAI, Google GenAI and Groq integrations
- [Tavily](https://tavily.com) search API
- [Zod](https://zod.dev) to check environment variables and data passed between steps
- `html-to-text` to extract readable text from web pages
- Express + CORS for the API server (not built yet)
- `dotenv` for environment variables

**Client (frontend), in `client/`**
- [Next.js 16](https://nextjs.org) (App Router) + React 19
- Tailwind CSS v4
- [shadcn/ui](https://ui.shadcn.com) components (Button, Card, Input, Separator, Textarea) built on Radix UI
- `lucide-react` icons

## Project structure

```
.
├── agent/                     # Backend: LangChain search pipeline
│   └── src/
│       ├── index.ts           # Server entry point (empty for now)
│       ├── search_tool/
│       │   ├── routeStrategy.ts   # Chooses web or direct
│       │   ├── webPipeline.ts     # Search → open pages → summarize
│       │   └── types.ts           # Shared result shape
│       ├── shared/
│       │   ├── env.ts         # Environment variables, checked with Zod
│       │   └── models.ts      # Picks the chat model (OpenAI / Gemini / Groq)
│       └── utils/
│           ├── webSearch.ts   # Tavily search
│           ├── openUrls.ts    # Fetches a page and converts it to text
│           ├── summarize.ts   # Summarizes text with the LLM
│           └── schemas.ts     # Zod schemas
└── client/                    # Frontend: Next.js app
    └── src/
        ├── app/               # Layout, page, global styles
        ├── components/ui/     # shadcn/ui components
        └── lib/               # API URL config, utils
```

## How to run it

### Prerequisites

- Node.js 20 or newer, and npm
- A [Tavily API key](https://app.tavily.com)
- An API key for at least one LLM provider: [Google AI Studio](https://aistudio.google.com/apikey) (Gemini), [OpenAI](https://platform.openai.com/api-keys) or [Groq](https://console.groq.com/keys)

### 1. Install dependencies

```bash
cd agent && npm install
cd ../client && npm install
```

### 2. Set up environment variables

Create `agent/.env`:

```env
PORT=5000
ALLOWED_ORIGIN=http://localhost:3000

# Which LLM to use: gemini | openai | groq
MODEL_PROVIDER=gemini

# Fill in the key for the provider you picked
GOOGLE_API_KEY=your-google-key
OPENAI_API_KEY=your-openai-key
GROQ_API_KEY=your-groq-key

# Optional: override the default models
# GEMINI_MODEL=gemini-2.5-flash
# OPENAI_MODEL=gpt-4o-mini
# GROQ_MODEL=llama-3.3-70b-versatile

SEARCH_PROVIDER=tavily
TAVILY_API_KEY=your-tavily-key
```

Create `client/.env`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Both `.env` files are listed in `.gitignore`, so they are never committed.

### 3. Start the agent (backend)

```bash
cd agent
npm run dev
```

This runs `tsx watch src/index.ts`, which restarts every time you save a file.

### 4. Start the client (frontend)

In a second terminal:

```bash
cd client
npm run dev
```

Then open http://localhost:3000.

For a production build of the client, run `npm run build` and then `npm start`.

## Project status

| Part | Status |
|---|---|
| Environment config and model selection | Done |
| Route strategy (web or direct) | Done |
| Tavily web search | Done |
| Page fetching and HTML-to-text | Done |
| LLM summarization | Done |
| Web pipeline: search, then open and summarize | Done |
| Direct-answer path | To do |
| Combining summaries into a final answer with sources | To do |
| Express API server (`agent/src/index.ts`) | To do |
| Search UI (`client/src/app/page.tsx`) | To do |
