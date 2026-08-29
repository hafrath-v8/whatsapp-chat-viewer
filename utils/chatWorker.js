// Web Worker for parsing large chat files with high performance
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

  // Support both 12-hour and 24-hour formats
  const messageRegex = /^(\d{2}\/\d{2}\/\d{4}),\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*(AM|PM|am|pm)?\s*-\s*([^:]+):\s*(.*)$/;
  
  // Process lines in chunks for better performance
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

        const [, date, time, meridiem, sender, content] = match;
        currentDate = date;
        
        currentMessage = {
          id: index,
          date: date,
          timestamp: formatTime(time, meridiem),
          sender: sender.trim(),
          content: content,
          isSentByMe: false,
          isSystem: false
        };
      } else {
        // Check for system messages
        if (isSystemMessage(trimmedLine)) {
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
        } else if (currentMessage && !currentMessage.isSystem) {
          // Continuation of previous message (multi-line)
          currentMessage.content += '\n' + trimmedLine;
        } else if (currentMessage && currentMessage.isSystem) {
          // Multiple system messages
          currentMessage.content += '\n' + trimmedLine;
        } else {
          // Standalone line without date - could be system or orphan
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

  // Batch process sender identification for performance
  // CHANGE 'AFLAL AHMED' to YOUR name
  const yourNames = ['you', 'AFLAL AHMED', 'aflal', 'aflal ahmed', 'Haf_', 'haf'];
  const senderMap = new Map();
  
  for (let i = 0; i < messages.length; i++) {
    if (!messages[i].isSystem && messages[i].sender) {
      const senderLower = messages[i].sender.toLowerCase();
      
      // Check if we already processed this sender
      if (senderMap.has(senderLower)) {
        messages[i].isSentByMe = senderMap.get(senderLower);
      } else {
        const isMe = yourNames.some(name => senderLower.includes(name.toLowerCase()));
        senderMap.set(senderLower, isMe);
        messages[i].isSentByMe = isMe;
      }
    }
  }

  return messages;
}

// Convert 12-hour time to 24-hour format
function formatTime(time, meridiem) {
  if (!meridiem) return time;
  
  let [hours, minutes] = time.split(':').map(Number);
  const isPM = meridiem.toLowerCase() === 'pm';
  
  if (isPM && hours !== 12) {
    hours += 12;
  } else if (!isPM && hours === 12) {
    hours = 0;
  }
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// Enhanced system message detection
function isSystemMessage(line) {
  const systemPatterns = [
    'Messages and calls are end-to-end encrypted',
    'changed the subject',
    'changed this group',
    'added',
    'removed',
    'left',
    'security code',
    'You deleted this message',
    'deleted this message',
    'This message was edited',
    'message was edited',
    'changed their phone number',
    'changed their name',
    'created this group',
    'joined using this group',
    'was added',
    'were added',
    'is now an admin',
    'is no longer an admin',
    'changed the group description',
    'changed the group icon',
    'Missed voice call',
    'Missed video call',
    'Video call',
    'Voice call'
  ];
  
  return systemPatterns.some(pattern => line.includes(pattern));
}