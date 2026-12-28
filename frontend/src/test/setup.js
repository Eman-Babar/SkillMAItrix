import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import { resetMockDb } from '../services/authStorage'

afterEach(() => {
  cleanup()
  resetMockDb()
})
