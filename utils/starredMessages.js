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
        resolve(data ? data.messageIds : []);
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

// Toggle star on a message
export async function toggleStarMessage(messageId, currentStarred) {
  let updatedStarred;
  
  if (currentStarred.includes(messageId)) {
    updatedStarred = currentStarred.filter(id => id !== messageId);
  } else {
    updatedStarred = [...currentStarred, messageId];
  }
  
  await saveStarredMessages(updatedStarred);
  return updatedStarred;
}

// Check if a message is starred
export function isMessageStarred(messageId, starredIds) {
  return starredIds.includes(messageId);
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
        console.log('Starred messages store created');
      }
    };
  });
}