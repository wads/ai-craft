# AI Craft

AI-powered component generator with natural language editing and live preview.

## Overview

AI Craft is a development tool that allows you to generate and edit UI components using natural language. It features a live preview, virtual file system, and intelligent code editing powered by Claude AI.

## Key Features

- 🤖 **AI-Powered Generation**: Generate React/Next.js components using natural language
- 🔄 **Real-time Preview**: See your components render instantly in an isolated preview
- 💾 **Virtual File System**: In-memory file management with persistence
- ✏️ **Natural Language Editing**: Modify components by describing what you want
- 📝 **Code & Preview Tabs**: View and edit code with syntax highlighting
- 🎨 **Framework Agnostic**: Currently supports React/Next.js, designed for future framework expansion

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **AI**: Anthropic Claude API (Sonnet 4.5), Vercel AI SDK
- **Styling**: Tailwind CSS
- **Code Display**: React Syntax Highlighter (Prism)
- **Code Transformation**: Babel Standalone

## Getting Started

### Prerequisites

- Node.js 18+
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd ai-craft
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Generate a component**: Type a natural language description like "Create a blue button component"
2. **Edit components**: Request changes like "Change the button color to red" or "Add a submit label"
3. **Preview**: View your component in real-time in the Preview tab
4. **View code**: Check the generated code in the Code tab

### Tips for Best Results

- Always specify the file name when editing: "Edit Button.tsx to add a submit label"
- Be specific about what you want to change
- The AI will create clean, production-ready component code

## Architecture

### Core Components

- **Virtual File System (VFS)**: In-memory file storage with serialization
- **FileSystemContext**: React Context for global file state management
- **Preview Panel**: Live component preview with Babel transformation
- **Code Panel**: File tree and syntax-highlighted code viewer
- **AI Tools**: fileManager and strReplace for AI-powered file operations

### How It Works

1. User sends a natural language request via chat
2. Claude AI generates appropriate tool calls (fileManager or strReplace)
3. Server executes tools on server-side VFS
4. Client mirrors operations on client-side VFS via `onToolCall`
5. `refreshTrigger` updates, causing UI to re-render with latest content
6. Preview regenerates with updated component code

## Development

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
ai-craft/
├── app/                    # Next.js app directory
│   ├── api/chat/          # Chat API endpoint
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── chat/             # Chat interface
│   ├── code/             # Code viewer and file tree
│   ├── preview/          # Live preview panel
│   └── layout/           # Layout components
├── lib/                  # Core libraries
│   ├── ai/               # AI client and tools
│   ├── contexts/         # React contexts
│   └── fs/               # Virtual file system
└── tests/                # Unit tests
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [Anthropic Claude](https://www.anthropic.com/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)

---

**Co-Authored-By**: Claude Sonnet 4.5
