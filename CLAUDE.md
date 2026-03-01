# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI Craft is an AI-powered component generator that allows users to create and edit React/Next.js components using natural language. It features a Virtual File System (VFS), live preview with Babel transformation, and real-time synchronization between client and server.

## Development Commands

### Essential Commands
```bash
npm run dev          # Start development server with Turbopack
npm test             # Run all tests with Vitest
npm run build        # Build for production
npm run lint         # Run ESLint
```

### Database Commands
```bash
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run database migrations
npm run db:reset     # Reset database (destructive)
```

### Testing
```bash
npm test                              # Run all tests in watch mode
npm test -- --run                     # Run tests once
npm test tests/unit/fs/virtual-fs    # Run specific test file
```

## Core Architecture

### Virtual File System (VFS)

The VFS (`lib/fs/virtual-fs.ts`) is the backbone of the application:

- **In-memory storage**: Files stored in `Map<string, FileNode>`
- **Dual instances**: Server-side VFS (per request) and client-side VFS (React state)
- **Synchronization**: Client and server must stay in sync via serialize/deserialize
- **Key methods**:
  - `createFile(path, content)` - Create a new file
  - `updateFile(path, content)` - Update existing file
  - `readFile(path)` - Read file content
  - `getAllFiles()` - Returns `Map<string, string>` of all files
  - `serialize()` - Returns `Record<string, SerializedFileNode>`
  - `deserialize(data)` - Handles both string and SerializedFileNode formats

### FileSystemContext Pattern

Located in `lib/contexts/file-system-context.tsx`, this is critical for state management:

**The `refreshTrigger` Pattern:**
- Simple counter that increments when files change
- Components depend on `refreshTrigger` in `useMemo`/`useEffect`
- When counter changes, all dependent computations re-run
- **Critical**: Always include `refreshTrigger` in dependency arrays when reading from VFS

**Tool Call Mirroring:**
- Server executes AI tools on server-side VFS
- Client receives `onToolCall` callback with tool args
- Client mirrors the same operation on client-side VFS
- `handleToolCall()` processes `fileManager` and `strReplace` tools
- After mirroring, `triggerRefresh()` increments the counter

**Data Flow:**
1. User sends message → `useChat` sends `body: { files: fileSystem.serialize() }`
2. Server deserializes VFS, executes tools, returns response
3. Client receives `onToolCall`, executes `handleToolCall(toolCall)`
4. Client VFS updated, `refreshTrigger` incremented
5. All components with `refreshTrigger` dependency re-render

### AI Integration

**Chat API** (`app/api/chat/route.ts`):
- Edge Runtime for optimal performance
- Receives serialized VFS in request body
- Creates fresh VFS instance per request
- Returns streaming response with tool calls

**AI Tools** (`lib/ai/tools/`):
- **fileManager**: Create, update, delete files
- **strReplace**: String replacement in files
- Both use factory pattern: `createTool(vfs)` to capture VFS in closure
- Tools execute on server VFS, results mirrored to client

**System Prompt Rules**:
- Do NOT create example.tsx, demo.tsx, sample.tsx files
- Always edit the main component file, not examples
- Only create README if explicitly requested

### Preview Panel

Located in `components/preview/preview-panel.tsx`:

**Critical Implementation Details:**
1. **Component Name Extraction**: Must happen BEFORE stripping export statements
2. **File Content Source**: Always read from VFS using `fileSystem.readFile(path)`, not cached content
3. **Dependencies**: `useMemo([currentComponent, fileSystem, refreshTrigger])`
4. **File Filtering**: Excludes page/layout/route files and example/demo/sample files
5. **Babel Transformation**: Strips imports/exports, transforms JSX/TSX to JS
6. **iframe Sandbox**: `sandbox="allow-scripts"` for security

**Common Pitfall**: If preview doesn't update, check that:
- `refreshTrigger` is in the dependency array
- Reading from VFS directly, not from cached `currentComponent.content`

### Code Panel

Located in `components/code/code-panel.tsx`:

**Key Features:**
- File tree on left, code viewer on right
- Uses `fileSystem.getAllFiles()` to get all files
- Depends on `[fileSystem, refreshTrigger]`
- Code viewer uses Prism for syntax highlighting

**Scrolling**: If code doesn't scroll, ensure:
- Container has `min-h-0` for flexbox height constraints
- `overflow-auto` on the scrollable container

## Critical Patterns

### 1. VFS Synchronization

**Always follow this pattern when modifying files:**
```typescript
// Server-side (in tools)
vfs.updateFile(path, content)
return { success: true }

// Client-side (in handleToolCall)
fileSystem.updateFile(path, newContent)
triggerRefresh()
```

### 2. Reading Latest File Content

**❌ Wrong:**
```typescript
const preview = useMemo(() => {
  const code = currentComponent.content  // Stale!
}, [currentComponent])
```

**✅ Correct:**
```typescript
const preview = useMemo(() => {
  const code = fileSystem.readFile(currentComponent.path)  // Fresh!
}, [currentComponent, fileSystem, refreshTrigger])
```

### 3. serialize/deserialize Format

`serialize()` returns objects with type information:
```typescript
{
  '/Button.tsx': { type: 'file', name: 'Button.tsx', path: '/Button.tsx', content: '...' },
  '/components': { type: 'directory', name: 'components', path: '/components' }
}
```

`deserialize()` handles both:
- New format: `Record<string, SerializedFileNode>`
- Old format: `Record<string, string>` (for backwards compatibility)

## Testing Guidelines

### File Locations
- Unit tests: `tests/unit/` (mirrors `lib/` structure)
- Test VFS operations, AI tools, parsers independently
- Use TDD approach for new features

### Running Specific Tests
```bash
npm test tests/unit/fs/virtual-fs.test.ts
npm test tests/unit/ai/tools/
npm test -- --run  # CI mode (no watch)
```

### Test Patterns
- VFS tests should verify file/directory operations
- Tool tests should mock VFS and verify correct method calls
- Parser tests should use real code samples

## Environment Setup

Required environment variables (`.env`):
```bash
ANTHROPIC_API_KEY=your-api-key-here
```

Copy from `.env.example`:
```bash
cp .env.example .env
# Edit .env and add your API key
```

## Common Issues & Solutions

### Preview Not Updating
- Check: Is `refreshTrigger` in useMemo dependencies?
- Check: Reading from VFS directly, not cached content?
- Check: Is `handleToolCall` calling `triggerRefresh()`?

### Files Not Persisting Across Requests
- Check: Is `body` in `useChat` passing `fileSystem.serialize()`?
- Check: Is `deserialize()` being called on server?
- Check: Is `handleToolCall` mirroring operations on client?

### Example Files Being Created
- Check: System prompt should prohibit example/demo/sample files
- Check: Preview panel filters out these files

### Scroll Not Working
- Add `min-h-0` to flex parent
- Ensure `overflow-auto` on scrollable element
- Check full height chain: `h-full` on all parents

## Project Structure Notes

### Key Directories
- `app/` - Next.js App Router pages and API routes
- `components/` - React components (chat, code, preview, layout)
- `lib/` - Core libraries (AI, contexts, fs, scanner)
- `tests/` - Unit tests mirroring lib structure
- `docs/` - Implementation logs, specs, next steps

### Important Files
- `lib/contexts/file-system-context.tsx` - Central state management
- `lib/fs/virtual-fs.ts` - File system implementation
- `app/api/chat/route.ts` - AI chat endpoint
- `components/preview/preview-panel.tsx` - Live preview
- `components/layout/main-layout.tsx` - App integration point

## Roadmap & Work Rules

### Roadmap Reference
- **必ず `docs/ROADMAP.md` を作業開始前に参照すること**
- 現在の実装フェーズと次のステップを確認してから作業を始める

### Work Rules
- 各ステップ完了後にテスト実行（`npm test`）＋ユーザー動作確認を挟む
- 不明点・曖昧な点・繰り返しエラーが解消できない場合はユーザーに相談する
- 大きな設計判断はユーザーに確認してから進める

## Future Framework Support

The codebase is designed for framework-agnostic expansion:
- VFS doesn't assume React - works with any framework
- Preview panel is the only React-specific component
- To add Vue/Svelte: Create new preview panels with framework-specific transforms
- Tool definitions remain the same across frameworks
