import { NextRequest, NextResponse } from 'next/server';
import { routingEngine } from '@/lib/routing-engine';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { issueId } = body;

    if (!issueId) {
      return NextResponse.json(
        { error: 'Issue ID is required' },
        { status: 400 }
      );
    }

    // Get issue details
    const issue = await db.civicIssue.findUnique({
      where: { id: issueId },
      include: {
        category: true,
        reporter: {
          select: {
            name: true,
            isAnonymous: true
          }
        }
      }
    });

    if (!issue) {
      return NextResponse.json(
        { error: 'Issue not found' },
        { status: 404 }
      );
    }

    // Prepare issue metadata for routing
    const issueMetadata = {
      id: issue.id,
      category: issue.category.name,
      latitude: issue.latitude,
      longitude: issue.longitude,
      severity: issue.severity || 0.5,
      reportedAt: issue.createdAt,
      description: issue.description || '',
      imageUrl: issue.imageUrl,
      voiceNoteUrl: issue.voiceNoteUrl
    };

    // Route the issue
    const routingResult = await routingEngine.routeIssue(issueMetadata);

    // Create task for the assigned team
    const taskId = await routingEngine.createTaskForIssue(
      issueId,
      routingResult.teamId,
      routingResult.priority,
      routingResult.estimatedResolutionTime
    );

    // Update issue with routing information
    await db.civicIssue.update({
      where: { id: issueId },
      data: {
        departmentId: routingResult.departmentId,
        assignedTo: `Team ${routingResult.teamId}`,
        assignedAt: new Date(),
        status: 'IN_PROGRESS'
      }
    });

    // Send notifications to the assigned team
    await routingEngine.notifyTeam(
      routingResult.teamId,
      issueId,
      routingResult.priority,
      `New ${routingResult.priority} priority issue assigned: ${issue.title}`
    );

    return NextResponse.json({
      success: true,
      routing: {
        departmentId: routingResult.departmentId,
        teamId: routingResult.teamId,
        priority: routingResult.priority,
        estimatedResolutionTime: routingResult.estimatedResolutionTime,
        confidence: routingResult.confidence,
        taskId
      }
    });
  } catch (error) {
    console.error('Error in automated routing:', error);
    return NextResponse.json(
      { error: 'Failed to route issue' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'rules':
        return NextResponse.json({
          rules: routingEngine.getRoutingRules()
        });

      case 'workloads':
        const workloads = await routingEngine.getDepartmentWorkloads();
        return NextResponse.json({
          workloads: Object.fromEntries(workloads)
        });

      case 'departments':
        const departments = await db.department.findMany({
          include: {
            teams: {
              include: {
                members: {
                  where: { isActive: true }
                }
              }
            }
          }
        });
        return NextResponse.json({ departments });

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Error fetching routing data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch routing data' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { rule } = body;

    if (!rule) {
      return NextResponse.json(
        { error: 'Rule data is required' },
        { status: 400 }
      );
    }

    // Update routing rule
    await routingEngine.updateRoutingRule(rule);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating routing rule:', error);
    return NextResponse.json(
      { error: 'Failed to update routing rule' },
      { status: 500 }
    );
  }
}


