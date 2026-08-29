// Utility functions for starred messages

// Save starred messages to IndexedDB
export async function saveStarredMessages(starredIds) {
  try {
    const db = await openStarredDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['starred'], 'readwrite');
      const objectStore = transaction.objectStore('starred');
      
      const data = {
        id: 'starredMessages',
        messageIds: starredIds,
        count: starredIds.length,
        updatedAt: new Date().toISOString()
      };
      
      const request = objectStore.put(data);
      
      request.onsuccess = () => {
        console.log(`Saved ${starredIds.length} starred messages`);
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Error saving starred messages:', request.error);
        reject(request.error);
      };
      
      transaction.oncomplete = () => {
        console.log('Starred messages transaction completed');
      };
      
      transaction.onerror = () => {
        console.error('Starred messages transaction error:', transaction.error);
        reject(transaction.error);
      };
    });
  } catch (error) {
    console.error('Failed to save starred messages:', error);
    throw error;
  }
}

// Load starred messages from IndexedDB
export async function loadStarredMessages() {
  try {
    const db = await openStarredDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['starred'], 'readonly');
      const objectStore = transaction.objectStore('starred');
      
      const request = objectStore.get('starredMessages');
      
      request.onsuccess = () => {
        const data = request.result;
        const messageIds = data ? data.messageIds : [];
        console.log(`Loaded ${messageIds.length} starred messages`);
        resolve(messageIds);
      };
      
      request.onerror = () => {
        console.error('Error loading starred messages:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to load starred messages:', error);
    return [];
  }
}

// Toggle star on a single message
export async function toggleStarMessage(messageId, currentStarred) {
  let updatedStarred;
  
  if (currentStarred.includes(messageId)) {
    // Remove star
    updatedStarred = currentStarred.filter(id => id !== messageId);
    console.log(`Star removed from message ${messageId}`);
  } else {
    // Add star
    updatedStarred = [...currentStarred, messageId];
    console.log(`Star added to message ${messageId}`);
  }
  
  await saveStarredMessages(updatedStarred);
  return updatedStarred;
}

// Toggle multiple messages at once
export async function toggleMultipleStars(messageIds, currentStarred) {
  let updatedStarred = [...currentStarred];
  
  messageIds.forEach(messageId => {
    if (updatedStarred.includes(messageId)) {
      updatedStarred = updatedStarred.filter(id => id !== messageId);
    } else {
      updatedStarred.push(messageId);
    }
  });
  
  await saveStarredMessages(updatedStarred);
  return updatedStarred;
}

// Add a single star
export async function addStar(messageId, currentStarred) {
  if (currentStarred.includes(messageId)) {
    return currentStarred;
  }
  
  const updatedStarred = [...currentStarred, messageId];
  await saveStarredMessages(updatedStarred);
  return updatedStarred;
}

// Remove a single star
export async function removeStar(messageId, currentStarred) {
  if (!currentStarred.includes(messageId)) {
    return currentStarred;
  }
  
  const updatedStarred = currentStarred.filter(id => id !== messageId);
  await saveStarredMessages(updatedStarred);
  return updatedStarred;
}

// Clear all stars
export async function clearAllStars() {
  await saveStarredMessages([]);
  return [];
}

// Check if a message is starred
export function isMessageStarred(messageId, starredIds) {
  return starredIds.includes(messageId);
}

// Get starred count
export function getStarredCount(starredIds) {
  return starredIds.length;
}

// Get starred messages from full messages array
export function getStarredMessages(messages, starredIds) {
  return messages.filter(msg => starredIds.includes(msg.id));
}

// Export starred messages as JSON
export function exportStarredAsJSON(starredMessages) {
  try {
    const data = {
      exportedAt: new Date().toISOString(),
      count: starredMessages.length,
      messages: starredMessages
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'starred_messages.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log('Starred messages exported as JSON');
    return true;
  } catch (error) {
    console.error('Error exporting starred messages:', error);
    return false;
  }
}

// Export starred messages as TXT
export function exportStarredAsTXT(starredMessages) {
  try {
    let content = '⭐ Starred Messages Export\n';
    content += `Exported: ${new Date().toLocaleString()}\n`;
    content += '='.repeat(50) + '\n\n';
    
    starredMessages.forEach((msg, index) => {
      content += `${index + 1}. ${msg.sender} (${msg.date} ${msg.timestamp})\n`;
      content += `${msg.content}\n`;
      content += '-'.repeat(40) + '\n\n';
    });
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'starred_messages.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log('Starred messages exported as TXT');
    return true;
  } catch (error) {
    console.error('Error exporting starred messages:', error);
    return false;
  }
}

// Get starred messages statistics
export function getStarredStats(starredMessages) {
  if (!starredMessages || starredMessages.length === 0) {
    return null;
  }
  
  const senderStats = {};
  starredMessages.forEach(msg => {
    if (msg.sender) {
      senderStats[msg.sender] = (senderStats[msg.sender] || 0) + 1;
    }
  });
  
  return {
    totalStarred: starredMessages.length,
    senderStats,
    oldestStar: starredMessages[0],
    newestStar: starredMessages[starredMessages.length - 1],
    uniqueSenders: Object.keys(senderStats).length
  };
}

// Open or create starred messages database
function openStarredDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('WhatsAppStarredDB', 1);
    
    request.onerror = () => {
      console.error('Error opening starred DB:', request.error);
      reject(request.error);
    };
    
    request.onsuccess = () => {
      resolve(request.result);
    };
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      if (!db.objectStoreNames.contains('starred')) {
        const objectStore = db.createObjectStore('starred', { keyPath: 'id' });
        objectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        objectStore.createIndex('count', 'count', { unique: false });
        console.log('Starred messages store created');
      }
    };
  });
}