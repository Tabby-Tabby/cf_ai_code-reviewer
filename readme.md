# AI Code Review Assistant

An AI-powered code review application built on Cloudflare Workers that provides intelligent code analysis and feedback using Llama 3.3.

## 🌐 Live Demo

**Deployed Application**: https://cf-ai-code-reviewer.97trosie.workers.dev

## 🚀 Features

- **AI-Powered Code Review**: Uses Llama 3.3 (via Cloudflare Workers AI) to analyze code for bugs, security issues, performance problems, and best practices
- **Conversation Memory**: Maintains context across multiple reviews using Durable Objects
- **Real-time Feedback**: Instant code analysis with a clean, intuitive interface
- **Session Management**: Each user session maintains its own conversation history

## 🏗️ Architecture

### Components

1. **LLM**: Llama 3.3 (70B Instruct) via Cloudflare Workers AI
2. **Workflow/Coordination**: Cloudflare Workers for request handling
3. **User Input**: Web-based chat interface with code input textarea
4. **Memory/State**: Durable Objects for persistent conversation history

### Technology Stack

- **Backend**: Cloudflare Workers (JavaScript)
- **AI Model**: @cf/meta/llama-3.3-70b-instruct-fp8-fast
- **State Management**: Cloudflare Durable Objects
- **Frontend**: HTML/CSS/JavaScript (embedded in Worker)

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Cloudflare account (free tier works)
- Wrangler CLI

## 🛠️ Installation

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd cf-ai-code-reviewer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Authenticate with Cloudflare**:
   ```bash
   npx wrangler login
   ```

## 🚀 Running Locally

### Development Mode (Local)
```bash
npm run dev
```
or
```bash
npx wrangler dev --local
```

Then open your browser to: **http://localhost:8787**

### Development Mode (Remote)
```bash
npx wrangler dev
```

Note: Remote mode requires a registered workers.dev subdomain.

## 📦 Deployment

Deploy to Cloudflare Workers:

```bash
npm run deploy
```
or
```bash
npx wrangler deploy
```

After deployment, your app will be available at:
`https://cf-ai-code-reviewer.<your-subdomain>.workers.dev`

## 💻 Usage

1. **Open the application** in your browser
2. **Paste your code** into the left panel (supports any programming language)
3. **Click "Review Code"** to get AI-powered feedback
4. **View the review** in the right panel with suggestions for:
   - Bug fixes
   - Security improvements
   - Performance optimizations
   - Code quality enhancements
   - Best practices

5. **Continue the conversation** - The AI remembers context from previous reviews in your session
6. **Click "Clear All"** to reset the session and start fresh

### Keyboard Shortcuts
- **Ctrl/Cmd + Enter**: Submit code for review (when textarea is focused)

## 🗂️ Project Structure

```
cf-ai-code-reviewer/
├── src/
│   └── index.js          # Main Worker code, Durable Object, and HTML frontend
├── wrangler.jsonc        # Cloudflare Workers configuration
├── package.json          # Node.js dependencies
├── README.md             # This file
└── PROMPTS.md           # AI prompts used in the application
```

## 🔧 Configuration

### wrangler.jsonc
Key configurations:
- **name**: "cf-ai-code-reviewer"
- **main**: "src/index.js"
- **compatibility_date**: "2025-12-13"
- **ai binding**: Enables Workers AI access
- **durable_objects**: Configures ReviewSession for state management

## 🧠 How It Works

1. **User submits code** through the web interface
2. **Worker receives request** at `/api/review` endpoint
3. **Durable Object retrieves** conversation history for the session
4. **System prompt + history + new code** sent to Llama 3.3 via Workers AI
5. **AI analyzes code** and generates detailed review
6. **Review saved** to conversation history in Durable Object
7. **Response returned** to frontend and displayed to user

## 🔐 Security & Privacy

- All code reviews are processed securely through Cloudflare's infrastructure
- Session data is isolated per user using Durable Objects
- No code is permanently stored or logged
- Conversation history is session-based and can be cleared anytime

## 🎯 Assignment Requirements Met

✅ **LLM**: Llama 3.3 on Workers AI  
✅ **Workflow/Coordination**: Cloudflare Workers + Durable Objects  
✅ **User Input**: Web-based chat interface  
✅ **Memory/State**: Durable Objects for conversation persistence  
✅ **README.md**: Complete documentation with running instructions  
✅ **Repository Name**: Prefixed with `cf_ai_`  

## 🤝 Contributing

This project was created as an assignment for Cloudflare's AI-powered application challenge.

## 📝 License

MIT License - feel free to use this code for learning purposes.

## 🐛 Troubleshooting

### "Failed to start remote proxy session"
- Run with `--local` flag: `wrangler dev --local`
- Or register a workers.dev subdomain

### "AI binding not found"
- Ensure `wrangler.jsonc` includes the AI binding configuration
- Restart the dev server after making config changes

### "Durable Object class not found"
- Verify class name matches in both `index.js` and `wrangler.jsonc`
- Class should be named `ReviewSession`

## 📧 Contact

For questions or issues, please open an issue in the repository.# cf_ai_code-reviewer
