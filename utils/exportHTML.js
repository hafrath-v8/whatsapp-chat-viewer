// Utility function to export chat as HTML file

export function exportChatAsHTML(messages, fileName) {
  if (!messages || messages.length === 0) return;

  // Generate HTML content
  const htmlContent = generateHTMLContent(messages, fileName);
  
  // Create blob and download
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName.replace('.txt', '') || 'whatsapp_chat'}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  
  console.log('Chat exported as HTML');
  return true;
}

function generateHTMLContent(messages, fileName) {
  const contactName = fileName.replace('.txt', '').replace(/whatsapp chat with /i, '');
  
  // Generate message HTML
  const messagesHTML = messages.map((message, index) => {
    if (message.isSystem) {
      return `
        <div class="message system-message">
          <div class="system-content">${escapeHTML(message.content)}</div>
        </div>
      `;
    }
    
    const messageClass = message.isSentByMe ? 'sent' : 'received';
    const senderName = message.isSentByMe ? 'You' : message.sender;
    
    return `
      <div class="message ${messageClass}">
        <div class="message-bubble">
          ${!message.isSentByMe ? `<div class="sender">${escapeHTML(senderName)}</div>` : ''}
          <div class="content">${escapeHTML(message.content)}</div>
          <div class="meta">
            <span class="time">${message.timestamp || ''}</span>
            ${message.isSentByMe ? '<span class="tick">✓✓</span>' : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WhatsApp Chat - ${escapeHTML(contactName)}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
        'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
      background: #e5ddd5;
      padding: 20px;
      line-height: 1.6;
    }
    
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    
    .header {
      background: #075e54;
      color: white;
      padding: 20px;
      text-align: center;
    }
    
    .header h1 {
      font-size: 24px;
      margin-bottom: 5px;
    }
    
    .header p {
      font-size: 14px;
      opacity: 0.8;
    }
    
    .chat {
      padding: 20px;
      background: #e5ddd5;
      min-height: 500px;
    }
    
    .date-separator {
      text-align: center;
      margin: 20px 0;
    }
    
    .date-badge {
      background: #e1f5fe;
      color: #333;
      padding: 5px 15px;
      border-radius: 10px;
      font-size: 12px;
      display: inline-block;
    }
    
    .message {
      display: flex;
      margin: 10px 0;
    }
    
    .message.sent {
      justify-content: flex-end;
    }
    
    .message.received {
      justify-content: flex-start;
    }
    
    .message-bubble {
      max-width: 60%;
      padding: 8px 12px;
      border-radius: 10px;
      position: relative;
      box-shadow: 0 1px 1px rgba(0,0,0,0.1);
    }
    
    .message.sent .message-bubble {
      background: #dcf8c6;
      border-top-right-radius: 0;
    }
    
    .message.received .message-bubble {
      background: white;
      border-top-left-radius: 0;
    }
    
    .sender {
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 3px;
      color: #075e54;
    }
    
    .content {
      font-size: 14px;
      word-wrap: break-word;
      white-space: pre-wrap;
      color: #333;
    }
    
    .meta {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      color: #667;
      margin-top: 3px;
    }
    
    .tick {
      color: #34b7f1;
    }
    
    .system-message {
      text-align: center;
      margin: 15px 0;
    }
    
    .system-content {
      background: #fdf3c0;
      color: #333;
      padding: 8px 15px;
      border-radius: 10px;
      font-size: 12px;
      display: inline-block;
    }
    
    .footer {
      background: #f0f0f0;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #999;
    }
    
    @media (max-width: 600px) {
      .message-bubble {
        max-width: 85%;
      }
      
      .container {
        border-radius: 0;
      }
    }
    
    @media print {
      body {
        background: white;
        padding: 0;
      }
      
      .container {
        box-shadow: none;
        border-radius: 0;
      }
      
      .chat {
        min-height: auto;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>💬 WhatsApp Chat Export</h1>
      <p>${escapeHTML(contactName)}</p>
      <p>Exported: ${new Date().toLocaleString()}</p>
      <p>Total Messages: ${messages.length.toLocaleString()}</p>
    </div>
    
    <div class="chat">
      ${messagesHTML}
    </div>
    
    <div class="footer">
      <p>Exported using WhatsApp Chat Viewer</p>
      <p>© ${new Date().getFullYear()} - All rights reserved</p>
    </div>
  </div>
</body>
</html>
  `;
}

// Escape HTML special characters
function escapeHTML(text) {
  if (!text) return '';
  
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}