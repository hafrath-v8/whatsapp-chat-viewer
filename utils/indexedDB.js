// IndexedDB utility for storing large chat data
const DB_NAME = 'WhatsAppChatDB';
const DB_VERSION = 1;
const STORE_NAME = 'chats';

let dbInstance = null;

// Open or create the database
export function openDB() {
  return new Promise((resolve, reject) => {
    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('Error opening IndexedDB:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create object store if it doesn't exist
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        objectStore.createIndex('fileName', 'fileName', { unique: false });
        objectStore.createIndex('savedAt', 'savedAt', { unique: false });
        console.log('Object store created');
      }
    };
  });
}

// Save chat data to IndexedDB
export async function saveChatToIndexedDB(messages, fileName) {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const objectStore = transaction.objectStore(STORE_NAME);
      
      const chatData = {
        id: 'currentChat',
        messages: messages,
        fileName: fileName,
        messageCount: messages.length,
        savedAt: new Date().toISOString(),
        lastMessage: messages.length > 0 ? messages[messages.length - 1] : null
      };
      
      const request = objectStore.put(chatData);
      
      request.onsuccess = () => {
        console.log(`Chat saved to IndexedDB: ${messages.length} messages`);
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Error saving to IndexedDB:', request.error);
        reject(request.error);
      };
      
      transaction.oncomplete = () => {
        console.log('Transaction completed successfully');
      };
      
      transaction.onerror = () => {
        console.error('Transaction error:', transaction.error);
        reject(transaction.error);
      };
    });
  } catch (error) {
    console.error('Failed to save to IndexedDB:', error);
    throw error;
  }
}

// Load chat data from IndexedDB
export async function loadChatFromIndexedDB() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const objectStore = transaction.objectStore(STORE_NAME);
      
      const request = objectStore.get('currentChat');
      
      request.onsuccess = () => {
        const chatData = request.result;
        if (chatData && chatData.messages && chatData.messages.length > 0) {
          console.log(`Loaded from IndexedDB: ${chatData.messages.length} messages`);
          resolve(chatData);
        } else {
          resolve(null);
        }
      };
      
      request.onerror = () => {
        console.error('Error loading from IndexedDB:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to load from IndexedDB:', error);
    return null;
  }
}

// Delete chat data from IndexedDB
export async function deleteChatFromIndexedDB() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const objectStore = transaction.objectStore(STORE_NAME);
      
      const request = objectStore.delete('currentChat');
      
      request.onsuccess = () => {
        console.log('Chat deleted from IndexedDB');
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Error deleting from IndexedDB:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to delete from IndexedDB:', error);
    throw error;
  }
}

// Get storage info
export async function getStorageInfo() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const objectStore = transaction.objectStore(STORE_NAME);
      
      const countRequest = objectStore.count();
      const getAllRequest = objectStore.getAll();
      
      getAllRequest.onsuccess = () => {
        const allChats = getAllRequest.result;
        let totalSize = 0;
        
        allChats.forEach(chat => {
          totalSize += JSON.stringify(chat).length;
        });
        
        resolve({
          chatCount: countRequest.result || allChats.length,
          totalSizeBytes: totalSize,
          totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
          chats: allChats.map(chat => ({
            fileName: chat.fileName,
            messageCount: chat.messageCount,
            savedAt: chat.savedAt
          }))
        });
      };
      
      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to get storage info:', error);
    return null;
  }
}

// Export chat data to file
export function exportChatToFile(messages, fileName) {
  try {
    // Convert messages back to WhatsApp format
    let content = '';
    let lastDate = '';
    
    messages.forEach(message => {
      if (message.isSystem) {
        if (message.date && message.date !== lastDate) {
          content += `${message.date}, ${message.timestamp || '00:00'} - ${message.content}\n`;
          lastDate = message.date;
        } else {
          content += `${message.content}\n`;
        }
      } else {
        const dateStr = message.date || lastDate;
        const timeStr = message.timestamp || '00:00';
        content += `${dateStr}, ${timeStr} - ${message.sender}: ${message.content}\n`;
        if (message.date) {
          lastDate = message.date;
        }
      }
    });
    
    // Create and download file
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'whatsapp_chat_export.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log('Chat exported to file');
    return true;
  } catch (error) {
    console.error('Error exporting chat:', error);
    return false;
  }
}

// Clear entire database
export async function clearDatabase() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const objectStore = transaction.objectStore(STORE_NAME);
      
      const request = objectStore.clear();
      
      request.onsuccess = () => {
        console.log('Database cleared');
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Error clearing database:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to clear database:', error);
    throw error;
  }
}