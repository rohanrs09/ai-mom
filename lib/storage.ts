import { createClient } from '@supabase/supabase-js'
import { v4 as uuidv4 } from 'uuid'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

export interface PresignedUrlResult {
  presignedUrl: string
  key: string
}

export async function getPresignedUrl(
  filename: string,
  contentType: string
): Promise<PresignedUrlResult> {
  try {
    // Generate unique key for the file
    const fileExtension = filename.split('.').pop()
    const key = `meetings/${uuidv4()}.${fileExtension}`
    
    // Create presigned URL for upload
    const { data, error } = await supabase.storage
      .from('meeting-files')
      .createSignedUploadUrl(key, {
        upsert: false,
      })

    if (error) {
      throw new Error(`Supabase error: ${error.message}`)
    }

    return {
      presignedUrl: data.signedUrl,
      key,
    }
  } catch (error) {
    console.error('Storage presign error:', error)
    throw new Error('Failed to generate presigned URL')
  }
}

export async function getFileUrl(key: string): Promise<string> {
  try {
    const { data } = supabase.storage
      .from('meeting-files')
      .getPublicUrl(key)

    return data.publicUrl
  } catch (error) {
    console.error('Get file URL error:', error)
    throw new Error('Failed to get file URL')
  }
}

export async function downloadFile(key: string): Promise<Buffer> {
  try {
    const { data, error } = await supabase.storage
      .from('meeting-files')
      .download(key)

    if (error) {
      throw new Error(`Download error: ${error.message}`)
    }

    const arrayBuffer = await data.arrayBuffer()
    return Buffer.from(arrayBuffer)
  } catch (error) {
    console.error('Download file error:', error)
    throw new Error('Failed to download file')
  }
}

export async function deleteFile(key: string): Promise<void> {
  try {
    const { error } = await supabase.storage
      .from('meeting-files')
      .remove([key])

    if (error) {
      throw new Error(`Delete error: ${error.message}`)
    }
  } catch (error) {
    console.error('Delete file error:', error)
    throw new Error('Failed to delete file')
  }
}
