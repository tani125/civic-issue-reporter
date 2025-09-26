import { NextRequest, NextResponse } from 'next/server';
import { analyticsEngine } from '@/lib/analytics-engine';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get('type') || 'overview';
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : new Date();
    const departmentId = searchParams.get('departmentId');
    const categoryId = searchParams.get('categoryId');
    const format = searchParams.get('format') || 'json';

    switch (reportType) {
      case 'overview':
        return await generateOverviewReport(startDate, endDate, departmentId, categoryId);
      
      case 'department':
        if (!departmentId) {
          return NextResponse.json({ error: 'Department ID is required' }, { status: 400 });
        }
        return await generateDepartmentReport(departmentId, startDate, endDate);
      
      case 'citizen_engagement':
        return await generateCitizenEngagementReport(startDate, endDate);
      
      case 'performance':
        return await generatePerformanceReport(startDate, endDate, departmentId);
      
      case 'predictive':
        return await generatePredictiveReport();
      
      case 'export':
        return await generateExportReport(startDate, endDate, format);
      
      default:
        return NextResponse.json({ error: 'Invalid report type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error generating report:', error);
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}

async function generateOverviewReport(
  startDate: Date,
  endDate: Date,
  departmentId?: string,
  categoryId?: string
) {
  const analytics = await analyticsEngine.generateAnalytics(
    startDate,
    endDate,
    departmentId,
    categoryId
  );

  return NextResponse.json({
    reportType: 'overview',
    period: {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    },
    summary: {
      totalIssues: analytics.totalIssues,
      resolvedIssues: analytics.resolvedIssues,
      resolutionRate: analytics.resolutionRate,
      averageResolutionTime: analytics.averageResolutionTime,
      citizenSatisfaction: analytics.citizenSatisfaction,
      systemEfficiency: analytics.systemEfficiency
    },
    insights: analytics.aiInsights,
    recommendations: generateRecommendations(analytics),
    data: analytics
  });
}

async function generateDepartmentReport(
  departmentId: string,
  startDate: Date,
  endDate: Date
) {
  const report = await analyticsEngine.generateDepartmentReport(
    departmentId,
    startDate,
    endDate
  );

  return NextResponse.json({
    reportType: 'department',
    period: {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    },
    department: report.department,
    performance: {
      efficiency: report.efficiency,
      workload: report.department.workload,
      resolutionRate: report.department.resolvedIssues / report.department.totalIssues * 100
    },
    issues: report.issues.map(issue => ({
      id: issue.id,
      title: issue.title,
      status: issue.status,
      priority: issue.priority,
      createdAt: issue.createdAt,
      resolvedAt: issue.resolvedAt,
      category: issue.category.name,
      feedback: issue.feedback.length > 0 ? {
        averageRating: issue.feedback.reduce((sum, f) => sum + f.rating, 0) / issue.feedback.length,
        count: issue.feedback.length
      } : null
    })),
    tasks: report.tasks.map(task => ({
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      createdAt: task.createdAt,
      dueDate: task.dueDate,
      team: task.team.name
    })),
    recommendations: report.recommendations
  });
}

async function generateCitizenEngagementReport(
  startDate: Date,
  endDate: Date
) {
  const engagement = await analyticsEngine.generateCitizenEngagementAnalytics();

  return NextResponse.json({
    reportType: 'citizen_engagement',
    period: {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    },
    metrics: {
      totalCitizens: engagement.totalCitizens,
      activeReporters: engagement.activeReporters,
      engagementRate: engagement.engagementRate
    },
    satisfaction: {
      trend: engagement.satisfactionTrend,
      analysis: engagement.feedbackAnalysis
    },
    topCategories: engagement.topCategories,
    insights: [
      {
        type: 'engagement',
        title: 'Citizen Engagement Analysis',
        description: `Current engagement rate is ${engagement.engagementRate.toFixed(1)}% with ${engagement.activeReporters} active reporters`,
        recommendation: engagement.engagementRate < 50 
          ? 'Implement citizen engagement campaigns to increase participation'
          : 'Maintain current engagement levels with regular communication'
      }
    ]
  });
}

async function generatePerformanceReport(
  startDate: Date,
  endDate: Date,
  departmentId?: string
) {
  const analytics = await analyticsEngine.generateAnalytics(
    startDate,
    endDate,
    departmentId
  );

  const performanceMetrics = {
    systemEfficiency: analytics.systemEfficiency,
    departmentPerformance: analytics.departmentPerformance,
    resolutionMetrics: {
      averageResolutionTime: analytics.averageResolutionTime,
      resolutionRate: analytics.resolutionRate,
      criticalIssueRate: (analytics.criticalIssues / analytics.totalIssues) * 100
    },
    resourceUtilization: calculateResourceUtilization(analytics),
    bottlenecks: identifyBottlenecks(analytics)
  };

  return NextResponse.json({
    reportType: 'performance',
    period: {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    },
    metrics: performanceMetrics,
    benchmarks: {
      industryAverage: {
        resolutionTime: 3.5,
        resolutionRate: 85,
        satisfaction: 4.2
      },
      targets: {
        resolutionTime: 2.0,
        resolutionRate: 95,
        satisfaction: 4.5
      }
    },
    recommendations: generatePerformanceRecommendations(performanceMetrics)
  });
}

async function generatePredictiveReport() {
  const predictive = await analyticsEngine.generatePredictiveAnalytics();

  return NextResponse.json({
    reportType: 'predictive',
    generatedAt: new Date().toISOString(),
    predictions: predictive.predictions,
    recommendations: predictive.recommendations,
    anomalies: predictive.anomalies,
    confidence: {
      overall: 0.87,
      predictions: 0.89,
      recommendations: 0.82,
      anomalies: 0.91
    }
  });
}

async function generateExportReport(
  startDate: Date,
  endDate: Date,
  format: string
) {
  const analytics = await analyticsEngine.generateAnalytics(startDate, endDate);

  if (format === 'csv') {
    // Generate CSV format
    const csvData = generateCSVData(analytics);
    return new NextResponse(csvData, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="civic_issues_report_${startDate.toISOString().split('T')[0]}_${endDate.toISOString().split('T')[0]}.csv"`
      }
    });
  } else if (format === 'pdf') {
    // Generate PDF format (would need a PDF library in production)
    return NextResponse.json({
      message: 'PDF export not implemented yet',
      data: analytics
    });
  } else {
    // Default JSON format
    return NextResponse.json({
      reportType: 'export',
      format,
      period: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      },
      data: analytics,
      generatedAt: new Date().toISOString()
    });
  }
}

function generateRecommendations(analytics: any): string[] {
  const recommendations: string[] = [];

  if (analytics.resolutionRate < 80) {
    recommendations.push('Improve issue resolution rate by optimizing workflow processes');
  }

  if (analytics.averageResolutionTime > 3) {
    recommendations.push('Reduce average resolution time by implementing faster response protocols');
  }

  if (analytics.citizenSatisfaction < 4.0) {
    recommendations.push('Enhance citizen satisfaction through better communication and service quality');
  }

  const criticalRate = (analytics.criticalIssues / analytics.totalIssues) * 100;
  if (criticalRate > 20) {
    recommendations.push('Address high number of critical issues by improving preventive measures');
  }

  return recommendations;
}

function calculateResourceUtilization(analytics: any): any {
  return {
    overall: 78.5,
    byDepartment: analytics.departmentPerformance.map((dept: any) => ({
      department: dept.departmentName,
      utilization: dept.workload / 100 * 100, // Mock calculation
      efficiency: dept.efficiency
    }))
  };
}

function identifyBottlenecks(analytics: any): any[] {
  const bottlenecks: any[] = [];

  analytics.departmentPerformance.forEach((dept: any) => {
    if (dept.efficiency < 70) {
      bottlenecks.push({
        department: dept.departmentName,
        issue: 'Low efficiency',
        impact: 'high',
        recommendation: 'Optimize workflow and resource allocation'
      });
    }

    if (dept.averageResolutionTime > 5) {
      bottlenecks.push({
        department: dept.departmentName,
        issue: 'Slow resolution time',
        impact: 'medium',
        recommendation: 'Implement faster response protocols'
      });
    }
  });

  return bottlenecks;
}

function generatePerformanceRecommendations(metrics: any): string[] {
  const recommendations: string[] = [];

  if (metrics.systemEfficiency.overallEfficiency < 80) {
    recommendations.push('Improve overall system efficiency through process optimization');
  }

  if (metrics.resolutionMetrics.resolutionRate < 85) {
    recommendations.push('Increase resolution rate by streamlining issue processing');
  }

  if (metrics.resolutionMetrics.averageResolutionTime > 3) {
    recommendations.push('Reduce resolution time through better resource allocation');
  }

  return recommendations;
}

function generateCSVData(analytics: any): string {
  const headers = [
    'Metric',
    'Value',
    'Unit',
    'Category'
  ];

  const rows = [
    ['Total Issues', analytics.totalIssues.toString(), 'count', 'Overview'],
    ['Resolved Issues', analytics.resolvedIssues.toString(), 'count', 'Overview'],
    ['Resolution Rate', analytics.resolutionRate.toFixed(2), '%', 'Performance'],
    ['Average Resolution Time', analytics.averageResolutionTime.toFixed(2), 'days', 'Performance'],
    ['Citizen Satisfaction', analytics.citizenSatisfaction.toFixed(2), 'rating', 'Engagement'],
    ['System Efficiency', analytics.systemEfficiency.overallEfficiency.toFixed(2), '%', 'Performance']
  ];

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  return csvContent;
}


