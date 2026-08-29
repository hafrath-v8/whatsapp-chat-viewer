export function parseWhatsAppChat(content) {
  const lines = content.split('\n');
  const messages = [];
  let currentMessage = null;
  let currentDate = null;

  // Support multiple date formats:
  // 2/21/26, 11:29 PM (M/D/YY with AM/PM)
  // 21/02/2026, 23:34 (DD/MM/YYYY 24-hour)
  // 02/06/2025, 10:45 pm (DD/MM/YYYY with AM/PM)
  const messageRegex = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*(AM|PM|am|pm)?\s*-\s*([^:]+):\s*(.*)$/;
  
  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return;

    const match = trimmedLine.match(messageRegex);

    if (match) {
      if (currentMessage) {
        messages.push(currentMessage);
      }

      const [, date, time, meridiem, sender, content] = match;
      currentDate = normalizeDate(date);
      
      currentMessage = {
        id: Number(index), // Ensure number type
        date: currentDate,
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
          id: Number(index),
          date: currentDate || '',
          timestamp: '',
          sender: 'System',
          content: trimmedLine,
          isSystem: true
        };
      } else if (currentMessage && !currentMessage.isSystem) {
        // Continuation of previous message (multi-line)
        currentMessage.content += '\n' + trimmedLine;
      } else {
        // Standalone line
        currentMessage = {
          id: Number(index),
          date: currentDate || '',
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

  // YOUR NAMES - Both 'Haf_' and '.' are YOU (right side)
  const yourNames = ['haf_', 'haf', 'hafrath', '.', 'you'];
  
  messages.forEach(msg => {
    if (!msg.isSystem && msg.sender) {
      const senderLower = msg.sender.toLowerCase();
      msg.isSentByMe = yourNames.some(name => 
        senderLower === name || senderLower.includes(name)
      );
    }
  });

  return messages;
}

// Normalize date to DD/MM/YYYY format
function normalizeDate(dateStr) {
  const parts = dateStr.split('/');
  
  if (parts.length !== 3) return dateStr;
  
  let day = parts[0];
  let month = parts[1];
  let year = parts[2];
  
  // Handle 2-digit year (YY -> YYYY)
  if (year.length === 2) {
    year = '20' + year;
  }
  
  // Handle 1-digit year
  if (year.length === 1) {
    year = '200' + year;
  }
  
  // Pad day and month with leading zeros
  day = day.padStart(2, '0');
  month = month.padStart(2, '0');
  
  return `${day}/${month}/${year}`;
}

// Convert 12-hour time to 24-hour format
function formatTime(time, meridiem) {
  if (!meridiem) {
    // Already in 24-hour format
    const [hours, minutes] = time.split(':').map(Number);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }
  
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