import { NextRequest, NextResponse } from 'next/server'
import { writeFile, readFile, unlink } from 'fs/promises'
import { join } from 'path'
import axios from 'axios'

async function parseFormData(request: NextRequest) {
  const formData = await request.formData()
  const video = formData.get('video') as File
  const caption = formData.get('caption') as string || ''
  const scheduleTime = formData.get('scheduleTime') as string || ''

  if (!video) {
    throw new Error('No video file provided')
  }

  return { video, caption, scheduleTime }
}

async function uploadToInstagram(videoPath: string, caption: string) {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN
  const businessAccountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID

  if (!accessToken || !businessAccountId) {
    throw new Error('Instagram credentials not configured. Please set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_BUSINESS_ACCOUNT_ID in your environment variables.')
  }

  // Read video file
  const videoBuffer = await readFile(videoPath)
  const videoBase64 = videoBuffer.toString('base64')

  // Step 1: Create a container for the video
  const containerResponse = await axios.post(
    `https://graph.facebook.com/v18.0/${businessAccountId}/media`,
    {
      video_url: `data:video/mp4;base64,${videoBase64}`,
      caption: caption,
      media_type: 'REELS',
    },
    {
      params: {
        access_token: accessToken,
      },
    }
  )

  const containerId = containerResponse.data.id

  // Step 2: Publish the container
  const publishResponse = await axios.post(
    `https://graph.facebook.com/v18.0/${businessAccountId}/media_publish`,
    {
      creation_id: containerId,
    },
    {
      params: {
        access_token: accessToken,
      },
    }
  )

  return publishResponse.data
}

export async function POST(request: NextRequest) {
  let videoPath: string | null = null

  try {
    const { video, caption, scheduleTime } = await parseFormData(request)

    // Save video temporarily
    const bytes = await video.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const tmpDir = '/tmp'
    videoPath = join(tmpDir, `video-${Date.now()}.mp4`)
    await writeFile(videoPath, buffer)

    // Check if scheduling is requested
    if (scheduleTime) {
      const scheduleDate = new Date(scheduleTime)
      const now = new Date()

      if (scheduleDate > now) {
        // In a production app, you would use a job queue here
        return NextResponse.json({
          message: `Video scheduled for ${scheduleDate.toLocaleString()}. Note: Scheduling requires a background job system to be implemented.`,
          scheduled: true,
        })
      }
    }

    // Upload to Instagram
    const result = await uploadToInstagram(videoPath, caption)

    // Clean up
    await unlink(videoPath)

    return NextResponse.json({
      message: 'Video posted to Instagram successfully!',
      instagramPostId: result.id,
    })
  } catch (error) {
    // Clean up on error
    if (videoPath) {
      try {
        await unlink(videoPath)
      } catch (e) {
        // Ignore cleanup errors
      }
    }

    console.error('Error processing video:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to process video' },
      { status: 500 }
    )
  }
}
