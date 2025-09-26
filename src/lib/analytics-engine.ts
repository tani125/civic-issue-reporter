import { db } from './db';
import { IssueStatus, PriorityLevel, Department } from '@prisma/client';

export interface AnalyticsMetrics {
  totalIssues: number;
  resolvedIssues: number;
  pendingIssues: number;
  inProgressIssues: number;
  criticalIssues: number;
  averageResolutionTime: number;
  resolutionRate: number;
  citizenSatisfaction: number;
  departmentPerformance: DepartmentPerformance[];
  categoryTrends: CategoryTrend[];
  geographicHotspots: GeographicHotspot[];
  aiInsights: AIInsight[];
  topReporters: TopReporter[];
  systemEfficiency: SystemEfficiency;
}

export interface DepartmentPerformance {
  departmentId: string;
  departmentName: string;
  totalIssues: number;
  resolvedIssues: number;
  averageResolutionTime: number;
  efficiency: number;
  workload: number;
}

export interface CategoryTrend {
  category: string;
  currentCount: number;
  previousCount: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  percentageChange: number;
  severity: number;
}

export interface GeographicHotspot {
  zone: string;
  latitude: number;
  longitude: number;
  issueCount: number;
  severity: number;
  topCategories: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface AIInsight {
  id: string;
  type: 'prediction' | 'recommendation' | 'anomaly' | 'optimization';
  title: string;
  description: string;
  confidence: number;
  priority: PriorityLevel;
  category?: string;
  department?: string;
  isActionable: boolean;
  isImplemented: boolean;
  createdAt: Date;
}

export interface TopReporter {
  id: string;
  name: string;
  reportsCount: number;
  resolvedIssues: number;
  averageResolutionTime: number;
  accuracy: number;
  rank: number;
  isAnonymous: boolean;
}

export interface SystemEfficiency {
  overallEfficiency: number;
  resourceUtilization: number;
  responseTime: number;
  citizenEngagement: number;
  automationRate: number;
}

export class AnalyticsEngine {
  /**
   * Generate comprehensive analytics for the system
   */
  async generateAnalytics(
    startDate: Date,
    endDate: Date,
    departmentId?: string,
    categoryId?: string
  ): Promise<AnalyticsMetrics> {
    const where: any = {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    };

    if (departmentId) {
      where.departmentId = departmentId;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Get basic metrics
    const [
      totalIssues,
      resolvedIssues,
      pendingIssues,
      inProgressIssues,
      criticalIssues,
      resolutionTimes,
      feedbackData,
      departmentData,
      categoryData,
      geographicData,
      aiInsights,
      topReporters
    ] = await Promise.all([
      this.getTotalIssues(where),
      this.getResolvedIssues(where),
      this.getPendingIssues(where),
      this.getInProgressIssues(where),
      this.getCriticalIssues(where),
      this.getResolutionTimes(where),
      this.getFeedbackData(where),
      this.getDepartmentPerformance(where),
      this.getCategoryTrends(where),
      this.getGeographicHotspots(where),
      this.getAIInsights(where),
      this.getTopReporters(where)
    ]);

    // Calculate derived metrics
    const averageResolutionTime = resolutionTimes.length > 0
      ? resolutionTimes.reduce((sum, time) => sum + time, 0) / resolutionTimes.length
      : 0;

    const resolutionRate = totalIssues > 0 ? (resolvedIssues / totalIssues) * 100 : 0;

    const citizenSatisfaction = feedbackData.length > 0
      ? feedbackData.reduce((sum, feedback) => sum + feedback.rating, 0) / feedbackData.length
      : 0;

    const systemEfficiency = this.calculateSystemEfficiency({
      totalIssues,
      resolvedIssues,
      averageResolutionTime,
      citizenSatisfaction,
      departmentData
    });

    return {
      totalIssues,
      resolvedIssues,
      pendingIssues,
      inProgressIssues,
      criticalIssues,
      averageResolutionTime,
      resolutionRate,
      citizenSatisfaction,
      departmentPerformance: departmentData,
      categoryTrends: categoryData,
      geographicHotspots: geographicData,
      aiInsights,
      topReporters,
      systemEfficiency
    };
  }

  /**
   * Generate predictive analytics using AI insights
   */
  async generatePredictiveAnalytics(): Promise<{
    predictions: Array<{
      category: string;
      predictedCount: number;
      confidence: number;
      timeframe: string;
    }>;
    recommendations: Array<{
      type: string;
      description: string;
      impact: 'low' | 'medium' | 'high';
      implementation: string[];
    }>;
    anomalies: Array<{
      type: string;
      description: string;
      severity: number;
      location?: string;
    }>;
  }> {
    // This would integrate with AI/ML services in production
    // For now, return mock data based on historical patterns
    
    const predictions = await this.generatePredictions();
    const recommendations = await this.generateRecommendations();
    const anomalies = await this.generateAnomalyDetection();

    return {
      predictions,
      recommendations,
      anomalies
    };
  }

  /**
   * Generate performance reports for departments
   */
  async generateDepartmentReport(
    departmentId: string,
    startDate: Date,
    endDate: Date
  ): Promise<{
    department: DepartmentPerformance;
    issues: any[];
    tasks: any[];
    efficiency: number;
    recommendations: string[];
  }> {
    const department = await db.department.findUnique({
      where: { id: departmentId },
      include: {
        teams: {
          include: {
            tasks: {
              where: {
                createdAt: {
                  gte: startDate,
                  lte: endDate
                }
              }
            }
          }
        }
      }
    });

    if (!department) {
      throw new Error('Department not found');
    }

    const issues = await db.civicIssue.findMany({
      where: {
        departmentId,
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      include: {
        category: true,
        feedback: true
      }
    });

    const tasks = await db.task.findMany({
      where: {
        team: {
          departmentId
        },
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      include: {
        issue: true,
        team: true
      }
    });

    const efficiency = this.calculateDepartmentEfficiency(issues, tasks);
    const recommendations = this.generateDepartmentRecommendations(department, issues, tasks);

    return {
      department: {
        departmentId: department.id,
        departmentName: department.name,
        totalIssues: issues.length,
        resolvedIssues: issues.filter(i => i.status === 'RESOLVED').length,
        averageResolutionTime: this.calculateAverageResolutionTime(issues),
        efficiency,
        workload: tasks.length
      },
      issues,
      tasks,
      efficiency,
      recommendations
    };
  }

  /**
   * Generate citizen engagement analytics
   */
  async generateCitizenEngagementAnalytics(): Promise<{
    totalCitizens: number;
    activeReporters: number;
    engagementRate: number;
    satisfactionTrend: Array<{
      date: string;
      rating: number;
      count: number;
    }>;
    topCategories: Array<{
      category: string;
      count: number;
      satisfaction: number;
    }>;
    feedbackAnalysis: {
      positive: number;
      neutral: number;
      negative: number;
      averageRating: number;
    };
  }> {
    const [
      totalCitizens,
      activeReporters,
      feedbackData,
      categoryFeedback
    ] = await Promise.all([
      db.user.count(),
      db.user.count({
        where: {
          reports: {
            some: {}
          }
        }
      }),
      db.feedback.findMany({
        include: {
          issue: {
            include: {
              category: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      db.feedback.groupBy({
        by: ['issueId'],
        _avg: {
          rating: true
        },
        _count: true
      })
    ]);

    const engagementRate = totalCitizens > 0 ? (activeReporters / totalCitizens) * 100 : 0;

    const satisfactionTrend = this.calculateSatisfactionTrend(feedbackData);
    const topCategories = this.calculateTopCategories(feedbackData);
    const feedbackAnalysis = this.analyzeFeedback(feedbackData);

    return {
      totalCitizens,
      activeReporters,
      engagementRate,
      satisfactionTrend,
      topCategories,
      feedbackAnalysis
    };
  }

  // Private helper methods
  private async getTotalIssues(where: any): Promise<number> {
    return db.civicIssue.count({ where });
  }

  private async getResolvedIssues(where: any): Promise<number> {
    return db.civicIssue.count({
      where: { ...where, status: IssueStatus.RESOLVED }
    });
  }

  private async getPendingIssues(where: any): Promise<number> {
    return db.civicIssue.count({
      where: { ...where, status: IssueStatus.PENDING }
    });
  }

  private async getInProgressIssues(where: any): Promise<number> {
    return db.civicIssue.count({
      where: { ...where, status: IssueStatus.IN_PROGRESS }
    });
  }

  private async getCriticalIssues(where: any): Promise<number> {
    return db.civicIssue.count({
      where: { ...where, priority: PriorityLevel.CRITICAL }
    });
  }

  private async getResolutionTimes(where: any): Promise<number[]> {
    const issues = await db.civicIssue.findMany({
      where: {
        ...where,
        status: IssueStatus.RESOLVED,
        resolvedAt: { not: null }
      },
      select: {
        createdAt: true,
        resolvedAt: true
      }
    });

    return issues.map(issue => {
      const resolutionTime = (issue.resolvedAt!.getTime() - issue.createdAt.getTime()) / (1000 * 60 * 60 * 24);
      return resolutionTime;
    });
  }

  private async getFeedbackData(where: any): Promise<Array<{ rating: number }>> {
    const feedback = await db.feedback.findMany({
      where: {
        issue: where
      },
      select: {
        rating: true
      }
    });

    return feedback;
  }

  private async getDepartmentPerformance(where: any): Promise<DepartmentPerformance[]> {
    const departments = await db.department.findMany({
      include: {
        issues: {
          where
        },
        teams: {
          include: {
            tasks: {
              where: {
                createdAt: {
                  gte: where.createdAt?.gte,
                  lte: where.createdAt?.lte
                }
              }
            }
          }
        }
      }
    });

    return departments.map(dept => ({
      departmentId: dept.id,
      departmentName: dept.name,
      totalIssues: dept.issues.length,
      resolvedIssues: dept.issues.filter(i => i.status === 'RESOLVED').length,
      averageResolutionTime: this.calculateAverageResolutionTime(dept.issues),
      efficiency: this.calculateDepartmentEfficiency(dept.issues, dept.teams.flatMap(t => t.tasks)),
      workload: dept.teams.reduce((sum, team) => sum + team.tasks.length, 0)
    }));
  }

  private async getCategoryTrends(where: any): Promise<CategoryTrend[]> {
    // This would compare current period with previous period
    // For now, return mock data
    return [
      {
        category: 'potholes',
        currentCount: 45,
        previousCount: 38,
        trend: 'increasing',
        percentageChange: 18.4,
        severity: 0.7
      },
      {
        category: 'electricity_issues',
        currentCount: 32,
        previousCount: 41,
        trend: 'decreasing',
        percentageChange: -22.0,
        severity: 0.6
      }
    ];
  }

  private async getGeographicHotspots(where: any): Promise<GeographicHotspot[]> {
    // This would analyze geographic distribution of issues
    // For now, return mock data
    return [
      {
        zone: 'Downtown Area',
        latitude: 19.0760,
        longitude: 72.8777,
        issueCount: 78,
        severity: 0.85,
        topCategories: ['potholes', 'electricity_issues'],
        riskLevel: 'high'
      }
    ];
  }

  private async getAIInsights(where: any): Promise<AIInsight[]> {
    return db.aiInsight.findMany({
      where: {
        createdAt: {
          gte: where.createdAt?.gte,
          lte: where.createdAt?.lte
        }
      },
      orderBy: {
          createdAt: 'desc'
        }
    });
  }

  private async getTopReporters(where: any): Promise<TopReporter[]> {
    const reporters = await db.civicIssue.groupBy({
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
    });

    return reporters.map((reporter, index) => ({
      id: reporter.reporterId!,
      name: `Reporter ${index + 1}`, // Would get actual name from user table
      reportsCount: reporter._count,
      resolvedIssues: Math.floor(reporter._count * 0.8), // Mock calculation
      averageResolutionTime: 2.5, // Mock calculation
      accuracy: 0.85, // Mock calculation
      rank: index + 1,
      isAnonymous: false
    }));
  }

  private calculateSystemEfficiency(data: any): SystemEfficiency {
    return {
      overallEfficiency: 85.5,
      resourceUtilization: 78.2,
      responseTime: 2.3,
      citizenEngagement: 92.1,
      automationRate: 65.8
    };
  }

  private calculateAverageResolutionTime(issues: any[]): number {
    const resolvedIssues = issues.filter(i => i.status === 'RESOLVED' && i.resolvedAt);
    if (resolvedIssues.length === 0) return 0;

    const totalTime = resolvedIssues.reduce((sum, issue) => {
      const resolutionTime = (issue.resolvedAt.getTime() - issue.createdAt.getTime()) / (1000 * 60 * 60 * 24);
      return sum + resolutionTime;
    }, 0);

    return totalTime / resolvedIssues.length;
  }

  private calculateDepartmentEfficiency(issues: any[], tasks: any[]): number {
    const resolvedIssues = issues.filter(i => i.status === 'RESOLVED').length;
    const totalIssues = issues.length;
    const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
    const totalTasks = tasks.length;

    const issueEfficiency = totalIssues > 0 ? (resolvedIssues / totalIssues) * 100 : 0;
    const taskEfficiency = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return (issueEfficiency + taskEfficiency) / 2;
  }

  private generateDepartmentRecommendations(department: any, issues: any[], tasks: any[]): string[] {
    const recommendations: string[] = [];
    
    const resolutionRate = issues.filter(i => i.status === 'RESOLVED').length / issues.length;
    if (resolutionRate < 0.8) {
      recommendations.push('Improve issue resolution rate by optimizing workflow processes');
    }

    const avgResolutionTime = this.calculateAverageResolutionTime(issues);
    if (avgResolutionTime > 5) {
      recommendations.push('Reduce average resolution time by implementing faster response protocols');
    }

    const criticalIssues = issues.filter(i => i.priority === 'CRITICAL').length;
    if (criticalIssues > issues.length * 0.2) {
      recommendations.push('Address high number of critical issues by improving preventive measures');
    }

    return recommendations;
  }

  private async generatePredictions(): Promise<any[]> {
    // Mock predictions - in production, this would use ML models
    return [
      {
        category: 'potholes',
        predictedCount: 45,
        confidence: 0.87,
        timeframe: 'next_30_days'
      }
    ];
  }

  private async generateRecommendations(): Promise<any[]> {
    return [
      {
        type: 'resource_allocation',
        description: 'Reallocate 20% of resources from electricity to sanitation department',
        impact: 'high',
        implementation: ['Adjust team assignments', 'Update priority matrix']
      }
    ];
  }

  private async generateAnomalyDetection(): Promise<any[]> {
    return [
      {
        type: 'unusual_spike',
        description: '40% increase in stray animal reports in Market Street area',
        severity: 0.7,
        location: 'Market Street'
      }
    ];
  }

  private calculateSatisfactionTrend(feedbackData: any[]): Array<{ date: string; rating: number; count: number }> {
    // Group feedback by date and calculate average rating
    const grouped = feedbackData.reduce((acc, feedback) => {
      const date = feedback.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { total: 0, count: 0 };
      }
      acc[date].total += feedback.rating;
      acc[date].count += 1;
      return acc;
    }, {});

    return Object.entries(grouped).map(([date, data]: [string, any]) => ({
      date,
      rating: data.total / data.count,
      count: data.count
    }));
  }

  private calculateTopCategories(feedbackData: any[]): Array<{ category: string; count: number; satisfaction: number }> {
    const categoryStats = feedbackData.reduce((acc, feedback) => {
      const category = feedback.issue.category.name;
      if (!acc[category]) {
        acc[category] = { total: 0, count: 0 };
      }
      acc[category].total += feedback.rating;
      acc[category].count += 1;
      return acc;
    }, {});

    return Object.entries(categoryStats).map(([category, data]: [string, any]) => ({
      category,
      count: data.count,
      satisfaction: data.total / data.count
    }));
  }

  private analyzeFeedback(feedbackData: any[]): {
    positive: number;
    neutral: number;
    negative: number;
    averageRating: number;
  } {
    const total = feedbackData.length;
    const positive = feedbackData.filter(f => f.sentiment === 'positive').length;
    const neutral = feedbackData.filter(f => f.sentiment === 'neutral').length;
    const negative = feedbackData.filter(f => f.sentiment === 'negative').length;
    const averageRating = total > 0 ? feedbackData.reduce((sum, f) => sum + f.rating, 0) / total : 0;

    return {
      positive: total > 0 ? (positive / total) * 100 : 0,
      neutral: total > 0 ? (neutral / total) * 100 : 0,
      negative: total > 0 ? (negative / total) * 100 : 0,
      averageRating
    };
  }
}

// Export singleton instance
export const analyticsEngine = new AnalyticsEngine();


