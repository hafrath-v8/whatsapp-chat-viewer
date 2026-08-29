// Web Worker for parsing large chat files
self.onmessage = function(e) {
  const content = e.data;
  const messages = parseLargeChat(content);
  self.postMessage({ messages });
};

function parseLargeChat(content) {
  const lines = content.split('\n');
  const messages = [];
  let currentMessage = null;
  let currentDate = null;

  const messageRegex = /^(\d{2}\/\d{2}\/\d{4}),\s+(\d{1,2}:\d{2})\s*-\s*([^:]+):\s*(.*)$/;
  
  // Process lines in chunks
  const CHUNK_SIZE = 10000;
  
  for (let startIndex = 0; startIndex < lines.length; startIndex += CHUNK_SIZE) {
    const endIndex = Math.min(startIndex + CHUNK_SIZE, lines.length);
    
    for (let index = startIndex; index < endIndex; index++) {
      const trimmedLine = lines[index].trim();
      if (!trimmedLine) continue;

      const match = trimmedLine.match(messageRegex);

      if (match) {
        if (currentMessage) {
          messages.push(currentMessage);
        }

        const [, date, time, sender, content] = match;
        currentDate = date;
        
        currentMessage = {
          id: index,
          date: date,
          timestamp: time,
          sender: sender.trim(),
          content: content,
          isSentByMe: false,
          isSystem: false
        };
      } else {
        if (currentMessage && !isSystemMessage(trimmedLine)) {
          currentMessage.content += '\n' + trimmedLine;
        } else {
          if (currentMessage) {
            messages.push(currentMessage);
          }
          
          currentMessage = {
            id: index,
            date: currentDate || '',
            timestamp: '',
            sender: 'System',
            content: trimmedLine,
            isSystem: true
          };
        }
      }
    }
    
    // Report progress
    const progress = Math.round((endIndex / lines.length) * 100);
    self.postMessage({ progress });
  }

  if (currentMessage) {
    messages.push(currentMessage);
  }

  // Batch process sender identification
  const yourNames = ['you', 'Haf_', 'haf'];
  for (let i = 0; i < messages.length; i++) {
    if (!messages[i].isSystem) {
      const senderLower = messages[i].sender.toLowerCase();
      messages[i].isSentByMe = yourNames.some(name => 
        senderLower.includes(name.toLowerCase())
      );
    }
  }

  return messages;
}

function isSystemMessage(line) {
  return line.includes('Messages and calls are end-to-end encrypted') ||
         line.includes('changed the subject') ||
         line.includes('added') ||
         line.includes('removed') ||
         line.includes('left') ||
         line.includes('changed this group') ||
         line.includes('security code');
}