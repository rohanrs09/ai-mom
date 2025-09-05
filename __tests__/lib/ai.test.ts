import { generateMeetingSummary, extractActionItems, normalizeDate } from '@/lib/ai'

describe('AI Library', () => {
  describe('generateMeetingSummary', () => {
    it('should generate a mock summary when OpenAI API key is not available', async () => {
      const transcript = 'This is a test meeting transcript with some content.'
      
      const result = await generateMeetingSummary(transcript)
      
      expect(result).toHaveProperty('summary')
      expect(result).toHaveProperty('keyPoints')
      expect(result).toHaveProperty('decisions')
      expect(result).toHaveProperty('participants')
      expect(result).toHaveProperty('actionItems')
      
      expect(Array.isArray(result.keyPoints)).toBe(true)
      expect(Array.isArray(result.decisions)).toBe(true)
      expect(Array.isArray(result.participants)).toBe(true)
      expect(Array.isArray(result.actionItems)).toBe(true)
    })

    it('should include action items with proper structure', async () => {
      const transcript = 'We need to complete the project by next Friday. John will handle the frontend.'
      
      const result = await generateMeetingSummary(transcript)
      
      expect(result.actionItems.length).toBeGreaterThan(0)
      
      result.actionItems.forEach(item => {
        expect(item).toHaveProperty('description')
        expect(item).toHaveProperty('priority')
        expect(['low', 'medium', 'high']).toContain(item.priority)
      })
    })
  })

  describe('extractActionItems', () => {
    it('should extract action items from transcript', async () => {
      const transcript = 'John needs to complete the report by Friday. Sarah will review the code.'
      
      const result = await extractActionItems(transcript)
      
      expect(Array.isArray(result)).toBe(true)
      result.forEach(item => {
        expect(item).toHaveProperty('description')
        expect(item).toHaveProperty('priority')
        expect(['low', 'medium', 'high']).toContain(item.priority)
      })
    })
  })

  describe('normalizeDate', () => {
    it('should normalize valid date strings to YYYY-MM-DD format', () => {
      expect(normalizeDate('2024-02-15')).toBe('2024-02-15')
      expect(normalizeDate('Feb 15, 2024')).toBe('2024-02-15')
      expect(normalizeDate('15/02/2024')).toBe('2024-02-15')
    })

    it('should return null for invalid date strings', () => {
      expect(normalizeDate('invalid-date')).toBeNull()
      expect(normalizeDate('')).toBeNull()
      expect(normalizeDate('not-a-date')).toBeNull()
    })

    it('should handle various date formats', () => {
      expect(normalizeDate('2024-12-31')).toBe('2024-12-31')
      expect(normalizeDate('December 31, 2024')).toBe('2024-12-31')
    })
  })
})
