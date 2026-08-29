export function parseWhatsAppChat(content) {
  const lines = content.split('\n');
  const messages = [];
  let currentMessage = null;
  let currentDate = null;

  // Support both 12-hour and 24-hour formats
  const messageRegex = /^(\d{2}\/\d{2}\/\d{4}),\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*(AM|PM|am|pm)?\s*-\s*([^:]+):\s*(.*)$/;
  
  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return;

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
      if (trimmedLine.includes('Messages and calls are end-to-end encrypted') ||
          trimmedLine.includes('You deleted this message') ||
          trimmedLine.includes('This message was edited')) {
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
      } else if (currentMessage && !isSystemMessage(trimmedLine)) {
        // Continuation of previous message (multi-line)
        currentMessage.content += '\n' + trimmedLine;
      }
    }
  });

  if (currentMessage) {
    messages.push(currentMessage);
  }

  // Identify your messages - Change 'AFLAL AHMED' to YOUR name
  const yourNames = ['you', 'AFLAL AHMED', 'aflal', 'aflal ahmed'];
  messages.forEach(msg => {
    if (!msg.isSystem) {
      const senderLower = msg.sender.toLowerCase();
      msg.isSentByMe = yourNames.some(name => senderLower.includes(name.toLowerCase()));
    }
  });

  return messages;
}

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

function isSystemMessage(line) {
  return line.includes('Messages and calls are end-to-end encrypted') ||
         line.includes('changed the subject') ||
         line.includes('added') ||
         line.includes('removed') ||
         line.includes('left') ||
         line.includes('changed this group') ||
         line.includes('security code') ||
         line.includes('You deleted this message') ||
         line.includes('This message was edited') ||
         line.includes('deleted this message');
}