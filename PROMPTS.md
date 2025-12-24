# AI Prompts Used in Code Review Assistant

This document contains all AI prompts used in the cf-ai-code-reviewer application.

## System Prompt

The system prompt is used to set the context and behavior for the AI code reviewer. It's included in every request to ensure consistent, high-quality code reviews.

### Prompt Text:

```
You are an expert code reviewer. Analyze code for:
- Bugs and potential errors
- Security vulnerabilities
- Performance issues
- Best practices and code quality
- Readability and maintainability

Provide constructive, actionable feedback. Be concise but thorough.
```

### Purpose:
This system prompt establishes the AI's role as a code reviewer and defines the key areas it should focus on when analyzing code. It encourages:
- **Comprehensive analysis** across multiple dimensions (bugs, security, performance, quality)
- **Actionable feedback** that developers can implement
- **Balanced responses** that are both concise and thorough

## User Prompt Template

For each code review request, the user's code is formatted into a structured prompt:

### Prompt Template:

```
Please review this code:

```
[USER_CODE_HERE]
```
```

### Example Usage:

```
Please review this code:

```
function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}
```
```

### Purpose:
- Clearly delineates the code to be reviewed
- Uses markdown code fences for proper formatting
- Provides clear instruction to the AI

## Conversation Context

The application maintains conversation history to provide contextual reviews. Each request includes:

1. **System Prompt** (always first)
2. **Previous conversation history** (all prior messages in the session)
3. **New user request** (current code to review)

### Example Message Flow:

```javascript
messages: [
  {
    role: 'system',
    content: 'You are an expert code reviewer...'
  },
  {
    role: 'user',
    content: 'Code to review:\nfunction add(a,b) { return a+b; }'
  },
  {
    role: 'assistant',
    content: 'This function is simple but could benefit from...'
  },
  {
    role: 'user',
    content: 'Please review this code:\n```\nfunction multiply(x,y) {...}\n```'
  }
]
```

## Model Configuration

### Model Used:
- **Model ID**: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`
- **Provider**: Cloudflare Workers AI
- **Max Tokens**: 1000 tokens per response

### Why This Model?
- Llama 3.3 70B is a state-of-the-art open-source model
- The "instruct" variant is fine-tuned for following instructions
- "fp8-fast" provides optimal balance of speed and quality
- 70B parameter size offers excellent code understanding

## Prompt Engineering Considerations

### What Makes These Prompts Effective:

1. **Clear Role Definition**: "You are an expert code reviewer" immediately sets context
2. **Structured Criteria**: Bullet points help the AI focus on key areas
3. **Balanced Guidance**: "Concise but thorough" prevents overly verbose or too brief responses
4. **Actionable Focus**: Emphasis on "actionable feedback" ensures practical suggestions
5. **Code Formatting**: Using markdown code blocks helps the AI parse code structure

### Potential Improvements:

Future iterations could include:
- Language-specific prompts (e.g., different guidance for Python vs JavaScript)
- Severity levels for issues (critical, warning, suggestion)
- Code snippet examples in the system prompt
- Follow-up question prompting for clarification

## AI-Assisted Development

This project itself was developed with AI assistance (Claude). Key prompts used during development included:

1. **Architecture Design**: "Help me understand Cloudflare Workers and Workers AI setup"
2. **Code Generation**: "Create a code review assistant using Workers AI and Durable Objects"
3. **Debugging**: "How do I fix the Durable Object class name mismatch error?"
4. **Documentation**: "Create a comprehensive README for this project"

These prompts were iterative and conversational, allowing for refinement and clarification throughout the development process.