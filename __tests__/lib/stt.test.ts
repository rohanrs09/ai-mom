import { transcribeAudio, generateMockTranscription, detectLanguage } from '@/lib/stt'

describe('STT Library', () => {
  describe('transcribeAudio', () => {
    it('should return mock transcription when OpenAI API key is not available', async () => {
      const mockBuffer = Buffer.from('mock audio data')
      const filename = 'test.mp3'
      
      const result = await transcribeAudio(mockBuffer, filename)
      
      expect(result).toHaveProperty('content')
      expect(result).toHaveProperty('segments')
      expect(result).toHaveProperty('language')
      
      expect(typeof result.content).toBe('string')
      expect(Array.isArray(result.segments)).toBe(true)
      expect(result.language).toBe('en')
    })

    it('should generate segments with proper structure', async () => {
      const mockBuffer = Buffer.from('mock audio data')
      const filename = 'test.mp3'
      
      const result = await transcribeAudio(mockBuffer, filename)
      
      result.segments.forEach(segment => {
        expect(segment).toHaveProperty('startTime')
        expect(segment).toHaveProperty('endTime')
        expect(segment).toHaveProperty('content')
        expect(typeof segment.startTime).toBe('number')
        expect(typeof segment.endTime).toBe('number')
        expect(typeof segment.content).toBe('string')
        expect(segment.startTime).toBeLessThan(segment.endTime)
      })
    })
  })

  describe('generateMockTranscription', () => {
    it('should generate transcription based on buffer size', () => {
      const smallBuffer = Buffer.alloc(1024) // 1KB
      const largeBuffer = Buffer.alloc(1024 * 100) // 100KB
      
      const smallResult = generateMockTranscription(smallBuffer, 'small.mp3')
      const largeResult = generateMockTranscription(largeBuffer, 'large.mp3')
      
      expect(smallResult.content.length).toBeLessThan(largeResult.content.length)
      expect(smallResult.segments.length).toBeLessThan(largeResult.segments.length)
    })

    it('should generate valid segment structure', () => {
      const buffer = Buffer.alloc(1024 * 10) // 10KB
      const result = generateMockTranscription(buffer, 'test.mp3')
      
      expect(result.segments.length).toBeGreaterThan(0)
      
      result.segments.forEach((segment, index) => {
        expect(segment.startTime).toBe(index * 30)
        expect(segment.endTime).toBe(Math.min((index + 1) * 30, 60)) // Max 1 minute
        expect(segment.content).toBeTruthy()
        expect(segment.confidence).toBeGreaterThan(0.8)
      })
    })
  })

  describe('detectLanguage', () => {
    it('should return English as default language', async () => {
      const mockBuffer = Buffer.from('mock audio data')
      
      const result = await detectLanguage(mockBuffer)
      
      expect(result).toBe('en')
    })
  })
})
