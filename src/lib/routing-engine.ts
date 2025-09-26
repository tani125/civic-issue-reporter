import { db } from './db';
import { Department, PriorityLevel, IssueStatus } from '@prisma/client';

export interface RoutingRule {
  id: string;
  name: string;
  conditions: RoutingCondition[];
  department: Department;
  priority: PriorityLevel;
  isActive: boolean;
}

export interface RoutingCondition {
  field: 'category' | 'location' | 'severity' | 'timeOfDay' | 'dayOfWeek' | 'weather';
  operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan' | 'between';
  value: any;
}

export interface IssueMetadata {
  id: string;
  category: string;
  latitude: number;
  longitude: number;
  severity: number;
  reportedAt: Date;
  description: string;
  imageUrl?: string;
  voiceNoteUrl?: string;
}

export class AutomatedRoutingEngine {
  private rules: RoutingRule[] = [];
  private departmentWorkloads: Map<string, number> = new Map();
  private teamCapacities: Map<string, number> = new Map();

  constructor() {
    this.initializeDefaultRules();
    this.loadDepartmentWorkloads();
  }

  private initializeDefaultRules() {
    this.rules = [
      {
        id: '1',
        name: 'Critical Infrastructure Issues',
        conditions: [
          { field: 'severity', operator: 'greaterThan', value: 0.8 },
          { field: 'category', operator: 'equals', value: 'open_manholes' }
        ],
        department: Department.EMERGENCY_RESPONSE,
        priority: PriorityLevel.CRITICAL,
        isActive: true
      },
      {
        id: '2',
        name: 'Public Works - Potholes',
        conditions: [
          { field: 'category', operator: 'equals', value: 'potholes' }
        ],
        department: Department.PUBLIC_WORKS,
        priority: PriorityLevel.HIGH,
        isActive: true
      },
      {
        id: '3',
        name: 'Electricity Issues',
        conditions: [
          { field: 'category', operator: 'equals', value: 'electricity_issues' }
        ],
        department: Department.ELECTRICITY,
        priority: PriorityLevel.MEDIUM,
        isActive: true
      },
      {
        id: '4',
        name: 'Sanitation Issues',
        conditions: [
          { field: 'category', operator: 'equals', value: 'sewage_overflow' }
        ],
        department: Department.SANITATION,
        priority: PriorityLevel.MEDIUM,
        isActive: true
      },
      {
        id: '5',
        name: 'Emergency Response - High Severity',
        conditions: [
          { field: 'severity', operator: 'greaterThan', value: 0.7 },
          { field: 'category', operator: 'equals', value: 'fallen_trees' }
        ],
        department: Department.EMERGENCY_RESPONSE,
        priority: PriorityLevel.HIGH,
        isActive: true
      },
      {
        id: '6',
        name: 'Animal Control',
        conditions: [
          { field: 'category', operator: 'equals', value: 'stray_animals' }
        ],
        department: Department.ANIMAL_CONTROL,
        priority: PriorityLevel.MEDIUM,
        isActive: true
      }
    ];
  }

  private async loadDepartmentWorkloads() {
    try {
      const departments = await db.department.findMany({
        include: {
          teams: {
            include: {
              tasks: {
                where: {
                  status: {
                    in: ['PENDING', 'IN_PROGRESS']
                  }
                }
              }
            }
          }
        }
      });

      departments.forEach(dept => {
        const totalTasks = dept.teams.reduce((sum, team) => sum + team.tasks.length, 0);
        this.departmentWorkloads.set(dept.id, totalTasks);
      });
    } catch (error) {
      console.error('Error loading department workloads:', error);
    }
  }

  /**
   * Route an issue to the appropriate department based on rules and current workload
   */
  async routeIssue(issueMetadata: IssueMetadata): Promise<{
    departmentId: string;
    teamId: string;
    priority: PriorityLevel;
    estimatedResolutionTime: number;
    confidence: number;
  }> {
    try {
      // Find matching rules
      const matchingRules = this.findMatchingRules(issueMetadata);
      
      if (matchingRules.length === 0) {
        // Default routing to General department
        return await this.getDefaultRouting();
      }

      // Sort by priority and confidence
      const bestRule = this.selectBestRule(matchingRules, issueMetadata);
      
      // Get department and team information
      const department = await db.department.findFirst({
        where: { name: bestRule.department },
        include: {
          teams: {
            where: { isActive: true },
            include: {
              members: {
                where: { isActive: true }
              }
            }
          }
        }
      });

      if (!department || department.teams.length === 0) {
        return await this.getDefaultRouting();
      }

      // Select the team with the least workload
      const teamWithLeastWorkload = this.selectTeamWithLeastWorkload(department.teams);
      
      // Calculate estimated resolution time based on historical data
      const estimatedResolutionTime = await this.calculateEstimatedResolutionTime(
        bestRule.department,
        issueMetadata.category,
        bestRule.priority
      );

      // Calculate confidence based on rule matching and historical success
      const confidence = this.calculateConfidence(bestRule, issueMetadata);

      return {
        departmentId: department.id,
        teamId: teamWithLeastWorkload.id,
        priority: bestRule.priority,
        estimatedResolutionTime,
        confidence
      };
    } catch (error) {
      console.error('Error in routing engine:', error);
      return await this.getDefaultRouting();
    }
  }

  private findMatchingRules(metadata: IssueMetadata): RoutingRule[] {
    return this.rules.filter(rule => {
      if (!rule.isActive) return false;
      
      return rule.conditions.every(condition => {
        switch (condition.field) {
          case 'category':
            return this.evaluateCondition(metadata.category, condition.operator, condition.value);
          case 'severity':
            return this.evaluateCondition(metadata.severity, condition.operator, condition.value);
          case 'location':
            return this.evaluateLocationCondition(metadata.latitude, metadata.longitude, condition);
          case 'timeOfDay':
            return this.evaluateTimeCondition(metadata.reportedAt, condition);
          default:
            return true;
        }
      });
    });
  }

  private evaluateCondition(actual: any, operator: string, expected: any): boolean {
    switch (operator) {
      case 'equals':
        return actual === expected;
      case 'contains':
        return String(actual).toLowerCase().includes(String(expected).toLowerCase());
      case 'greaterThan':
        return actual > expected;
      case 'lessThan':
        return actual < expected;
      case 'between':
        return actual >= expected[0] && actual <= expected[1];
      default:
        return false;
    }
  }

  private evaluateLocationCondition(lat: number, lng: number, condition: RoutingCondition): boolean {
    // Implement location-based routing logic
    // This could include checking if the issue is in a specific zone or area
    return true; // Simplified for now
  }

  private evaluateTimeCondition(reportedAt: Date, condition: RoutingCondition): boolean {
    const hour = reportedAt.getHours();
    const dayOfWeek = reportedAt.getDay();
    
    switch (condition.field) {
      case 'timeOfDay':
        return this.evaluateCondition(hour, condition.operator, condition.value);
      case 'dayOfWeek':
        return this.evaluateCondition(dayOfWeek, condition.operator, condition.value);
      default:
        return true;
    }
  }

  private selectBestRule(rules: RoutingRule[], metadata: IssueMetadata): RoutingRule {
    // Sort by priority level (CRITICAL > HIGH > MEDIUM > LOW)
    const priorityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
    
    return rules.sort((a, b) => {
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      // If same priority, prefer rules with more specific conditions
      return b.conditions.length - a.conditions.length;
    })[0];
  }

  private selectTeamWithLeastWorkload(teams: any[]): any {
    return teams.reduce((minTeam, team) => {
      const currentWorkload = team.tasks?.length || 0;
      const minWorkload = minTeam.tasks?.length || 0;
      return currentWorkload < minWorkload ? team : minTeam;
    });
  }

  private async calculateEstimatedResolutionTime(
    department: Department,
    category: string,
    priority: PriorityLevel
  ): Promise<number> {
    try {
      // Get historical data for similar issues
      const historicalData = await db.analytics.findMany({
        where: {
          metric: 'resolution_time',
          department: department,
          category: category
        },
        orderBy: { date: 'desc' },
        take: 10
      });

      if (historicalData.length === 0) {
        // Default estimates based on priority
        const defaultTimes = {
          CRITICAL: 2, // hours
          HIGH: 8,     // hours
          MEDIUM: 24,  // hours
          LOW: 72      // hours
        };
        return defaultTimes[priority];
      }

      // Calculate average resolution time
      const avgTime = historicalData.reduce((sum, data) => sum + data.value, 0) / historicalData.length;
      
      // Adjust based on priority
      const priorityMultipliers = {
        CRITICAL: 0.5,
        HIGH: 0.8,
        MEDIUM: 1.0,
        LOW: 1.5
      };

      return avgTime * priorityMultipliers[priority];
    } catch (error) {
      console.error('Error calculating estimated resolution time:', error);
      return 24; // Default 24 hours
    }
  }

  private calculateConfidence(rule: RoutingRule, metadata: IssueMetadata): number {
    let confidence = 0.5; // Base confidence

    // Increase confidence based on number of matching conditions
    confidence += rule.conditions.length * 0.1;

    // Increase confidence for critical issues
    if (rule.priority === PriorityLevel.CRITICAL) {
      confidence += 0.2;
    }

    // Increase confidence for high severity issues
    if (metadata.severity > 0.8) {
      confidence += 0.1;
    }

    return Math.min(confidence, 1.0);
  }

  private async getDefaultRouting() {
    const generalDept = await db.department.findFirst({
      where: { name: Department.GENERAL },
      include: {
        teams: {
          where: { isActive: true },
          take: 1
        }
      }
    });

    return {
      departmentId: generalDept?.id || '',
      teamId: generalDept?.teams[0]?.id || '',
      priority: PriorityLevel.MEDIUM,
      estimatedResolutionTime: 48, // 48 hours default
      confidence: 0.3
    };
  }

  /**
   * Create a task for the assigned team
   */
  async createTaskForIssue(
    issueId: string,
    teamId: string,
    priority: PriorityLevel,
    estimatedTime: number
  ): Promise<string> {
    try {
      const task = await db.task.create({
        data: {
          title: `Resolve Issue #${issueId}`,
          description: `Task created for issue resolution`,
          status: 'PENDING',
          priority,
          issueId,
          teamId,
          dueDate: new Date(Date.now() + estimatedTime * 60 * 60 * 1000) // Convert hours to milliseconds
        }
      });

      return task.id;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  /**
   * Send notification to assigned team
   */
  async notifyTeam(
    teamId: string,
    issueId: string,
    priority: PriorityLevel,
    message: string
  ): Promise<void> {
    try {
      const team = await db.team.findUnique({
        where: { id: teamId },
        include: { members: { where: { isActive: true } } }
      });

      if (!team) return;

      // Create communication records for each team member
      const communications = team.members.map(member => ({
        type: 'PUSH_NOTIFICATION' as const,
        subject: `New ${priority} Priority Issue Assigned`,
        content: message,
        sentTo: member.email || member.phone || '',
        issueId
      }));

      await db.communication.createMany({
        data: communications
      });

      // TODO: Implement actual notification sending (email, SMS, push notifications)
      console.log(`Notifications sent to team ${team.name} for issue ${issueId}`);
    } catch (error) {
      console.error('Error sending notifications:', error);
    }
  }

  /**
   * Update routing rules
   */
  async updateRoutingRule(rule: RoutingRule): Promise<void> {
    const index = this.rules.findIndex(r => r.id === rule.id);
    if (index >= 0) {
      this.rules[index] = rule;
    } else {
      this.rules.push(rule);
    }
  }

  /**
   * Get current routing rules
   */
  getRoutingRules(): RoutingRule[] {
    return this.rules;
  }

  /**
   * Get department workload statistics
   */
  async getDepartmentWorkloads(): Promise<Map<string, { current: number; capacity: number; utilization: number }>> {
    const workloads = new Map();
    
    for (const [deptId, current] of this.departmentWorkloads) {
      const capacity = this.teamCapacities.get(deptId) || 100; // Default capacity
      const utilization = (current / capacity) * 100;
      
      workloads.set(deptId, {
        current,
        capacity,
        utilization: Math.min(utilization, 100)
      });
    }
    
    return workloads;
  }
}

// Export singleton instance
export const routingEngine = new AutomatedRoutingEngine();


