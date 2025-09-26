import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { TaskStatus, PriorityLevel } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const teamId = searchParams.get('teamId');
    const assigneeId = searchParams.get('assigneeId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};
    
    if (status && status !== 'all') {
      where.status = status as TaskStatus;
    }
    
    if (priority && priority !== 'all') {
      where.priority = priority as PriorityLevel;
    }

    if (teamId && teamId !== 'all') {
      where.teamId = teamId;
    }

    if (assigneeId && assigneeId !== 'all') {
      where.assignedTo = assigneeId;
    }

    const skip = (page - 1) * limit;

    const [tasks, totalCount] = await Promise.all([
      db.task.findMany({
        where,
        include: {
          issue: {
            include: {
              category: true,
              reporter: {
                select: {
                  name: true,
                  isAnonymous: true
                }
              }
            }
          },
          team: {
            include: {
              department: true
            }
          },
          assignee: true,
          communications: {
            orderBy: {
              sentAt: 'desc'
            },
            take: 5
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      db.task.count({ where })
    ]);

    return NextResponse.json({
      tasks,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page * limit < totalCount,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      issueId,
      teamId,
      assignedTo,
      priority,
      dueDate
    } = body;

    // Validate required fields
    if (!title || !issueId || !teamId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify issue exists
    const issue = await db.civicIssue.findUnique({
      where: { id: issueId }
    });

    if (!issue) {
      return NextResponse.json(
        { error: 'Issue not found' },
        { status: 404 }
      );
    }

    // Verify team exists
    const team = await db.team.findUnique({
      where: { id: teamId }
    });

    if (!team) {
      return NextResponse.json(
        { error: 'Team not found' },
        { status: 404 }
      );
    }

    // Create the task
    const task = await db.task.create({
      data: {
        title,
        description,
        issueId,
        teamId,
        assignedTo,
        priority: priority || PriorityLevel.MEDIUM,
        dueDate: dueDate ? new Date(dueDate) : null
      },
      include: {
        issue: {
          include: {
            category: true
          }
        },
        team: {
          include: {
            department: true
          }
        },
        assignee: true
      }
    });

    // Update issue status if task is created
    if (issue.status === 'PENDING') {
      await db.civicIssue.update({
        where: { id: issueId },
        data: { status: 'IN_PROGRESS' }
      });
    }

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { taskId, updates } = body;

    if (!taskId) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      );
    }

    // Validate updates
    const allowedUpdates = ['status', 'priority', 'assignedTo', 'dueDate', 'description'];
    const updateData: any = {};

    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key)) {
        updateData[key] = value;
      }
    }

    // Add completion timestamp
    if (updates.status === 'COMPLETED') {
      updateData.completedAt = new Date();
    }

    updateData.updatedAt = new Date();

    const updatedTask = await db.task.update({
      where: { id: taskId },
      data: updateData,
      include: {
        issue: {
          include: {
            category: true
          }
        },
        team: {
          include: {
            department: true
          }
        },
        assignee: true
      }
    });

    // Check if all tasks for the issue are completed
    if (updates.status === 'COMPLETED') {
      const issueTasks = await db.task.findMany({
        where: { issueId: updatedTask.issueId }
      });

      const allCompleted = issueTasks.every(task => 
        task.status === 'COMPLETED' || task.id === taskId
      );

      if (allCompleted) {
        await db.civicIssue.update({
          where: { id: updatedTask.issueId },
          data: { 
            status: 'RESOLVED',
            resolvedAt: new Date()
          }
        });
      }
    }

    return NextResponse.json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json(
      { error: 'Failed to update task' },
      { status: 500 }
    );
  }
}


