// IndexedDB utility for storing large chat data
const DB_NAME = 'WhatsAppChatDB';
const DB_VERSION = 2; // Increment version for new schema
const STORE_NAME = 'chats';
const SETTINGS_STORE = 'settings';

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
      
      // Create chat object store
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        objectStore.createIndex('fileName', 'fileName', { unique: false });
        objectStore.createIndex('savedAt', 'savedAt', { unique: false });
        console.log('Chat object store created');
      }
      
      // Create settings object store for theme, dark mode, etc.
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        const settingsStore = db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
        console.log('Settings object store created');
      }
    };
  });
}

// Save chat data to IndexedDB (with chunking for large data)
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
        lastMessage: messages.length > 0 ? messages[messages.length - 1] : null,
        firstMessage: messages.length > 0 ? messages[0] : null,
        totalSize: JSON.stringify(messages).length
      };
      
      const request = objectStore.put(chatData);
      
      request.onsuccess = () => {
        console.log(`Chat saved to IndexedDB: ${messages.length} messages (${(chatData.totalSize / 1024 / 1024).toFixed(2)} MB)`);
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Error saving to IndexedDB:', request.error);
        reject(request.error);
      };
      
      transaction.oncomplete = () => {
        console.log('Save transaction completed');
      };
      
      transaction.onerror = () => {
        console.error('Save transaction error:', transaction.error);
        reject(transaction.error);
      };
      
      transaction.onabort = () => {
        console.error('Save transaction aborted:', transaction.error);
        reject(transaction.error);
      };
    });
  } catch (error) {
    console.error('Failed to save to IndexedDB:', error);
    throw error;
  }
}

// Save partial messages (append to existing chat)
export async function appendMessagesToIndexedDB(newMessages) {
  try {
    const existingChat = await loadChatFromIndexedDB();
    if (existingChat && existingChat.messages) {
      const updatedMessages = [...existingChat.messages, ...newMessages];
      await saveChatToIndexedDB(updatedMessages, existingChat.fileName);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Failed to append messages:', error);
    return false;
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

// Load only metadata (without full messages)
export async function loadChatMetadata() {
  try {
    const chatData = await loadChatFromIndexedDB();
    if (chatData) {
      return {
        fileName: chatData.fileName,
        messageCount: chatData.messageCount,
        savedAt: chatData.savedAt,
        lastMessage: chatData.lastMessage,
        firstMessage: chatData.firstMessage,
        totalSize: chatData.totalSize
      };
    }
    return null;
  } catch (error) {
    console.error('Failed to load chat metadata:', error);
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

// Save settings (theme, dark mode, etc.)
export async function saveSetting(key, value) {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readwrite');
      const objectStore = transaction.objectStore(SETTINGS_STORE);
      
      const settingData = {
        key: key,
        value: value,
        updatedAt: new Date().toISOString()
      };
      
      const request = objectStore.put(settingData);
      
      request.onsuccess = () => {
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Error saving setting:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to save setting:', error);
    return false;
  }
}

// Load settings
export async function loadSetting(key) {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readonly');
      const objectStore = transaction.objectStore(SETTINGS_STORE);
      
      const request = objectStore.get(key);
      
      request.onsuccess = () => {
        const data = request.result;
        resolve(data ? data.value : null);
      };
      
      request.onerror = () => {
        console.error('Error loading setting:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to load setting:', error);
    return null;
  }
}

// Get storage info
export async function getStorageInfo() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const objectStore = transaction.objectStore(STORE_NAME);
      
      const getAllRequest = objectStore.getAll();
      
      getAllRequest.onsuccess = () => {
        const allChats = getAllRequest.result;
        let totalSize = 0;
        let totalMessages = 0;
        
        allChats.forEach(chat => {
          totalSize += chat.totalSize || JSON.stringify(chat.messages || []).length;
          totalMessages += chat.messageCount || 0;
        });
        
        resolve({
          chatCount: allChats.length,
          totalSizeBytes: totalSize,
          totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
          totalMessages: totalMessages,
          chats: allChats.map(chat => ({
            fileName: chat.fileName,
            messageCount: chat.messageCount,
            savedAt: chat.savedAt,
            lastMessage: chat.lastMessage ? chat.lastMessage.content?.substring(0, 50) : ''
          }))
        });
      };
      
      getAllRequest.onerror = () => {
        reject(getAllRequest.error);
      };
    });
  } catch (error) {
    console.error('Failed to get storage info:', error);
    return null;
  }
}

// Export chat data to file (with proper WhatsApp format)
export function exportChatToFile(messages, fileName) {
  try {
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

// Export as JSON
export function exportChatAsJSON(messages, fileName) {
  try {
    const jsonData = {
      fileName: fileName,
      exportedAt: new Date().toISOString(),
      messageCount: messages.length,
      messages: messages
    };
    
    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName.replace('.txt', '') || 'chat'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log('Chat exported as JSON');
    return true;
  } catch (error) {
    console.error('Error exporting JSON:', error);
    return false;
  }
}

// Clear entire database
export async function clearDatabase() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME, SETTINGS_STORE], 'readwrite');
      const chatStore = transaction.objectStore(STORE_NAME);
      const settingsStore = transaction.objectStore(SETTINGS_STORE);
      
      chatStore.clear();
      settingsStore.clear();
      
      transaction.oncomplete = () => {
        console.log('Database cleared');
        resolve(true);
      };
      
      transaction.onerror = () => {
        console.error('Error clearing database:', transaction.error);
        reject(transaction.error);
      };
    });
  } catch (error) {
    console.error('Failed to clear database:', error);
    throw error;
  }
}

// Check if IndexedDB is available
export function isIndexedDBAvailable() {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

// Get database size estimate
export async function getDatabaseSize() {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      return {
        usage: estimate.usage,
        quota: estimate.quota,
        usageMB: (estimate.usage / (1024 * 1024)).toFixed(2),
        quotaMB: (estimate.quota / (1024 * 1024)).toFixed(2),
        percentageUsed: ((estimate.usage / estimate.quota) * 100).toFixed(1)
      };
    }
    return null;
  } catch (error) {
    console.error('Failed to get database size:', error);
    return null;
  }
}