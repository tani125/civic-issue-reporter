import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { IssueStatus, PriorityLevel } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30'; // days
    const department = searchParams.get('department');
    const category = searchParams.get('category');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    const where: any = {
      createdAt: {
        gte: startDate
      }
    };

    if (department && department !== 'all') {
      where.departmentId = department;
    }

    if (category && category !== 'all') {
      where.categoryId = category;
    }

    // Get basic statistics
    const [
      totalIssues,
      resolvedIssues,
      pendingIssues,
      inProgressIssues,
      criticalIssues,
      issuesByCategory,
      issuesByDepartment,
      issuesByPriority,
      issuesByStatus,
      recentIssues,
      topReporters,
      resolutionTimes,
      feedbackStats
    ] = await Promise.all([
      // Total issues
      db.civicIssue.count({ where }),
      
      // Resolved issues
      db.civicIssue.count({ 
        where: { ...where, status: IssueStatus.RESOLVED } 
      }),
      
      // Pending issues
      db.civicIssue.count({ 
        where: { ...where, status: IssueStatus.PENDING } 
      }),
      
      // In progress issues
      db.civicIssue.count({ 
        where: { ...where, status: IssueStatus.IN_PROGRESS } 
      }),
      
      // Critical issues
      db.civicIssue.count({ 
        where: { ...where, priority: PriorityLevel.CRITICAL } 
      }),

      // Issues by category
      db.civicIssue.groupBy({
        by: ['categoryId'],
        where,
        _count: true,
        _avg: {
          severity: true
        }
      }),

      // Issues by department
      db.civicIssue.groupBy({
        by: ['departmentId'],
        where,
        _count: true
      }),

      // Issues by priority
      db.civicIssue.groupBy({
        by: ['priority'],
        where,
        _count: true
      }),

      // Issues by status
      db.civicIssue.groupBy({
        by: ['status'],
        where,
        _count: true
      }),

      // Recent issues (last 7 days)
      db.civicIssue.findMany({
        where: {
          ...where,
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        },
        include: {
          category: true,
          department: true,
          reporter: {
            select: {
              name: true,
              isAnonymous: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      }),

      // Top reporters
      db.civicIssue.groupBy({
        by: ['reporterId'],
        where: {
          ...where,
          reporterId: { not: null }
        },
        _count: true,
        orderBy: {
          _count: {
            reporterId: 'desc'
          }
        },
        take: 10
      }),

      // Resolution times
      db.civicIssue.findMany({
        where: {
          ...where,
          status: IssueStatus.RESOLVED,
          resolvedAt: { not: null }
        },
        select: {
          createdAt: true,
          resolvedAt: true,
          categoryId: true,
          priority: true
        }
      }),

      // Feedback statistics
      db.feedback.findMany({
        where: {
          issue: where
        },
        select: {
          rating: true,
          sentiment: true,
          createdAt: true
        }
      })
    ]);

    // Calculate resolution time statistics
    const resolutionTimeStats = resolutionTimes.map(issue => {
      const resolutionTime = (issue.resolvedAt!.getTime() - issue.createdAt.getTime()) / (1000 * 60 * 60 * 24);
      return {
        resolutionTime,
        category: issue.categoryId,
        priority: issue.priority
      };
    });

    const avgResolutionTime = resolutionTimeStats.length > 0
      ? resolutionTimeStats.reduce((sum, stat) => sum + stat.resolutionTime, 0) / resolutionTimeStats.length
      : 0;

    // Calculate feedback statistics
    const feedbackAnalytics = {
      totalFeedback: feedbackStats.length,
      averageRating: feedbackStats.length > 0 
        ? feedbackStats.reduce((sum, f) => sum + f.rating, 0) / feedbackStats.length 
        : 0,
      sentimentBreakdown: {
        positive: feedbackStats.filter(f => f.sentiment === 'positive').length,
        neutral: feedbackStats.filter(f => f.sentiment === 'neutral').length,
        negative: feedbackStats.filter(f => f.sentiment === 'negative').length
      }
    };

    // Get category and department names
    const categoryNames = await db.issueCategory.findMany({
      select: { id: true, name: true }
    });

    const departmentNames = await db.department.findMany({
      select: { id: true, name: true }
    });

    const categoryMap = new Map(categoryNames.map(c => [c.id, c.name]));
    const departmentMap = new Map(departmentNames.map(d => [d.id, d.name]));

    // Format grouped data
    const formattedIssuesByCategory = issuesByCategory.map(item => ({
      category: categoryMap.get(item.categoryId) || 'Unknown',
      count: item._count,
      avgSeverity: item._avg.severity || 0
    }));

    const formattedIssuesByDepartment = issuesByDepartment.map(item => ({
      department: departmentMap.get(item.departmentId) || 'Unassigned',
      count: item._count
    }));

    // Calculate trends (comparing with previous period)
    const previousStartDate = new Date(startDate);
    previousStartDate.setDate(previousStartDate.getDate() - parseInt(period));

    const previousPeriodCount = await db.civicIssue.count({
      where: {
        createdAt: {
          gte: previousStartDate,
          lt: startDate
        }
      }
    });

    const trend = previousPeriodCount > 0 
      ? ((totalIssues - previousPeriodCount) / previousPeriodCount) * 100
      : 0;

    // Calculate efficiency metrics
    const efficiencyMetrics = {
      resolutionRate: totalIssues > 0 ? (resolvedIssues / totalIssues) * 100 : 0,
      avgResolutionTime: avgResolutionTime,
      criticalIssueRate: totalIssues > 0 ? (criticalIssues / totalIssues) * 100 : 0,
      citizenSatisfaction: feedbackAnalytics.averageRating
    };

    return NextResponse.json({
      overview: {
        totalIssues,
        resolvedIssues,
        pendingIssues,
        inProgressIssues,
        criticalIssues,
        trend
      },
      distribution: {
        byCategory: formattedIssuesByCategory,
        byDepartment: formattedIssuesByDepartment,
        byPriority: issuesByPriority,
        byStatus: issuesByStatus
      },
      performance: {
        efficiencyMetrics,
        resolutionTimeStats,
        feedbackAnalytics
      },
      recent: {
        recentIssues,
        topReporters
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}


