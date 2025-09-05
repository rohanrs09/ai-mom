import { test, expect } from '@playwright/test'

// Mock environment variables for testing
process.env.OPENAI_API_KEY = 'mock-key'
process.env.SUPABASE_URL = 'https://mock.supabase.co'
process.env.SUPABASE_ANON_KEY = 'mock-key'
process.env.DATABASE_URL = 'postgresql://mock:mock@localhost:5432/mock'
process.env.REDIS_URL = 'redis://localhost:6379'

test.describe('Meeting Flow', () => {
  test('should complete full meeting upload and processing flow', async ({ page }) => {
    // Mock API responses
    await page.route('**/api/uploads/presign', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          presignedUrl: 'https://mock-storage.com/upload',
          key: 'meetings/mock-file-key'
        })
      })
    })

    await page.route('**/api/meetings', async route => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 'mock-meeting-id',
            title: 'Test Meeting',
            status: 'pending'
          })
        })
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([])
        })
      }
    })

    // Mock authentication
    await page.route('**/api/auth/session', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'mock-user-id',
            email: 'test@example.com',
            name: 'Test User'
          }
        })
      })
    })

    // Navigate to upload page
    await page.goto('/dashboard/upload')

    // Fill in meeting details
    await page.fill('input[name="title"]', 'Test Meeting')
    
    // Create a mock file
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles({
      name: 'test-meeting.mp3',
      mimeType: 'audio/mpeg',
      buffer: Buffer.from('mock audio content')
    })

    // Submit the form
    await page.click('button[type="submit"]')

    // Wait for redirect to meeting details
    await expect(page).toHaveURL(/\/dashboard\/meetings\/mock-meeting-id/)

    // Verify the meeting was created
    await expect(page.locator('h1')).toContainText('Test Meeting')
  })

  test('should display dashboard with meetings list', async ({ page }) => {
    // Mock API responses
    await page.route('**/api/auth/session', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'mock-user-id',
            email: 'test@example.com',
            name: 'Test User'
          }
        })
      })
    })

    await page.route('**/api/meetings', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'meeting-1',
            title: 'Weekly Standup',
            status: 'completed',
            createdAt: '2024-01-15T10:00:00Z'
          },
          {
            id: 'meeting-2',
            title: 'Project Review',
            status: 'processing',
            createdAt: '2024-01-16T14:00:00Z'
          }
        ])
      })
    })

    // Navigate to dashboard
    await page.goto('/dashboard')

    // Verify meetings are displayed
    await expect(page.locator('text=Weekly Standup')).toBeVisible()
    await expect(page.locator('text=Project Review')).toBeVisible()
    await expect(page.locator('text=completed')).toBeVisible()
    await expect(page.locator('text=processing')).toBeVisible()
  })

  test('should show Teams tab page', async ({ page }) => {
    // Mock authentication
    await page.route('**/api/auth/session', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'mock-user-id',
            email: 'test@example.com',
            name: 'Test User'
          }
        })
      })
    })

    // Navigate to Teams tab
    await page.goto('/dashboard/teams-tab')

    // Verify Teams-specific content
    await expect(page.locator('h1')).toContainText('Welcome to MeetingMOM')
    await expect(page.locator('text=How to use MeetingMOM in Teams')).toBeVisible()
    await expect(page.locator('text=Start or join a Teams meeting')).toBeVisible()
  })
})
