import { DurableObject } from "cloudflare:workers";

/**
 * Welcome to Cloudflare Workers! This is your first Durable Objects application.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your Durable Object in action
 * - Run `npm run deploy` to publish your application
 *
 * Learn more at https://developers.cloudflare.com/durable-objects
 */

/**
 * AI Code review Assistant take one
 * This Worker handles code review requests using Cloudflare Workers AI
 */

/**
 * ReviewSession - Durable OBject that stores conversation history
 */
export class ReviewSession extends DurableObject {
	constructor (ctx, env){
		super(ctx, env);
	}


/**
 * Get conversation history
 */
async getHistory() {
	const history = await this.ctx.storage.get("history") || [];
	return history;
}
/**
 * Add a message to conversation history
 */
async addMessage(role, content){
	const history = await this.getHistory();
	history.push({role, content});
	await this.ctx.storage.put("history", history);
	return history;
}

/**
 * Clear converation history
 */
async clearHistory(){
	await this.ctx.storage.delete("history");
	return [];
}

/**
 * Handle fetch requests to this Durable Object
 */
async fetch(request){
	const url = new URL(request.url);

	if (url.pathname === "/history") {
		if (request.method === "GET") {
			const history = await this.getHistory();
			return new Response(JSON.stringify({ history}), {
				headers: { "Content-Type": "application/json" }
			});
		} else if (request.method === "DELETE") {
			await this.clearHistory();
			return new Response(JSON.stringify({ success: true}),{
				headers: {"Content-Type": "application/json"}
			});
		}
	}
	return new Response("Not Found", {status: 404});
	}
}

/**
 * Main Worker - Handles incoming requests
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // CORS headers for frontend
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Serve the frontend HTML
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return new Response(HTML_CONTENT, {
        headers: { 'Content-Type': 'text/html' }
      });
    }

    // API endpoint for code review
    if (url.pathname === '/api/review' && request.method === 'POST') {
      try {
        const { code, sessionId } = await request.json();

        if (!code) {
          return new Response(JSON.stringify({ error: 'No code provided' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        // Get or create Durable Object for this session
        const id = env.MY_DURABLE_OBJECT.idFromName(sessionId || 'default');
        const stub = env.MY_DURABLE_OBJECT.get(id);

        // Get conversation history
        const historyResponse = await stub.fetch('https://fake-host/history');
        const { history } = await historyResponse.json();

        // Build messages for AI
        const messages = [
          {
            role: 'system',
            content: `You are an expert code reviewer. Analyze code for:
- Bugs and potential errors
- Security vulnerabilities
- Performance issues
- Best practices and code quality
- Readability and maintainability

Provide constructive, actionable feedback. Be concise but thorough.`
          },
          ...history,
          {
            role: 'user',
            content: `Please review this code:\n\n\`\`\`\n${code}\n\`\`\``
          }
        ];

        // Call Workers AI
        const aiResponse = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
          messages: messages,
          max_tokens: 1000
        });

        const review = aiResponse.response;

        // Save to conversation history
        await stub.addMessage('user', `Code to review:\n${code.substring(0, 200)}...`);
        await stub.addMessage('assistant', review);

        return new Response(JSON.stringify({ review }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      } catch (error) {
        console.error('Error:', error);
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    // API endpoint to clear history
    if (url.pathname === '/api/clear' && request.method === 'POST') {
      try {
        const { sessionId } = await request.json();
        const id = env.MY_DURABLE_OBJECT.idFromName(sessionId || 'default');
        const stub = env.MY_DURABLE_OBJECT.get(id);
        
        await stub.fetch('https://fake-host/history', { method: 'DELETE' });

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    return new Response('Not Found', { status: 404 });
  },
};

// Embedded HTML frontend
const HTML_CONTENT = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap" rel="stylesheet">
    <title>AI Code Review Assistant</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: #EEAECA;
            background: radial-gradient(circle, rgba(238, 174, 202, 1) 0%, rgba(148, 187, 233, 1) 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        h1 {
            color: white;
            text-align: center;
            margin-bottom: 30px;
            font-size: 2.5em;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
            font-family: 'Pacifico', cursive;
        }
        .main-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
        }
        .panel {
            background: white;
            border-radius: 12px;
            padding: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        .panel h2 {
            margin-bottom: 15px;
            color: #333;
            font-size: 1.3em;
        }
        textarea {
            width: 100%;
            height: 400px;
            padding: 15px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            resize: vertical;
            transition: border-color 0.3s;
        }
        textarea:focus {
            outline: none;
            border-color: #667eea;
        }
        .review-output {
            height: 400px;
            overflow-y: auto;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
            border: 2px solid #e0e0e0;
            white-space: pre-wrap;
            font-size: 14px;
            line-height: 1.6;
        }
        .review-output:empty::before {
            content: 'Your code review will appear here...';
            color: #999;
            font-style: italic;
        }
        .button-group {
            display: flex;
            gap: 10px;
            margin-top: 15px;
        }
        button {
            flex: 1;
            padding: 12px 24px;
            border: none;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
        }
        .btn-primary {
            background-image: linear-gradient(to right, #B993D6 0%, #8CA6DB 51%, #B993D6 100%);
            background-size: 200% auto;
            color: white;
            box-shadow: 0 0 20px #eee;
            text-transform: uppercase;
            transition: 0.5s;
        }
        .btn-primary:hover {
            background-position: right center;
            transform: translateY(-2px);
            box-shadow: 0 5px 20px rgba(185, 147, 214, 0.5);
        }
        .btn-secondary {
            background: transparent;
            color: #667eea;
            border: 2px solid #667eea;
            text-transform: uppercase;

        }
        .btn-secondary:hover {
            background: #667eea;
            color: white;
        }
        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none !important;
        }
        .loading {
            text-align: center;
            color: #667eea;
            font-weight: 600;
            padding: 20px;
        }
        .error {
            color: #dc3545;
            background: #f8d7da;
            padding: 15px;
            border-radius: 8px;
            margin-top: 10px;
            border: 1px solid #f5c6cb;
        }
        @media (max-width: 768px) {
            .main-content {
                grid-template-columns: 1fr;
            }
            h1 {
                font-size: 2em;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🤖 AI Code Review Assistant</h1>
        
        <div class="main-content">
            <div class="panel">
                <h2>📝 Your Code</h2>
                <textarea id="codeInput" placeholder="Paste your code here for review..."></textarea>
                <div class="button-group">
                    <button class="btn-primary" id="reviewBtn">Review Code</button>
                    <button class="btn-secondary" id="clearBtn">Clear All</button>
                </div>
            </div>
            
            <div class="panel">
                <h2>✨ AI Review</h2>
                <div class="review-output" id="reviewOutput"></div>
            </div>
        </div>
    </div>

    <script>
        const sessionId = 'session-' + Math.random().toString(36).substring(7);
        const codeInput = document.getElementById('codeInput');
        const reviewOutput = document.getElementById('reviewOutput');
        const reviewBtn = document.getElementById('reviewBtn');
        const clearBtn = document.getElementById('clearBtn');

        reviewBtn.addEventListener('click', async () => {
            const code = codeInput.value.trim();
            
            if (!code) {
                alert('Please enter some code to review!');
                return;
            }

            reviewBtn.disabled = true;
            reviewOutput.innerHTML = '<div class="loading">🔍 Analyzing your code...</div>';

            try {
                const response = await fetch('/api/review', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ code, sessionId })
                });

                const data = await response.json();

                if (data.error) {
                    reviewOutput.innerHTML = \`<div class="error">❌ Error: \${data.error}</div>\`;
                } else {
                    reviewOutput.textContent = data.review;
                }
            } catch (error) {
                reviewOutput.innerHTML = \`<div class="error">❌ Error: \${error.message}</div>\`;
            } finally {
                reviewBtn.disabled = false;
            }
        });

        clearBtn.addEventListener('click', async () => {
            if (confirm('Clear code and conversation history?')) {
                codeInput.value = '';
                reviewOutput.textContent = '';
                
                try {
                    await fetch('/api/clear', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ sessionId })
                    });
                } catch (error) {
                    console.error('Error clearing history:', error);
                }
            }
        });

        // Allow Ctrl/Cmd + Enter to submit
        codeInput.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                reviewBtn.click();
            }
        });
    </script>
</body>
</html>`;
