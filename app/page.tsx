'use client'

import { useState } from 'react'

export default function Home() {
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [caption, setCaption] = useState('')
  const [processing, setProcessing] = useState(false)
  const [status, setStatus] = useState('')
  const [autoText, setAutoText] = useState('')
  const [textPosition, setTextPosition] = useState('center')
  const [textColor, setTextColor] = useState('#FFFFFF')
  const [bgColor, setBgColor] = useState('#000000')
  const [scheduleTime, setScheduleTime] = useState('')

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0])
    }
  }

  const handleProcess = async () => {
    if (!videoFile) {
      setStatus('Please select a video file')
      return
    }

    setProcessing(true)
    setStatus('Processing video...')

    const formData = new FormData()
    formData.append('video', videoFile)
    formData.append('caption', caption)
    formData.append('autoText', autoText)
    formData.append('textPosition', textPosition)
    formData.append('textColor', textColor)
    formData.append('bgColor', bgColor)
    if (scheduleTime) {
      formData.append('scheduleTime', scheduleTime)
    }

    try {
      const response = await fetch('/api/process-video', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        setStatus(data.message || 'Video processed and posted successfully!')
      } else {
        setStatus(`Error: ${data.error}`)
      }
    } catch (error) {
      setStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setProcessing(false)
    }
  }

  const handleGenerateVideo = async () => {
    setStatus('Video generation simplified - upload a video file instead!')
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          Instagram Video Automation
        </h1>

        <div className="bg-white rounded-lg shadow-xl p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Option 1: Upload Your Video</h2>
            <input
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none p-2"
            />
            {videoFile && (
              <p className="mt-2 text-sm text-green-600">Selected: {videoFile.name}</p>
            )}
          </div>


          <div className="border-t pt-6">
            <h2 className="text-2xl font-semibold mb-4">Post to Instagram</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Caption
                </label>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Enter your Instagram caption..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Schedule Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
              </div>

              <button
                onClick={handleProcess}
                disabled={processing || !videoFile}
                className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
              >
                {processing ? 'Processing...' : 'Process & Post to Instagram'}
              </button>
            </div>
          </div>

          {status && (
            <div className={`p-4 rounded-lg ${
              status.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}>
              {status}
            </div>
          )}

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-2">Setup Instructions:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
              <li>Create a Facebook App and get Instagram Graph API access</li>
              <li>Get your Instagram Business Account ID</li>
              <li>Generate an access token with instagram_content_publish permissions</li>
              <li>Add credentials to .env.local file</li>
              <li>Upload or generate a video and post to Instagram</li>
            </ol>
          </div>
        </div>
      </div>
    </main>
  )
}
