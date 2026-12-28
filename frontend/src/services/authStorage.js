const TOKENS_KEY = 'skillmaitrix_auth_tokens_v1'
const MOCK_DB_KEY = 'skillmaitrix_mock_db_v1'
const MAILBOX_KEY = 'skillmaitrix_dev_mailbox_v1'

export function getStoredTokens() {
  try {
    const raw = localStorage.getItem(TOKENS_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredTokens(tokens) {
  if (!tokens) {
    localStorage.removeItem(TOKENS_KEY)
    return
  }
  localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens))
}

export function getMockDb() {
  try {
    const raw = localStorage.getItem(MOCK_DB_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveMockDb(db) {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db))
}

export function resetMockDb() {
  localStorage.removeItem(MOCK_DB_KEY)
  localStorage.removeItem(TOKENS_KEY)
  localStorage.removeItem(MAILBOX_KEY)
}

export function getStoredMailbox() {
  try {
    const raw = localStorage.getItem(MAILBOX_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveStoredMailbox(items) {
  localStorage.setItem(MAILBOX_KEY, JSON.stringify(items.slice(0, 10)))
}
