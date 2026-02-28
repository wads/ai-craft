# UIGen v2

AI-Powered UI Development Tool for prototype-driven specification development.

## Features

- **Existing Project Integration**: Load existing React/Next.js projects and understand design systems
- **AI-Driven UI Generation**: Generate components based on user stories using Claude AI
- **Implementation Guide Generation**: Automatically generate implementation guides from prototypes
- **Real-time Preview**: Live preview of generated components

## Tech Stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Prisma + SQLite
- Anthropic Claude AI
- Vercel AI SDK

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm run setup
   ```
3. (Optional) Add your Anthropic API key to `.env`:
   ```
   ANTHROPIC_API_KEY=your-api-key-here
   ```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
uigen-v2/
├── app/                    # Next.js App Router
├── components/             # UI Components
├── lib/                    # Core Logic
│   ├── scanner/            # Project Scanner
│   ├── ai/                 # AI Integration
│   ├── fs/                 # Virtual File System
│   ├── guide/              # Implementation Guide Generator
│   └── ...
├── types/                  # Type Definitions
└── prisma/                 # Database
```

## License

Private
