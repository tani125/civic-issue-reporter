import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { IssueStatus } from '@prisma/client';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const issue = await db.civicIssue.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        reporter: {
          select: {
            id: true,
            name: true,
            isAnonymous: true
          }
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        duplicates: {
          include: {
            category: true,
            reporter: {
              select: {
                id: true,
                name: true,
                isAnonymous: true
              }
            }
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

    return NextResponse.json(issue);
  } catch (error) {
    console.error('Error fetching issue:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issue' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { status, assignedTo, priority, severity } = body;

    const existingIssue = await db.civicIssue.findUnique({
      where: { id: params.id }
    });

    if (!existingIssue) {
      return NextResponse.json(
        { error: 'Issue not found' },
        { status: 404 }
      );
    }

    const updateData: any = {
      updatedAt: new Date()
    };

    if (status && Object.values(IssueStatus).includes(status as IssueStatus)) {
      updateData.status = status;
      
      // Set resolved timestamp if status is resolved
      if (status === IssueStatus.RESOLVED) {
        updateData.resolvedAt = new Date();
      }
    }

    if (assignedTo !== undefined) {
      updateData.assignedTo = assignedTo;
      if (assignedTo && !existingIssue.assignedAt) {
        updateData.assignedAt = new Date();
      }
    }

    if (priority) {
      updateData.priority = priority;
    }

    if (severity !== undefined) {
      updateData.severity = severity;
    }

    const updatedIssue = await db.civicIssue.update({
      where: { id: params.id },
      data: updateData,
      include: {
        category: true,
        reporter: {
          select: {
            id: true,
            name: true,
            isAnonymous: true
          }
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    // TODO: Send real-time notification via Socket.IO
    // This would notify the reporter and relevant authorities about the status change

    return NextResponse.json(updatedIssue);
  } catch (error) {
    console.error('Error updating issue:', error);
    return NextResponse.json(
      { error: 'Failed to update issue' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const existingIssue = await db.civicIssue.findUnique({
      where: { id: params.id }
    });

    if (!existingIssue) {
      return NextResponse.json(
        { error: 'Issue not found' },
        { status: 404 }
      );
    }

    await db.civicIssue.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ message: 'Issue deleted successfully' });
  } catch (error) {
    console.error('Error deleting issue:', error);
    return NextResponse.json(
      { error: 'Failed to delete issue' },
      { status: 500 }
    );
  }
}