import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bot, User, AlertCircle, Settings, X, CheckCircle, Zap, Sparkles } from 'lucide-react';
import './AIAgentChat.css'; // Import the CSS file

export default function AIAgentChat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello! I'm your AI agent. I can help you with:\n• Weather updates\n• Latest news\n• General questions\n\nWhat would you like to know?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [showSettings, setShowSettings] = useState(true);
  const [error, setError] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // disconnected, connecting, connected
  const [isTyping, setIsTyping] = useState(false);


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSubmit = async () => {
    if (!input.trim() || !webhookUrl.trim()) return;


    setError('');
    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);
    setIsTyping(true);


    try {
      setConnectionStatus('connecting');
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatInput: currentInput,
          sessionId: 'user_session_' + Date.now()
        })
      });


      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }


      const data = await response.json();
      setConnectionStatus('connected');
      
      // Handle different response formats from n8n
      let content = '';
      if (typeof data === 'string') {
        content = data;
      } else if (data.output) {
        content = data.output;
      } else if (data.message) {
        content = data.message;
      } else if (data.text) {
        content = data.text;
      } else if (data.response) {
        content = data.response;
      } else {
        content = JSON.stringify(data);
      }
      
      // Simulate typing effect
      setTimeout(() => {
        const assistantMessage = {
          role: 'assistant',
          content: content || 'I received your message but couldn\'t generate a response.'
        };
        
        setMessages(prev => [...prev, assistantMessage]);
        setIsTyping(false);
      }, 800);
    } catch (error) {
      console.error('Error:', error);
      setError(error.message);
      setConnectionStatus('disconnected');
      setIsTyping(false);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Connection error: ${error.message}

Please check:
• Is your n8n workflow active?
• Is the webhook URL correct?
• Are you using the full URL including http://localhost:5678?`
      }]);
    } finally {
      setIsLoading(false);
    }
  };


  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };


  return (
    <div className="chat-container">
      {/* Animated background elements */}
      <div className="background-elements">
        <div className="background-element bg-purple"></div>
        <div className="background-element bg-pink"></div>
        <div className="background-element bg-indigo"></div>
      </div>

      {/* Header */}
      <div className="chat-header">
        <div className="header-content">
          <div className="header-info">
            <div className="agent-avatar">
              <div className="agent-icon-container">
                <Bot className="agent-icon" />
              </div>
              <div className="status-indicator">
                <div className="status-dot"></div>
              </div>
            </div>
            <div>
              <h1 className="agent-title">AI Agent Assistant</h1>
              <div className="connection-status">
                <div className={`status-dot-small ${
                  connectionStatus === 'connected' ? 'status-connected' : 
                  connectionStatus === 'connecting' ? 'status-connecting' : 
                  'status-disconnected'
                }`}></div>
                <span className="status-text">{connectionStatus}</span>
              </div>
              <div className="powered-by">
                <Sparkles className="w-3 h-3" />
                <span>Powered by n8n</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="settings-toggle"
          >
            {showSettings ? (
              <>
                <X className="w-5 h-5" /> 
                <span className="settings-toggle-text">Hide Settings</span>
              </>
            ) : (
              <>
                <Settings className="w-5 h-5" /> 
                <span className="settings-toggle-text">Show Settings</span>
              </>
            )}
          </button>
        </div>
      </div>


      {/* Settings Panel */}
      {showSettings && (
        <div className="settings-panel">
          <div className="settings-content">
            <div className="settings-header">
              <h3 className="settings-title">
                <Settings className="w-5 h-5" />
                Webhook Configuration
              </h3>
              <div className="connection-status">
                <div className={`status-dot-small ${
                  connectionStatus === 'connected' ? 'status-connected' : 
                  connectionStatus === 'connecting' ? 'status-connecting' : 
                  'status-disconnected'
                }`}></div>
                <span className="status-text">{connectionStatus}</span>
              </div>
            </div>
            
            <div className="url-input-container">
              <label className="url-label">
                n8n Webhook URL
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="http://localhost:5678/webhook/..."
                  className="url-input"
                />
                {webhookUrl && (
                  <CheckCircle className="check-icon" />
                )}
              </div>
            </div>
            
            <div className="instructions-card">
              <h4 className="instructions-title">
                <Zap className="w-5 h-5 text-blue-400" />
                How to get your webhook URL
              </h4>
              <div className="instructions-grid">
                <div className="instruction-step">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <p className="step-title">Open n8n workflow</p>
                    <p className="step-description">Navigate to your chat workflow</p>
                  </div>
                </div>
                <div className="instruction-step">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <p className="step-title">Click "Example Chat" node</p>
                    <p className="step-description">Find the webhook configuration</p>
                  </div>
                </div>
                <div className="instruction-step">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <p className="step-title">Copy Production URL</p>
                    <p className="step-description">Make sure it starts with http://localhost:5678</p>
                  </div>
                </div>
                <div className="instruction-step">
                  <div className="step-number">4</div>
                  <div className="step-content">
                    <p className="step-title">Paste here</p>
                    <p className="step-description">Enter in the field above</p>
                  </div>
                </div>
              </div>
            </div>
            
            {error && (
              <div className="error-card">
                <AlertCircle className="error-icon" />
                <div className="error-content">
                  <p className="error-title">Connection Error</p>
                  <p className="error-message">{error}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}


      {/* Messages */}
      <div className="messages-container">
        <div className="messages-content">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message ${message.role}`}
            >
              {message.role === 'assistant' && (
                <div className="message-avatar avatar-assistant">
                  <Bot className="w-6 h-6 text-white" />
                </div>
              )}
              <div className={`message-content ${message.role}`}>
                <p className="message-text">{message.content}</p>
              </div>
              {message.role === 'user' && (
                <div className="message-avatar avatar-user">
                  <User className="w-6 h-6 text-white" />
                </div>
              )}
            </div>
          ))}
          {(isLoading || isTyping) && (
            <div className="message assistant">
              <div className="message-avatar avatar-assistant">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div className="message-content assistant typing-indicator">
                <div className="typing-dots">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
                <span className="typing-text">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>


      {/* Input */}
      <div className="input-container">
        <div className="input-content">
          {!webhookUrl && (
            <div className="warning-message">
              <p className="warning-text">
                <AlertCircle className="w-5 h-5" />
                Please enter your webhook URL in the settings to start chatting
              </p>
            </div>
          )}
          <div className="input-form">
            <div className="input-wrapper">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={webhookUrl ? "Type your message here..." : "Configure webhook URL first"}
                disabled={!webhookUrl || isLoading}
                className="message-input"
              />
              {input && (
                <div className="input-length">
                  <span>{input.length}</span>
                </div>
              )}
            </div>
            <button
              onClick={handleSubmit}
              disabled={!input.trim() || !webhookUrl || isLoading}
              className="send-button"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Send className="send-icon" />
              )}
            </button>
          </div>
          <div className="footer-text">
            AI Agent Assistant • Secure & Private • Powered by Advanced AI
          </div>
        </div>
      </div>
    </div>
  );
}