
export function parseWhatsAppChat(content) {
  const lines = content.split('\n');
  const messages = [];
  let currentMessage = null;
  let currentDate = null;

  const messageRegex = /^(\d{2}\/\d{2}\/\d{4}),\s+(\d{1,2}:\d{2})\s*-\s*([^:]+):\s*(.*)$/;
  
  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return;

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
          date: currentDate || '12/03/2026',
          timestamp: '',
          sender: 'System',
          content: trimmedLine,
          isSystem: true
        };
      }
    }
  });

  if (currentMessage) {
    messages.push(currentMessage);
  }

  const yourNames = ['you', 'Haf_', 'haf'];
  messages.forEach(msg => {
    if (!msg.isSystem) {
      const senderLower = msg.sender.toLowerCase();
      msg.isSentByMe = yourNames.some(name => senderLower.includes(name.toLowerCase()));
    }
  });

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
