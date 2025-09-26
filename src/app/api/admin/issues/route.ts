import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { IssueStatus, PriorityLevel } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const category = searchParams.get('category');
    const department = searchParams.get('department');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const where: any = {};
    
    if (status && status !== 'all') {
      where.status = status as IssueStatus;
    }
    
    if (priority && priority !== 'all') {
      where.priority = priority as PriorityLevel;
    }
    
    if (category && category !== 'all') {
      where.categoryId = category;
    }

    if (department && department !== 'all') {
      where.departmentId = department;
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } }
      ];
    }

    const skip = (page - 1) * limit;

    const [issues, totalCount] = await Promise.all([
      db.civicIssue.findMany({
        where,
        include: {
          category: true,
          department: true,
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
          tasks: {
            include: {
              team: {
                include: {
                  department: true
                }
              },
              assignee: true
            }
          },
          feedback: true
        },
        orderBy: {
          [sortBy]: sortOrder
        },
        skip,
        take: limit
      }),
      db.civicIssue.count({ where })
    ]);

    // Calculate analytics for each issue
    const issuesWithAnalytics = await Promise.all(
      issues.map(async (issue) => {
        const resolutionTime = issue.resolvedAt 
          ? (issue.resolvedAt.getTime() - issue.createdAt.getTime()) / (1000 * 60 * 60 * 24) // days
          : null;

        const feedbackStats = issue.feedback.length > 0 
          ? {
              averageRating: issue.feedback.reduce((sum, f) => sum + f.rating, 0) / issue.feedback.length,
              positiveSentiment: issue.feedback.filter(f => f.sentiment === 'positive').length / issue.feedback.length,
              totalFeedback: issue.feedback.length
            }
          : null;

        return {
          ...issue,
          analytics: {
            resolutionTime,
            feedbackStats,
            taskCount: issue.tasks.length,
            commentCount: issue.comments.length
          }
        };
      })
    );

    return NextResponse.json({
      issues: issuesWithAnalytics,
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
    console.error('Error fetching admin issues:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issues' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { issueId, updates } = body;

    if (!issueId) {
      return NextResponse.json(
        { error: 'Issue ID is required' },
        { status: 400 }
      );
    }

    // Validate updates
    const allowedUpdates = ['status', 'priority', 'assignedTo', 'departmentId'];
    const updateData: any = {};

    for (const [key, value] of Object.entries(updates)) {
      if (allowedUpdates.includes(key)) {
        updateData[key] = value;
      }
    }

    // Add timestamp for status changes
    if (updates.status === 'RESOLVED') {
      updateData.resolvedAt = new Date();
    }

    updateData.updatedAt = new Date();

    const updatedIssue = await db.civicIssue.update({
      where: { id: issueId },
      data: updateData,
      include: {
        category: true,
        department: true,
        reporter: {
          select: {
            id: true,
            name: true,
            isAnonymous: true
          }
        }
      }
    });

    return NextResponse.json(updatedIssue);
  } catch (error) {
    console.error('Error updating issue:', error);
    return NextResponse.json(
      { error: 'Failed to update issue' },
      { status: 500 }
    );
  }
}


