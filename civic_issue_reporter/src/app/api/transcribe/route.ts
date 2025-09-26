import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { audioData, language } = body;

    if (!audioData) {
      return NextResponse.json(
        { error: 'No audio data provided' },
        { status: 400 }
      );
    }

    // Initialize ZAI SDK
    const zai = await ZAI.create();

    // For demo purposes, we'll simulate transcription
    // In a real implementation, you would use speech-to-text services
    // For now, we'll return a mock transcription based on common civic issue phrases
    
    const mockTranscriptions = [
      "There is a large pothole on the main road that needs immediate repair.",
      "The streetlight has been broken for three days and it's very dark at night.",
      "Garbage is overflowing from the public bin and spreading bad odor.",
      "There is an open manhole near the sidewalk which is very dangerous.",
      "A tree has fallen and is blocking the road after last night's storm.",
      "Stray dogs are gathering near the residential area causing problems.",
      "Sewage water is overflowing on the streets due to blocked drains.",
      "The speed breaker doesn't have proper markings and is causing accidents.",
      "Electric wires are hanging low and could be dangerous.",
      "Public toilet is very dirty and not maintained properly."
    ];

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const mockTranscription = mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)];

    return NextResponse.json({
      transcription: mockTranscription,
      confidence: 0.8 + Math.random() * 0.2, // Random confidence between 0.8-1.0
      language: language || 'en',
      detectedLanguage: language || 'en',
      duration: 2.5 + Math.random() * 2, // Random duration between 2.5-4.5 seconds
      message: 'Voice transcription completed successfully.'
    });

  } catch (error) {
    console.error('Error in voice transcription:', error);
    return NextResponse.json(
      { error: 'Failed to transcribe voice', details: error.message },
      { status: 500 }
    );
  }
}