import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withRateLimit, rateLimiters } from '@/lib/rate-limiter';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const service = searchParams.get('service');
    const action = searchParams.get('action');

    // Apply rate limiting
    const rateLimitCheck = await withRateLimit(rateLimiters.api)(request);
    if (rateLimitCheck) {
      return rateLimitCheck;
    }

    switch (service) {
      case 'maps':
        return await handleMapsIntegration(request, action);
      
      case 'weather':
        return await handleWeatherIntegration(request, action);
      
      case 'sms':
        return await handleSMSIntegration(request, action);
      
      case 'email':
        return await handleEmailIntegration(request, action);
      
      case 'social':
        return await handleSocialIntegration(request, action);
      
      default:
        return NextResponse.json(
          { error: 'Unknown service' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('External integration error:', error);
    return NextResponse.json(
      { error: 'External integration failed' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { service, action, data } = body;

    // Apply rate limiting
    const rateLimitCheck = await withRateLimit(rateLimiters.api)(request);
    if (rateLimitCheck) {
      return rateLimitCheck;
    }

    switch (service) {
      case 'maps':
        return await handleMapsAction(action, data);
      
      case 'weather':
        return await handleWeatherAction(action, data);
      
      case 'sms':
        return await handleSMSAction(action, data);
      
      case 'email':
        return await handleEmailAction(action, data);
      
      case 'social':
        return await handleSocialAction(action, data);
      
      default:
        return NextResponse.json(
          { error: 'Unknown service' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('External integration error:', error);
    return NextResponse.json(
      { error: 'External integration failed' },
      { status: 500 }
    );
  }
}

// Maps Integration
async function handleMapsIntegration(request: NextRequest, action: string | null) {
  switch (action) {
    case 'geocode':
      const { searchParams } = new URL(request.url);
      const address = searchParams.get('address');
      if (!address) {
        return NextResponse.json({ error: 'Address is required' }, { status: 400 });
      }
      return await geocodeAddress(address);
    
    case 'reverse-geocode':
      const lat = searchParams.get('lat');
      const lng = searchParams.get('lng');
      if (!lat || !lng) {
        return NextResponse.json({ error: 'Latitude and longitude are required' }, { status: 400 });
      }
      return await reverseGeocode(parseFloat(lat), parseFloat(lng));
    
    case 'directions':
      const from = searchParams.get('from');
      const to = searchParams.get('to');
      if (!from || !to) {
        return NextResponse.json({ error: 'From and to locations are required' }, { status: 400 });
      }
      return await getDirections(from, to);
    
    default:
      return NextResponse.json({ error: 'Unknown maps action' }, { status: 400 });
  }
}

async function handleMapsAction(action: string, data: any) {
  switch (action) {
    case 'geocode':
      return await geocodeAddress(data.address);
    
    case 'reverse-geocode':
      return await reverseGeocode(data.lat, data.lng);
    
    case 'directions':
      return await getDirections(data.from, data.to);
    
    default:
      return NextResponse.json({ error: 'Unknown maps action' }, { status: 400 });
  }
}

async function geocodeAddress(address: string) {
  // In production, integrate with Google Maps API or similar
  // For now, return mock data
  return NextResponse.json({
    address,
    coordinates: {
      lat: 19.0760,
      lng: 72.8777
    },
    formatted_address: `${address}, Mumbai, Maharashtra, India`,
    place_id: 'mock_place_id'
  });
}

async function reverseGeocode(lat: number, lng: number) {
  // In production, integrate with reverse geocoding service
  return NextResponse.json({
    coordinates: { lat, lng },
    address: `Location at ${lat}, ${lng}`,
    formatted_address: `Street Address, Mumbai, Maharashtra, India`,
    place_id: 'mock_place_id'
  });
}

async function getDirections(from: string, to: string) {
  // In production, integrate with directions API
  return NextResponse.json({
    from,
    to,
    distance: '2.5 km',
    duration: '15 minutes',
    route: [
      { lat: 19.0760, lng: 72.8777 },
      { lat: 19.0770, lng: 72.8787 }
    ]
  });
}

// Weather Integration
async function handleWeatherIntegration(request: NextRequest, action: string | null) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  
  if (!lat || !lng) {
    return NextResponse.json({ error: 'Latitude and longitude are required' }, { status: 400 });
  }

  return await getWeatherData(parseFloat(lat), parseFloat(lng));
}

async function handleWeatherAction(action: string, data: any) {
  return await getWeatherData(data.lat, data.lng);
}

async function getWeatherData(lat: number, lng: number) {
  // In production, integrate with weather API
  return NextResponse.json({
    location: { lat, lng },
    temperature: 28,
    condition: 'Partly Cloudy',
    humidity: 65,
    windSpeed: 12,
    forecast: [
      { date: '2024-01-23', high: 30, low: 22, condition: 'Sunny' },
      { date: '2024-01-24', high: 28, low: 20, condition: 'Rainy' }
    ]
  });
}

// SMS Integration
async function handleSMSIntegration(request: NextRequest, action: string | null) {
  return NextResponse.json({
    service: 'sms',
    status: 'available',
    features: ['send', 'receive', 'status']
  });
}

async function handleSMSAction(action: string, data: any) {
  switch (action) {
    case 'send':
      return await sendSMS(data.phone, data.message);
    
    case 'status':
      return await getSMSStatus(data.messageId);
    
    default:
      return NextResponse.json({ error: 'Unknown SMS action' }, { status: 400 });
  }
}

async function sendSMS(phone: string, message: string) {
  // In production, integrate with SMS service provider
  const messageId = `sms_${Date.now()}`;
  
  // Log SMS in database
  await db.communication.create({
    data: {
      type: 'SMS',
      content: message,
      sentTo: phone,
      sentAt: new Date()
    }
  });

  return NextResponse.json({
    messageId,
    status: 'sent',
    phone,
    message
  });
}

async function getSMSStatus(messageId: string) {
  // In production, check SMS status with provider
  return NextResponse.json({
    messageId,
    status: 'delivered',
    deliveredAt: new Date().toISOString()
  });
}

// Email Integration
async function handleEmailIntegration(request: NextRequest, action: string | null) {
  return NextResponse.json({
    service: 'email',
    status: 'available',
    features: ['send', 'template', 'track']
  });
}

async function handleEmailAction(action: string, data: any) {
  switch (action) {
    case 'send':
      return await sendEmail(data.to, data.subject, data.body);
    
    case 'template':
      return await sendTemplateEmail(data.to, data.templateId, data.variables);
    
    default:
      return NextResponse.json({ error: 'Unknown email action' }, { status: 400 });
  }
}

async function sendEmail(to: string, subject: string, body: string) {
  // In production, integrate with email service provider
  const emailId = `email_${Date.now()}`;
  
  // Log email in database
  await db.communication.create({
    data: {
      type: 'EMAIL',
      subject,
      content: body,
      sentTo: to,
      sentAt: new Date()
    }
  });

  return NextResponse.json({
    emailId,
    status: 'sent',
    to,
    subject
  });
}

async function sendTemplateEmail(to: string, templateId: string, variables: any) {
  // In production, use email template service
  return NextResponse.json({
    emailId: `template_${Date.now()}`,
    status: 'sent',
    to,
    templateId,
    variables
  });
}

// Social Media Integration
async function handleSocialIntegration(request: NextRequest, action: string | null) {
  return NextResponse.json({
    service: 'social',
    status: 'available',
    platforms: ['twitter', 'facebook', 'instagram']
  });
}

async function handleSocialAction(action: string, data: any) {
  switch (action) {
    case 'post':
      return await postToSocial(data.platform, data.content);
    
    case 'schedule':
      return await scheduleSocialPost(data.platform, data.content, data.scheduledAt);
    
    default:
      return NextResponse.json({ error: 'Unknown social action' }, { status: 400 });
  }
}

async function postToSocial(platform: string, content: string) {
  // In production, integrate with social media APIs
  const postId = `${platform}_${Date.now()}`;
  
  return NextResponse.json({
    postId,
    platform,
    content,
    status: 'posted',
    url: `https://${platform}.com/posts/${postId}`
  });
}

async function scheduleSocialPost(platform: string, content: string, scheduledAt: string) {
  // In production, integrate with social media scheduling service
  return NextResponse.json({
    postId: `scheduled_${Date.now()}`,
    platform,
    content,
    scheduledAt,
    status: 'scheduled'
  });
}


