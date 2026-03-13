# InsightForge - AI Research Intelligence Platform

InsightForge is a hackathon-winning, premium SaaS web application designed for modern scientific discovery. It features a fully interactive 3D knowledge graph, an AI research assistant, and a highly visual Framer Motion-powered dashboard.

## Tech Stack
- **Frontend**: Next.js (App Router), React 18, TypeScript, TailwindCSS v4
- **3D Engine**: Three.js, React Three Fiber, Framer Motion
- **Data Viz**: D3.js (Timeline)
- **Backend**: Next.js API Routes (stubbed for OpenAI, GraphQL, WebSockets)
- **State**: Zustand

## Setup Instructions

1. **Prerequisites**
   Ensure you have Node.js 18+ installed.

2. **Run the Development Server**
   ```bash
   cd insight-forge
   npm install
   npm run dev
   ```
   Navigate to [http://localhost:3000](http://localhost:3000)

## Features Included in this Repository

- **Landing Page**: A full cinematic landing page (`src/app/page.tsx`) with a 3D animated Hero background that is interactive to cursor hovers. Scroll interactions built with Framer Motion.
- **3D Knowledge Graph**: The Hero section contains an interactive web of nodes (`src/components/3d/KnowledgeGraph.tsx`) computing edge distances and clustering.
- **Research Dashboard**: A full glassmorphism UI dashboard (`src/app/dashboard/page.tsx`) with a collapsible sidebar.
- **D3.js Timeline**: Inside the dashboard sits a custom SVG timeline tracking research activity.
- **AI Streaming Assistant**: A fully stubbed OpenAI chat interface (`src/components/dashboard/AIAssistant.tsx`) showcasing text streaming and automated layout shifting.
- **Stubbed Backend APIs**: Demonstration endpoints for connecting WebSockets, GraphQL, and OpenAI.

## Extending for the Hackathon
To attach the real OpenAI SDK, open `src/app/api/ai/route.ts` and replace the mock stream generator with `openai.chat.completions.create` returning a standard Vercel AI SDK `StreamingTextResponse`.

---
*Built with React, Next.js, and Three.js.*
