// IndexedDB utility for storing large chat data - OPTIMIZED FOR SPEED
const DB_NAME = 'WhatsAppChatDB';
const DB_VERSION = 3;
const STORE_NAME = 'chats';
const SETTINGS_STORE = 'settings';
const CHUNK_STORE = 'messageChunks';
const CHUNK_SIZE = 1000; // Store in chunks of 1000 messages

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
      }
      
      // Create settings store
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
      }
      
      // Create chunk store for fast loading
      if (!db.objectStoreNames.contains(CHUNK_STORE)) {
        const chunkStore = db.createObjectStore(CHUNK_STORE, { keyPath: 'chunkId' });
        chunkStore.createIndex('chatId', 'chatId', { unique: false });
      }
    };
  });
}

// ✅ FAST SAVE: Store messages in chunks
export async function saveChatToIndexedDB(messages, fileName) {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME, CHUNK_STORE], 'readwrite');
      const objectStore = transaction.objectStore(STORE_NAME);
      const chunkStore = transaction.objectStore(CHUNK_STORE);
      
      // Save metadata only (not full messages)
      const chatData = {
        id: 'currentChat',
        fileName: fileName,
        messageCount: messages.length,
        savedAt: new Date().toISOString(),
        chunkCount: Math.ceil(messages.length / CHUNK_SIZE),
        totalSize: JSON.stringify(messages).length
      };
      
      objectStore.put(chatData);
      
      // Clear old chunks
      chunkStore.clear();
      
      // Save messages in chunks
      for (let i = 0; i < messages.length; i += CHUNK_SIZE) {
        const chunk = messages.slice(i, i + CHUNK_SIZE);
        chunkStore.put({
          chunkId: `chunk-${Math.floor(i / CHUNK_SIZE)}`,
          chatId: 'currentChat',
          startIndex: i,
          messages: chunk
        });
      }
      
      transaction.oncomplete = () => {
        console.log(`Saved ${messages.length} messages in ${Math.ceil(messages.length / CHUNK_SIZE)} chunks`);
        resolve(true);
      };
      
      transaction.onerror = () => {
        reject(transaction.error);
      };
    });
  } catch (error) {
    console.error('Failed to save:', error);
    throw error;
  }
}

// ✅ FAST LOAD: Load only metadata first
export async function loadChatMetadata() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const objectStore = transaction.objectStore(STORE_NAME);
      
      const request = objectStore.get('currentChat');
      
      request.onsuccess = () => {
        resolve(request.result || null);
      };
      
      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to load metadata:', error);
    return null;
  }
}

// ✅ FAST LOAD: Load specific chunk
export async function loadMessageChunk(chunkIndex) {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([CHUNK_STORE], 'readonly');
      const chunkStore = transaction.objectStore(CHUNK_STORE);
      
      const request = chunkStore.get(`chunk-${chunkIndex}`);
      
      request.onsuccess = () => {
        resolve(request.result?.messages || []);
      };
      
      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Failed to load chunk:', error);
    return [];
  }
}

// ✅ FAST LOAD: Load all chunks progressively
export async function loadChatFromIndexedDB() {
  try {
    const metadata = await loadChatMetadata();
    if (!metadata) return null;
    
    const allMessages = [];
    const chunkCount = metadata.chunkCount || Math.ceil(metadata.messageCount / CHUNK_SIZE);
    
    // Load chunks in parallel for speed
    const chunkPromises = [];
    for (let i = 0; i < chunkCount; i++) {
      chunkPromises.push(loadMessageChunk(i));
    }
    
    const chunks = await Promise.all(chunkPromises);
    chunks.forEach(chunk => allMessages.push(...chunk));
    
    return {
      ...metadata,
      messages: allMessages
    };
  } catch (error) {
    console.error('Failed to load all chunks:', error);
    return null;
  }
}

// ✅ FAST: Load only a range of messages
export async function loadMessageRange(startIndex, endIndex) {
  try {
    const startChunk = Math.floor(startIndex / CHUNK_SIZE);
    const endChunk = Math.floor(endIndex / CHUNK_SIZE);
    
    const messages = [];
    
    for (let i = startChunk; i <= endChunk; i++) {
      const chunk = await loadMessageChunk(i);
      messages.push(...chunk);
    }
    
    const startOffset = startIndex % CHUNK_SIZE;
    const endOffset = messages.length - ((endChunk - startChunk + 1) * CHUNK_SIZE - (endIndex % CHUNK_SIZE));
    
    return messages.slice(startOffset, endOffset);
  } catch (error) {
    console.error('Failed to load range:', error);
    return [];
  }
}

// ✅ FAST: Append new message
export async function appendMessageToIndexedDB(newMessage) {
  try {
    const metadata = await loadChatMetadata();
    if (!metadata) return false;
    
    const lastChunkIndex = metadata.chunkCount - 1;
    const lastChunk = await loadMessageChunk(lastChunkIndex);
    
    if (lastChunk.length < CHUNK_SIZE) {
      // Add to existing chunk
      lastChunk.push(newMessage);
      const db = await openDB();
      
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([CHUNK_STORE, STORE_NAME], 'readwrite');
        const chunkStore = transaction.objectStore(CHUNK_STORE);
        const objectStore = transaction.objectStore(STORE_NAME);
        
        chunkStore.put({
          chunkId: `chunk-${lastChunkIndex}`,
          chatId: 'currentChat',
          startIndex: lastChunkIndex * CHUNK_SIZE,
          messages: lastChunk
        });
        
        objectStore.put({
          ...metadata,
          messageCount: metadata.messageCount + 1,
          savedAt: new Date().toISOString()
        });
        
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
      });
    } else {
      // Create new chunk
      const db = await openDB();
      
      return new Promise((resolve, reject) => {
        const transaction = db.transaction([CHUNK_STORE, STORE_NAME], 'readwrite');
        const chunkStore = transaction.objectStore(CHUNK_STORE);
        const objectStore = transaction.objectStore(STORE_NAME);
        
        chunkStore.put({
          chunkId: `chunk-${lastChunkIndex + 1}`,
          chatId: 'currentChat',
          startIndex: (lastChunkIndex + 1) * CHUNK_SIZE,
          messages: [newMessage]
        });
        
        objectStore.put({
          ...metadata,
          messageCount: metadata.messageCount + 1,
          chunkCount: metadata.chunkCount + 1,
          savedAt: new Date().toISOString()
        });
        
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
      });
    }
  } catch (error) {
    console.error('Failed to append message:', error);
    return false;
  }
}

// Delete chat data
export async function deleteChatFromIndexedDB() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME, CHUNK_STORE], 'readwrite');
      const objectStore = transaction.objectStore(STORE_NAME);
      const chunkStore = transaction.objectStore(CHUNK_STORE);
      
      objectStore.delete('currentChat');
      chunkStore.clear();
      
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.error('Failed to delete:', error);
    throw error;
  }
}

// Save settings
export async function saveSetting(key, value) {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([SETTINGS_STORE], 'readwrite');
      const objectStore = transaction.objectStore(SETTINGS_STORE);
      
      objectStore.put({
        key: key,
        value: value,
        updatedAt: new Date().toISOString()
      });
      
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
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
      
      request.onsuccess = () => resolve(request.result?.value || null);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    return null;
  }
}

// Get storage info
export async function getStorageInfo() {
  try {
    const metadata = await loadChatMetadata();
    const db = await openDB();
    
    return new Promise((resolve) => {
      const transaction = db.transaction([CHUNK_STORE], 'readonly');
      const chunkStore = transaction.objectStore(CHUNK_STORE);
      const countRequest = chunkStore.count();
      
      countRequest.onsuccess = () => {
        resolve({
          fileName: metadata?.fileName,
          messageCount: metadata?.messageCount || 0,
          chunkCount: countRequest.result,
          savedAt: metadata?.savedAt,
          totalSizeMB: metadata?.totalSize ? (metadata.totalSize / (1024 * 1024)).toFixed(2) : '0'
        });
      };
    });
  } catch (error) {
    return null;
  }
}

// Export chat to file
export function exportChatToFile(messages, fileName) {
  try {
    let content = '';
    
    messages.forEach(message => {
      if (message.isSystem) {
        content += `${message.content}\n`;
      } else {
        content += `${message.date}, ${message.timestamp} - ${message.sender}: ${message.content}\n`;
      }
    });
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'chat_export.txt';
    link.click();
    URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    return false;
  }
}

// Clear database
export async function clearDatabase() {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME, SETTINGS_STORE, CHUNK_STORE], 'readwrite');
      transaction.objectStore(STORE_NAME).clear();
      transaction.objectStore(SETTINGS_STORE).clear();
      transaction.objectStore(CHUNK_STORE).clear();
      
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    throw error;
  }
}

// Check if IndexedDB is available
export function isIndexedDBAvailable() {
  return typeof indexedDB !== 'undefined';
}