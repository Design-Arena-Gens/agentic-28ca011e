import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, textColor = '#FFFFFF', bgColor = '#000000' } = body

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      )
    }

    // Create an SVG-based video frame as a static image
    const svgContent = `
      <svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
        <rect width="1080" height="1920" fill="${bgColor}"/>
        <text x="540" y="960" font-size="60" font-weight="bold" fill="${textColor}" text-anchor="middle" font-family="Arial">
          ${text.split(' ').reduce((acc: string[], word: string, i: number) => {
            if (i % 3 === 0 && i > 0) acc.push('<tspan x="540" dy="80">' + word + '</tspan>');
            else if (i === 0) acc.push(word);
            else acc[acc.length - 1] += ' ' + word;
            return acc;
          }, []).join('')}
        </text>
      </svg>
    `

    return new NextResponse(svgContent, {
      headers: {
        'Content-Type': 'image/svg+xml',
      },
    })
  } catch (error) {
    console.error('Error generating video:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate video' },
      { status: 500 }
    )
  }
}
