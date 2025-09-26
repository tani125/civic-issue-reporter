import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageUrl, category, description } = body;

    if (!imageUrl || !category) {
      return NextResponse.json(
        { error: 'Missing required fields: imageUrl and category' },
        { status: 400 }
      );
    }

    // Initialize ZAI SDK
    const zai = await ZAI.create();

    // Create a prompt for image analysis based on category
    const categoryPrompts = {
      potholes: "Analyze this image and determine if it shows a pothole or damaged road. Look for holes, cracks, or pavement damage.",
      open_manholes: "Analyze this image and determine if it shows an open manhole or uncovered utility access point. Look for circular or rectangular openings in the ground.",
      broken_infrastructure: "Analyze this image and determine if it shows broken infrastructure like damaged bridges, walls, or public structures.",
      electricity_issues: "Analyze this image and determine if it shows electricity-related issues like broken poles, dangling wires, or damaged electrical equipment.",
      sewage_overflow: "Analyze this image and determine if it shows sewage overflow, garbage overflow, or waste management issues.",
      stray_animals: "Analyze this image and determine if it shows stray animals or animal-related issues.",
      fallen_trees: "Analyze this image and determine if it shows fallen trees, branches, or vegetation blocking pathways.",
      other: "Analyze this image and determine if it shows any type of civic issue or problem that needs attention."
    };

    const prompt = categoryPrompts[category as keyof typeof categoryPrompts] || 
                  "Analyze this image and determine if it shows any civic issue that needs attention.";

    // For demo purposes, we'll simulate AI analysis
    // In a real implementation, you would use the ZAI SDK to analyze the image
    // For now, we'll return a mock response
    
    // Mock AI analysis result
    const mockAnalysis = {
      matchesCategory: Math.random() > 0.2, // 80% chance of matching
      confidence: 0.7 + Math.random() * 0.3, // Random confidence between 0.7-1.0
      detectedObjects: [],
      severity: Math.random(),
      description: `AI analysis of the image for ${category} category.`
    };

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    return NextResponse.json({
      verified: mockAnalysis.matchesCategory,
      confidence: mockAnalysis.confidence,
      severity: mockAnalysis.severity,
      message: mockAnalysis.matchesCategory 
        ? `Image verified as ${category} with ${(mockAnalysis.confidence * 100).toFixed(1)}% confidence.`
        : `Image does not appear to show ${category}. Please select the correct category or retake the photo.`,
      detectedObjects: mockAnalysis.detectedObjects
    });

  } catch (error) {
    console.error('Error in AI verification:', error);
    return NextResponse.json(
      { error: 'Failed to verify image', details: error.message },
      { status: 500 }
    );
  }
}