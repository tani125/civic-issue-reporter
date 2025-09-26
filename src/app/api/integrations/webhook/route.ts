import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { withRateLimit, rateLimiters } from '@/lib/rate-limiter';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting for webhook endpoints
    const rateLimitCheck = await withRateLimit(rateLimiters.api)(request);
    if (rateLimitCheck) {
      return rateLimitCheck;
    }

    const body = await request.json();
    const signature = request.headers.get('x-webhook-signature');
    const webhookId = request.headers.get('x-webhook-id');

    // Verify webhook signature (in production, use proper webhook verification)
    if (!verifyWebhookSignature(body, signature, webhookId)) {
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 401 }
      );
    }

    const { event, data } = body;

    // Process different webhook events
    switch (event) {
      case 'issue.created':
        return await handleIssueCreated(data);
      
      case 'issue.updated':
        return await handleIssueUpdated(data);
      
      case 'issue.resolved':
        return await handleIssueResolved(data);
      
      case 'task.assigned':
        return await handleTaskAssigned(data);
      
      case 'task.completed':
        return await handleTaskCompleted(data);
      
      case 'feedback.submitted':
        return await handleFeedbackSubmitted(data);
      
      default:
        return NextResponse.json(
          { error: 'Unknown event type' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

async function handleIssueCreated(data: any) {
  try {
    // Log the webhook event
    await db.webhookLog.create({
      data: {
        event: 'issue.created',
        payload: data,
        processed: true,
        processedAt: new Date()
      }
    });

    // Trigger external integrations
    await triggerExternalIntegrations('issue.created', data);

    return NextResponse.json({ success: true, message: 'Issue created webhook processed' });
  } catch (error) {
    console.error('Error handling issue created webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process issue created webhook' },
      { status: 500 }
    );
  }
}

async function handleIssueUpdated(data: any) {
  try {
    await db.webhookLog.create({
      data: {
        event: 'issue.updated',
        payload: data,
        processed: true,
        processedAt: new Date()
      }
    });

    await triggerExternalIntegrations('issue.updated', data);

    return NextResponse.json({ success: true, message: 'Issue updated webhook processed' });
  } catch (error) {
    console.error('Error handling issue updated webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process issue updated webhook' },
      { status: 500 }
    );
  }
}

async function handleIssueResolved(data: any) {
  try {
    await db.webhookLog.create({
      data: {
        event: 'issue.resolved',
        payload: data,
        processed: true,
        processedAt: new Date()
      }
    });

    await triggerExternalIntegrations('issue.resolved', data);

    return NextResponse.json({ success: true, message: 'Issue resolved webhook processed' });
  } catch (error) {
    console.error('Error handling issue resolved webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process issue resolved webhook' },
      { status: 500 }
    );
  }
}

async function handleTaskAssigned(data: any) {
  try {
    await db.webhookLog.create({
      data: {
        event: 'task.assigned',
        payload: data,
        processed: true,
        processedAt: new Date()
      }
    });

    await triggerExternalIntegrations('task.assigned', data);

    return NextResponse.json({ success: true, message: 'Task assigned webhook processed' });
  } catch (error) {
    console.error('Error handling task assigned webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process task assigned webhook' },
      { status: 500 }
    );
  }
}

async function handleTaskCompleted(data: any) {
  try {
    await db.webhookLog.create({
      data: {
        event: 'task.completed',
        payload: data,
        processed: true,
        processedAt: new Date()
      }
    });

    await triggerExternalIntegrations('task.completed', data);

    return NextResponse.json({ success: true, message: 'Task completed webhook processed' });
  } catch (error) {
    console.error('Error handling task completed webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process task completed webhook' },
      { status: 500 }
    );
  }
}

async function handleFeedbackSubmitted(data: any) {
  try {
    await db.webhookLog.create({
      data: {
        event: 'feedback.submitted',
        payload: data,
        processed: true,
        processedAt: new Date()
      }
    });

    await triggerExternalIntegrations('feedback.submitted', data);

    return NextResponse.json({ success: true, message: 'Feedback submitted webhook processed' });
  } catch (error) {
    console.error('Error handling feedback submitted webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process feedback submitted webhook' },
      { status: 500 }
    );
  }
}

async function triggerExternalIntegrations(event: string, data: any) {
  // This would integrate with external systems like:
  // - CRM systems
  // - Project management tools
  // - Communication platforms
  // - Analytics services
  
  console.log(`Triggering external integrations for event: ${event}`, data);
  
  // Example integrations:
  // - Send notification to Slack
  // - Update CRM record
  // - Log to analytics service
  // - Send email notification
}

function verifyWebhookSignature(body: any, signature: string | null, webhookId: string | null): boolean {
  if (!signature || !webhookId) {
    return false;
  }

  // In production, implement proper webhook signature verification
  // This is a simplified version
  const secret = process.env.WEBHOOK_SECRET || 'default-secret';
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(body))
    .digest('hex');

  return signature === expectedSignature;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const event = searchParams.get('event');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: any = {};
    if (event) {
      where.event = event;
    }

    const webhooks = await db.webhookLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    return NextResponse.json({
      webhooks,
      total: webhooks.length
    });
  } catch (error) {
    console.error('Error fetching webhook logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch webhook logs' },
      { status: 500 }
    );
  }
}


