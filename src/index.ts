import express from 'express';
import cors from 'cors';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';
import { createUIResource } from '@mcp-ui/server';
import { randomUUID } from 'crypto';

const app = express();
const port = 3003;

app.use(cors({
  origin: '*',
  exposedHeaders: ['Mcp-Session-Id'],
  allowedHeaders: ['Content-Type', 'mcp-session-id'],
}));
app.use(express.json());

// Map to store transports by session ID, as shown in the documentation.
const transports: { [sessionId: string]: StreamableHTTPServerTransport } = {};

// Handle POST requests for client-to-server communication.
app.post('/mcp', async (req, res) => {
  const sessionId = req.headers['mcp-session-id'] as string | undefined;
  let transport: StreamableHTTPServerTransport;

  if (sessionId && transports[sessionId]) {
    // A session already exists; reuse the existing transport.
    transport = transports[sessionId];
  } else if (!sessionId && isInitializeRequest(req.body)) {
    // This is a new initialization request. Create a new transport.
    transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessioninitialized: (sid) => {
        transports[sid] = transport;
        console.log(`MCP Session initialized: ${sid}`);
      },
    });

    // Clean up the transport from our map when the session closes.
    transport.onclose = () => {
      if (transport.sessionId) {
        console.log(`MCP Session closed: ${transport.sessionId}`);
        delete transports[transport.sessionId];
      }
    };
    
    // Create a new server instance for this specific session.
    const server = new McpServer({
      name: "typescript-server-demo",
      version: "1.0.0"
    });

    // Register comprehensive MCP-UI tools to demonstrate all message types and functionality
    server.registerTool('showExternalUrl', {
      title: 'Show External URL',
      description: 'Creates a UI resource displaying an external URL (example.com).',
      inputSchema: {},
    }, async () => {
      // Create the UI resource to be returned to the client
      // This is the only MCP-UI specific code in this example
      const uiResource = createUIResource({
        uri: 'ui://greeting',
        content: { type: 'externalUrl', iframeUrl: 'https://example.com' },
        encoding: 'text',
      });

      return {
        content: [uiResource],
      };
    });

    // Comprehensive MCP-UI Demo - showcases ALL message types
    server.registerTool('showMCPUIDemo', {
      title: 'MCP-UI Comprehensive Demo',
      description: 'Interactive demo showcasing ALL MCP-UI message types: tool calls, prompts, intents, notifications, links, data requests, and lifecycle events.',
      inputSchema: {},
    }, async () => {
      const comprehensiveDemo = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🚀 MCP-UI Comprehensive Demo</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .header p {
            font-size: 1.1rem;
            opacity: 0.9;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8fafc;
            border-bottom: 1px solid #e2e8f0;
        }
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
            border: 1px solid #e2e8f0;
        }
        .stat-number {
            font-size: 2rem;
            font-weight: bold;
            color: #4f46e5;
            display: block;
        }
        .stat-label {
            color: #64748b;
            font-size: 0.9rem;
            margin-top: 5px;
        }
        .main-content {
            display: grid;
            grid-template-columns: 2fr 1fr;
            gap: 30px;
            padding: 30px;
        }
        .test-section {
            background: #f8fafc;
            border-radius: 12px;
            padding: 25px;
            margin-bottom: 20px;
            border: 1px solid #e2e8f0;
        }
        .test-section h3 {
            color: #1e293b;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .test-section p {
            color: #64748b;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .button-group {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-bottom: 15px;
        }
        .btn {
            background: #4f46e5;
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.2s;
            font-size: 0.9rem;
        }
        .btn:hover {
            background: #4338ca;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
        }
        .btn-secondary {
            background: #64748b;
        }
        .btn-secondary:hover {
            background: #475569;
        }
        .btn-success {
            background: #10b981;
        }
        .btn-success:hover {
            background: #059669;
        }
        .btn-warning {
            background: #f59e0b;
        }
        .btn-warning:hover {
            background: #d97706;
        }
        .btn-danger {
            background: #ef4444;
        }
        .btn-danger:hover {
            background: #dc2626;
        }
        .activity-log {
            background: #1e293b;
            color: #e2e8f0;
            border-radius: 12px;
            padding: 20px;
            max-height: 600px;
            overflow-y: auto;
            font-family: 'Monaco', 'Consolas', monospace;
            font-size: 0.85rem;
            line-height: 1.4;
        }
        .activity-log h3 {
            color: #f1f5f9;
            margin-bottom: 15px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .log-entry {
            margin-bottom: 8px;
            padding: 8px 12px;
            border-radius: 6px;
            background: rgba(59, 130, 246, 0.1);
            border-left: 3px solid #3b82f6;
        }
        .log-entry.sent {
            background: rgba(16, 185, 129, 0.1);
            border-left-color: #10b981;
        }
        .log-entry.received {
            background: rgba(245, 158, 11, 0.1);
            border-left-color: #f59e0b;
        }
        .log-entry.error {
            background: rgba(239, 68, 68, 0.1);
            border-left-color: #ef4444;
        }
        .input-group {
            display: flex;
            gap: 10px;
            margin-bottom: 15px;
        }
        .input-group input,
        .input-group select,
        .input-group textarea {
            flex: 1;
            padding: 12px;
            border: 1px solid #d1d5db;
            border-radius: 8px;
            font-size: 0.9rem;
        }
        .input-group textarea {
            min-height: 80px;
            resize: vertical;
        }
        .scenario-section {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            border-radius: 12px;
            padding: 25px;
            margin-top: 20px;
        }
        .scenario-section h3 {
            margin-bottom: 15px;
        }
        .scenario-section .btn {
            background: rgba(255, 255, 255, 0.2);
            backdrop-filter: blur(10px);
        }
        .scenario-section .btn:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        @media (max-width: 768px) {
            .main-content {
                grid-template-columns: 1fr;
            }
            .stats {
                grid-template-columns: repeat(2, 1fr);
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 MCP-UI Comprehensive Demo</h1>
            <p>Interactive testing interface for ALL MCP-UI message types and inspector functionality</p>
        </div>

        <div class="stats">
            <div class="stat-card">
                <span class="stat-number" id="messages-sent">0</span>
                <div class="stat-label">Messages Sent</div>
            </div>
            <div class="stat-card">
                <span class="stat-number" id="responses-received">0</span>
                <div class="stat-label">Responses Received</div>
            </div>
            <div class="stat-card">
                <span class="stat-number" id="tools-called">0</span>
                <div class="stat-label">Tools Called</div>
            </div>
            <div class="stat-card">
                <span class="stat-number" id="intents-sent">0</span>
                <div class="stat-label">Intents Sent</div>
            </div>
        </div>

        <div class="main-content">
            <div class="tests-panel">
                <!-- Tool Calls Section -->
                <div class="test-section">
                    <h3>🛠️ Tool Calls</h3>
                    <p><strong>Real-world use case:</strong> Iframe applications can execute server-side tools and get actual data. Perfect for dashboard widgets, admin panels, or embedded tools that need to fetch/process data.</p>
                    <div class="input-group">
                        <select id="tool-selector">
                            <option value="getTasksStatus">getTasksStatus</option>
                            <option value="handleDataRequest">handleDataRequest</option>
                            <option value="handleIntent">handleIntent</option>
                            <option value="show_mcp_ui_comprehensive_demo">show_mcp_ui_comprehensive_demo</option>
                        </select>
                        <button class="btn" onclick="callTool()">Call Tool</button>
                    </div>
                    <div class="button-group">
                        <button class="btn btn-secondary" onclick="callToolWithParams('getTasksStatus', {})">Get Task Status</button>
                        <button class="btn btn-secondary" onclick="callToolWithParams('handleDataRequest', {type: 'user-profile', userId: 'demo-user'})">Get User Data</button>
                    </div>
                </div>

                <!-- Prompt Requests Section -->
                <div class="test-section">
                    <h3>💬 Prompt Requests</h3>
                    <p><strong>Real-world use case:</strong> Embedded AI assistants can send prompts to the host's LLM for processing. Great for context-aware help systems, content generation, or intelligent suggestions.</p>
                    <div class="input-group">
                        <textarea id="prompt-input" placeholder="Enter your prompt here...">Analyze the current task status and provide insights</textarea>
                    </div>
                    <div class="button-group">
                        <button class="btn" onclick="sendPrompt()">Send Custom Prompt</button>
                        <button class="btn btn-secondary" onclick="sendPrompt('What are the current project priorities?')">Ask About Priorities</button>
                        <button class="btn btn-secondary" onclick="sendPrompt('Generate a status report')">Request Status Report</button>
                    </div>
                </div>

                <!-- Intent Handling Section -->
                <div class="test-section">
                    <h3>🎯 Intent Handling</h3>
                    <p><strong>Real-world use case:</strong> Iframe widgets can trigger complex workflows in the parent app. Perfect for "Create New Project" buttons, navigation requests, or workflow automation from embedded interfaces.</p>
                    <div class="button-group">
                        <button class="btn btn-success" onclick="sendIntent('create-task', {title: 'MCP-UI Integration', priority: 'high', assignee: 'alice'})">Create Task</button>
                        <button class="btn btn-success" onclick="sendIntent('navigate-to-user', {userId: 'alice', action: 'view-profile'})">Navigate to User</button>
                        <button class="btn btn-success" onclick="sendIntent('generate-report', {type: 'weekly', format: 'pdf'})">Generate Report</button>
                        <button class="btn btn-success" onclick="sendIntent('schedule-meeting', {participants: ['alice', 'bob'], topic: 'MCP Review'})">Schedule Meeting</button>
                    </div>
                </div>

                <!-- Notifications Section -->
                <div class="test-section">
                    <h3>🔔 Notifications</h3>
                    <p><strong>Real-world use case:</strong> Embedded components can notify the host app about important events. Great for progress updates, error alerts, or completion notifications that need to appear in the main UI.</p>
                    <div class="button-group">
                        <button class="btn btn-warning" onclick="sendNotification('Task Completed', 'MCP-UI integration task has been completed successfully', 'success')">Task Completed</button>
                        <button class="btn btn-warning" onclick="sendNotification('System Alert', 'Resource usage is high - consider optimization', 'warning')">System Alert</button>
                        <button class="btn btn-warning" onclick="sendNotification('New Message', 'You have received a new team message', 'info')">New Message</button>
                        <button class="btn btn-danger" onclick="sendNotification('Error Occurred', 'Failed to save document - check permissions', 'error')">Error Notification</button>
                    </div>
                </div>

                <!-- External Links Section -->
                <div class="test-section">
                    <h3>🔗 External Links</h3>
                    <p><strong>Real-world use case:</strong> Iframe content can request the host to open external links in proper browser tabs. Solves the iframe navigation limitation while maintaining security.</p>
                    <div class="button-group">
                        <button class="btn" onclick="openExternalLink('https://spec.modelcontextprotocol.io/', 'MCP Specification')">MCP Specification</button>
                        <button class="btn" onclick="openExternalLink('https://claude.ai/docs', 'Claude Documentation')">Claude Docs</button>
                        <button class="btn" onclick="openExternalLink('https://github.com/anthropics/mcp-ui', 'MCP-UI Repository')">MCP-UI Repo</button>
                        <button class="btn btn-secondary" onclick="openExternalLink('https://example.com', 'Custom URL')">Example Site</button>
                    </div>
                </div>

                <!-- Data Requests Section -->
                <div class="test-section">
                    <h3>📊 Asynchronous Data Requests</h3>
                    <p><strong>Real-world use case:</strong> Iframe components can request specific data from the host application with response tracking. Perfect for personalized dashboards that need user data, permissions, or context.</p>
                    <div class="button-group">
                        <button class="btn" onclick="requestData('get-current-user', {})">Get Current User</button>
                        <button class="btn" onclick="requestData('get-team-status', {includeMetrics: true})">Get Team Status</button>
                        <button class="btn" onclick="requestData('get-project-data', {projectId: 'mcp-integration'})">Get Project Data</button>
                        <button class="btn btn-secondary" onclick="requestData('get-system-stats', {detailed: true})">Get System Stats</button>
                    </div>
                </div>

                <!-- Lifecycle Events Section -->
                <div class="test-section">
                    <h3>🔄 Lifecycle Events</h3>
                    <p>Test iframe lifecycle events including size changes and ready states.</p>
                    <div class="button-group">
                        <button class="btn" onclick="simulateIframeReady()">Simulate Iframe Ready</button>
                        <button class="btn" onclick="changeSize('compact')">Compact View</button>
                        <button class="btn" onclick="changeSize('wide')">Wide View</button>
                        <button class="btn btn-secondary" onclick="changeSize('full')">Full Size</button>
                    </div>
                </div>

                <!-- Interactive Scenario Section -->
                <div class="scenario-section">
                    <h3>🎬 Interactive Scenario</h3>
                    <p>Run a complete workflow demonstrating multiple message types working together.</p>
                    <div class="button-group">
                        <button class="btn" onclick="runFullScenario()">🚀 Run Full Scenario</button>
                        <button class="btn" onclick="runScenarioStep(1)">Step 1: Check Status</button>
                        <button class="btn" onclick="runScenarioStep(2)">Step 2: View Profile</button>
                        <button class="btn" onclick="runScenarioStep(3)">Step 3: Create Action</button>
                        <button class="btn" onclick="runScenarioStep(4)">Step 4: External Link</button>
                    </div>
                </div>
            </div>

            <div class="activity-panel">
                <div class="activity-log">
                    <h3>📋 Activity Log</h3>
                    <div id="log-container">
                        <div class="log-entry">Ready to test MCP-UI functionality...</div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        // Statistics tracking
        let stats = {
            messagesSent: 0,
            responsesReceived: 0,
            toolsCalled: 0,
            intentsSent: 0
        };

        let messageIdCounter = 0;
        let pendingRequests = new Map();

        // Utility functions
        function generateMessageId() {
            return ++messageIdCounter;
        }

        function updateStats() {
            document.getElementById('messages-sent').textContent = stats.messagesSent;
            document.getElementById('responses-received').textContent = stats.responsesReceived;
            document.getElementById('tools-called').textContent = stats.toolsCalled;
            document.getElementById('intents-sent').textContent = stats.intentsSent;
        }

        function logActivity(message, type = 'info') {
            const timestamp = new Date().toLocaleTimeString();
            const logContainer = document.getElementById('log-container');
            const entry = document.createElement('div');
            entry.className = \`log-entry \${type}\`;
            entry.innerHTML = \`[\${timestamp}] \${message}\`;
            logContainer.appendChild(entry);
            logContainer.scrollTop = logContainer.scrollHeight;
        }

        function sendMessage(type, payload, expectResponse = false) {
            const messageId = expectResponse ? generateMessageId() : undefined;
            const message = {
                type,
                payload: { ...payload, messageId }
            };

            if (expectResponse) {
                pendingRequests.set(messageId, { timestamp: Date.now(), type });
            }

            try {
                window.parent.postMessage(message, '*');
                stats.messagesSent++;
                updateStats();
                
                const emoji = getMessageEmoji(type);
                const responseText = expectResponse ? \` (ID: \${messageId})\` : '';
                logActivity(\`\${emoji} Sent \${type}\${responseText}\`, 'sent');
                
                return messageId;
            } catch (error) {
                logActivity(\`❌ Failed to send \${type}: \${error.message}\`, 'error');
            }
        }

        function getMessageEmoji(type) {
            const emojis = {
                'tool': '🛠️',
                'prompt': '💬',
                'intent': '🎯',
                'notify': '🔔',
                'link': '🔗',
                'ui-request-data': '📊',
                'ui-lifecycle-iframe-ready': '🔄',
                'ui-size-change': '📐'
            };
            return emojis[type] || '📤';
        }

        // Message type implementations
        function callTool() {
            const toolName = document.getElementById('tool-selector').value;
            callToolWithParams(toolName, {});
        }

        function callToolWithParams(toolName, params) {
            sendMessage('tool', { toolName, params });
            stats.toolsCalled++;
            updateStats();
        }

        function sendPrompt(customPrompt) {
            const prompt = customPrompt || document.getElementById('prompt-input').value;
            if (!prompt.trim()) {
                logActivity('❌ Prompt cannot be empty', 'error');
                return;
            }
            sendMessage('prompt', { prompt });
        }

        function sendIntent(intent, params) {
            sendMessage('intent', { intent, params });
            stats.intentsSent++;
            updateStats();
        }

        function sendNotification(title, message, severity = 'info') {
            sendMessage('notify', { title, message, severity });
        }

        function openExternalLink(url, title) {
            sendMessage('link', { url, title });
        }

        function requestData(requestType, params) {
            const messageId = sendMessage('ui-request-data', { requestType, params }, true);
            logActivity(\`📊 Data request: \${requestType} (ID: \${messageId})\`, 'sent');
        }

        function simulateIframeReady() {
            sendMessage('ui-lifecycle-iframe-ready', { 
                timestamp: Date.now(),
                capabilities: ['tool', 'prompt', 'intent', 'notify', 'link', 'ui-request-data'] 
            });
        }

        function changeSize(sizeType) {
            const sizes = {
                'compact': { width: 400, height: 300 },
                'wide': { width: 800, height: 400 },
                'full': { width: 1200, height: 600 }
            };
            
            const size = sizes[sizeType];
            if (size) {
                sendMessage('ui-size-change', size);
                // Actually resize the container for visual feedback
                document.querySelector('.container').style.width = size.width + 'px';
                setTimeout(() => {
                    document.querySelector('.container').style.width = '';
                }, 2000);
            }
        }

        // Scenario functions
        let scenarioRunning = false;
        
        function runFullScenario() {
            if (scenarioRunning) {
                logActivity('⚠️ Scenario already running, please wait...', 'info');
                return;
            }
            
            scenarioRunning = true;
            logActivity('🎬 Starting comprehensive MCP-UI workflow...', 'info');
            
            // Run steps with proper delays
            runScenarioStep(1);
            setTimeout(() => runScenarioStep(2), 4000);
            setTimeout(() => runScenarioStep(3), 8000);
            setTimeout(() => runScenarioStep(4), 12000);
            setTimeout(() => {
                scenarioRunning = false;
                logActivity('✅ Full scenario completed! Check the Inspector Tools tab for all results.', 'info');
            }, 16000);
        }

        function runScenarioStep(step) {
            switch(step) {
                case 1:
                    logActivity('🎬 Step 1: Fetching current task status from MCP server...', 'info');
                    logActivity('💡 This calls the getTasksStatus tool and shows real task data', 'info');
                    callToolWithParams('getTasksStatus', {});
                    break;
                case 2:
                    logActivity('🎬 Step 2: Navigating to user profile...', 'info');
                    logActivity('💡 This tells the host app to navigate to a specific user page', 'info');
                    sendIntent('navigate-to-user', { userId: 'alice', action: 'view-profile', source: 'task-review' });
                    break;
                case 3:
                    logActivity('🎬 Step 3: Creating follow-up task...', 'info');
                    logActivity('💡 This creates a new task in the host application task system', 'info');
                    sendIntent('create-task', { 
                        title: 'Complete MCP-UI Integration Review', 
                        priority: 'high',
                        assignee: 'alice',
                        description: 'Review MCP-UI demo and provide UX feedback'
                    });
                    break;
                case 4:
                    logActivity('🎬 Step 4: Opening external documentation...', 'info');
                    logActivity('💡 This opens the MCP spec in a new browser tab via the host', 'info');
                    openExternalLink('https://spec.modelcontextprotocol.io/', 'MCP Specification');
                    break;
            }
        }

        // Listen for responses from host
        window.addEventListener('message', (event) => {
            if (event.data && event.data.type) {
                switch(event.data.type) {
                    case 'ui-message-received':
                        const messageId = event.data.payload?.messageId;
                        if (messageId) {
                            logActivity(\`📥 Host acknowledged message ID: \${messageId}\`, 'received');
                        }
                        break;
                        
                    case 'ui-message-response':
                        const responseId = event.data.payload?.messageId;
                        const responseData = event.data.payload?.data;
                        if (responseId && pendingRequests.has(responseId)) {
                            const request = pendingRequests.get(responseId);
                            pendingRequests.delete(responseId);
                            stats.responsesReceived++;
                            updateStats();
                            logActivity(\`✅ Response \${responseId}: \${JSON.stringify(responseData).substring(0, 100)}...\`, 'received');
                        }
                        break;
                        
                    default:
                        logActivity(\`📨 Received: \${event.data.type}\`, 'received');
                        break;
                }
            }
        });

        // Automatic size change detection
        if (window.ResizeObserver) {
            const resizeObserver = new ResizeObserver(entries => {
                for (let entry of entries) {
                    const { width, height } = entry.contentRect;
                    // Only send if size change is significant
                    if (Math.abs(width - (window.lastWidth || width)) > 10 || 
                        Math.abs(height - (window.lastHeight || height)) > 10) {
                        sendMessage('ui-size-change', { width: Math.round(width), height: Math.round(height) });
                        window.lastWidth = width;
                        window.lastHeight = height;
                    }
                }
            });
            resizeObserver.observe(document.body);
        }

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            updateStats();
            logActivity('🚀 MCP-UI Comprehensive Demo initialized', 'info');
            logActivity('📡 Ready to test all message types', 'info');
        });
    </script>
</body>
</html>
`;
      
      const uiResource = createUIResource({
        uri: 'ui://mcp-ui-comprehensive-demo',
        content: { type: 'rawHtml', htmlString: comprehensiveDemo },
        encoding: 'text',
      });

      return {
        content: [uiResource],
      };
    });

    // Intent Handler Tool
    server.registerTool('handleIntent', {
      title: 'Handle Intent',
      description: 'Processes intent messages from MCP-UI interfaces',
      inputSchema: {
        type: 'object',
        properties: {
          intent: { type: 'string', description: 'The intent action to process' },
          params: { type: 'object', description: 'Parameters for the intent' }
        },
        required: ['intent']
      },
    }, async (args) => {
      const { intent, params = {} } = args;
      
      switch (intent) {
        case 'create-task':
          return {
            content: [{
              type: 'text',
              text: `✅ Task created: "${params.title || 'New Task'}" assigned to ${params.assignee || 'unassigned'} with priority: ${params.priority || 'medium'}`
            }]
          };
        case 'navigate-to-user':
          return {
            content: [{
              type: 'text', 
              text: `🔍 Navigation to user ${params.userId || 'unknown'} profile initiated (action: ${params.action || 'view'})`
            }]
          };
        case 'generate-report':
          return {
            content: [{
              type: 'text',
              text: `📊 Generated ${params.type || 'standard'} report in ${params.format || 'html'} format`
            }]
          };
        case 'schedule-meeting':
          return {
            content: [{
              type: 'text',
              text: `📅 Meeting scheduled for ${(params.participants || []).join(', ')} - Topic: ${params.topic || 'General'}`
            }]
          };
        default:
          return {
            content: [{
              type: 'text',
              text: `🎯 Processed intent: ${intent} with params: ${JSON.stringify(params)}`
            }]
          };
      }
    });

    // Data Request Handler Tool
    server.registerTool('handleDataRequest', {
      title: 'Handle Data Request',
      description: 'Processes asynchronous data requests from MCP-UI interfaces',
      inputSchema: {
        type: 'object',
        properties: {
          requestType: { type: 'string', description: 'Type of data being requested' },
          params: { type: 'object', description: 'Parameters for the data request' },
          messageId: { type: 'number', description: 'Message ID for response tracking' }
        },
        required: ['requestType']
      },
    }, async (args) => {
      const { requestType, params = {}, messageId } = args;
      
      let responseData;
      
      switch (requestType) {
        case 'get-current-user':
          responseData = {
            id: 'current-user',
            name: 'MCP Inspector User',
            email: 'user@inspector.local',
            role: 'Developer',
            preferences: { theme: 'dark', notifications: true }
          };
          break;
        case 'get-team-status':
          responseData = {
            teamSize: 5,
            activeTasks: 12,
            completedToday: 3,
            members: [
              { name: 'Alice', status: 'online', tasks: 3 },
              { name: 'Bob', status: 'away', tasks: 2 },
              { name: 'Charlie', status: 'online', tasks: 4 }
            ]
          };
          if (params.includeMetrics) {
            responseData.metrics = {
              velocity: '85%',
              burndown: 'on-track',
              satisfaction: 4.2
            };
          }
          break;
        case 'get-project-data':
          responseData = {
            projectId: params.projectId || 'unknown',
            name: 'MCP Integration Project',
            progress: 75,
            milestones: 4,
            nextDeadline: '2024-02-15'
          };
          break;
        case 'get-system-stats':
          responseData = {
            uptime: '99.9%',
            responseTime: '120ms',
            activeConnections: 42,
            memoryUsage: '68%'
          };
          if (params.detailed) {
            responseData.details = {
              cpu: '23%',
              disk: '45%',
              network: '12MB/s'
            };
          }
          break;
        default:
          responseData = {
            requestType,
            timestamp: new Date().toISOString(),
            params,
            status: 'processed'
          };
      }
      
      return {
        content: [{
          type: 'text',
          text: `📊 Data response for ${requestType}${messageId ? ` (ID: ${messageId})` : ''}: ${JSON.stringify(responseData, null, 2)}`
        }]
      };
    });

    // Task Status Tool
    server.registerTool('getTasksStatus', {
      title: 'Get Tasks Status',
      description: 'Retrieves current status of all tasks in the system',
      inputSchema: {},
    }, async () => {
      const taskStatus = {
        total: 15,
        completed: 8,
        inProgress: 5,
        pending: 2,
        overdue: 1,
        recentActivity: [
          { task: 'MCP-UI Integration', status: 'completed', assignee: 'alice' },
          { task: 'API Documentation', status: 'in-progress', assignee: 'bob' },
          { task: 'Unit Tests', status: 'pending', assignee: 'charlie' }
        ]
      };
      
      return {
        content: [{
          type: 'text',
          text: `📊 Task Status Summary:\n${JSON.stringify(taskStatus, null, 2)}`
        }]
      };
    });

    // Team Communication Tool
    server.registerTool('nudgeTeamMember', {
      title: 'Nudge Team Member',
      description: 'Sends a friendly reminder to a team member about pending tasks',
      inputSchema: {
        type: 'object',
        properties: {
          member: { type: 'string', description: 'Team member to nudge' },
          message: { type: 'string', description: 'Optional custom message' }
        },
        required: ['member']
      },
    }, async (args) => {
      const { member, message } = args;
      const defaultMessage = `Hey ${member}! Just a friendly reminder about your pending tasks. 😊`;
      
      return {
        content: [{
          type: 'text',
          text: `📨 Nudged ${member}! They have been notified about their pending tasks.\nMessage: ${message || defaultMessage}`
        }]
      };
    });

    server.registerTool('showRawHtml', {
      title: 'Show Raw HTML',
      description: 'Creates a UI resource displaying raw HTML.',
      inputSchema: {},
    }, async () => {
      const uiResource = createUIResource({
        uri: 'ui://raw-html-demo',
        content: { type: 'rawHtml', htmlString: '<div><h1>Hello from Raw HTML</h1><p>This is a paragraph with <b>bold</b> and <i>italic</i> text.</p></div>' },
        encoding: 'text',
      });

      return {
        content: [uiResource],
      };
    });

    server.registerTool('showRemoteDom', {
      title: 'Show Remote DOM',
      description: 'Creates a UI resource displaying a remote DOM script.',
      inputSchema: {},
    }, async () => {
      const remoteDomScript = `
        const p = document.createElement('ui-text');
        p.textContent = 'This is a remote DOM element from the server.';
        root.appendChild(p);
      `;
      const uiResource = createUIResource({
        uri: 'ui://remote-dom-demo',
        content: {
          type: 'remoteDom',
          script: remoteDomScript,
          framework: 'react',
        },
        encoding: 'text',
      });

      return {
        content: [uiResource],
      };
    });
  
    // Connect the server instance to the transport for this session.
    await server.connect(transport);
  } else {
    return res.status(400).json({
      error: { message: 'Bad Request: No valid session ID provided' },
    });
  }

  // Handle the client's request using the session's transport.
  await transport.handleRequest(req, res, req.body);
});

// A separate, reusable handler for GET and DELETE requests.
const handleSessionRequest = async (req: express.Request, res: express.Response) => {
  const sessionId = req.headers['mcp-session-id'] as string | undefined;
  console.log('sessionId', sessionId);
  if (!sessionId || !transports[sessionId]) {
    return res.status(404).send('Session not found');
  }
  
  const transport = transports[sessionId];
  await transport.handleRequest(req, res);
};

// GET handles the long-lived stream for server-to-client messages.
app.get('/mcp', handleSessionRequest);

// DELETE handles explicit session termination from the client.
app.delete('/mcp', handleSessionRequest);

app.listen(port, () => {
  console.log(`TypeScript MCP server listening at http://localhost:${port}`);
});
