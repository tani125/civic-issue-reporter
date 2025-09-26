import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const apiDocumentation = {
    title: "Civic Issue Reporter API",
    version: "1.0.0",
    description: "Comprehensive API for civic issue management system with advanced analytics, automated routing, and multimedia support",
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
    endpoints: {
      // Core Issue Management
      issues: {
        "GET /api/issues": {
          description: "Get all issues with filtering and pagination",
          parameters: {
            status: "Filter by issue status (pending, acknowledged, in_progress, resolved, rejected)",
            priority: "Filter by priority (low, medium, high, critical)",
            category: "Filter by category ID",
            search: "Search in title, description, or address",
            page: "Page number for pagination",
            limit: "Number of items per page"
          },
          response: "Array of issues with pagination metadata"
        },
        "POST /api/issues": {
          description: "Create a new civic issue",
          body: {
            title: "string (required)",
            description: "string",
            categoryId: "string (required)",
            latitude: "number (required)",
            longitude: "number (required)",
            address: "string",
            imageUrl: "string",
            voiceNoteUrl: "string",
            language: "string (default: en)"
          },
          response: "Created issue object"
        },
        "PATCH /api/issues/[id]": {
          description: "Update an existing issue",
          body: "Partial issue data",
          response: "Updated issue object"
        }
      },

      // Admin Management
      admin: {
        "GET /api/admin/issues": {
          description: "Get issues with advanced filtering for admin dashboard",
          parameters: {
            status: "Issue status filter",
            priority: "Priority filter",
            category: "Category filter",
            department: "Department filter",
            search: "Search term",
            page: "Page number",
            limit: "Items per page",
            sortBy: "Sort field",
            sortOrder: "Sort order (asc/desc)"
          },
          response: "Issues with analytics data and pagination"
        },
        "PATCH /api/admin/issues": {
          description: "Bulk update issues (admin only)",
          body: {
            issueId: "string",
            updates: "object with fields to update"
          }
        },
        "GET /api/admin/analytics": {
          description: "Get comprehensive analytics data",
          parameters: {
            period: "Time period in days (default: 30)",
            department: "Filter by department",
            category: "Filter by category"
          },
          response: "Analytics data including metrics, trends, and insights"
        },
        "GET /api/admin/tasks": {
          description: "Get task management data",
          parameters: {
            status: "Task status filter",
            priority: "Priority filter",
            teamId: "Filter by team",
            assigneeId: "Filter by assignee"
          },
          response: "Tasks with related data"
        },
        "POST /api/admin/tasks": {
          description: "Create a new task",
          body: {
            title: "string (required)",
            description: "string",
            issueId: "string (required)",
            teamId: "string (required)",
            assignedTo: "string",
            priority: "PriorityLevel",
            dueDate: "ISO date string"
          }
        },
        "PATCH /api/admin/tasks": {
          description: "Update task status or details",
          body: {
            taskId: "string",
            updates: "object with fields to update"
          }
        }
      },

      // Automated Routing
      routing: {
        "POST /api/admin/routing": {
          description: "Route an issue to appropriate department using AI",
          body: {
            issueId: "string (required)"
          },
          response: "Routing result with department, team, and estimated time"
        },
        "GET /api/admin/routing": {
          description: "Get routing configuration and statistics",
          parameters: {
            action: "Type of data (rules, workloads, departments)"
          }
        },
        "PUT /api/admin/routing": {
          description: "Update routing rules",
          body: {
            rule: "Routing rule object"
          }
        }
      },

      // Analytics and Reporting
      reports: {
        "GET /api/admin/reports": {
          description: "Generate comprehensive reports",
          parameters: {
            type: "Report type (overview, department, citizen_engagement, performance, predictive, export)",
            startDate: "Start date (ISO string)",
            endDate: "End date (ISO string)",
            departmentId: "Filter by department",
            categoryId: "Filter by category",
            format: "Export format (json, csv, pdf)"
          },
          response: "Report data in requested format"
        }
      },

      // Multimedia Handling
      upload: {
        "POST /api/upload": {
          description: "Upload multimedia files with processing",
          body: "FormData with file and metadata",
          parameters: {
            file: "File to upload (required)",
            issueId: "Associated issue ID",
            userId: "User ID",
            fileType: "File type (image, video, audio, document)"
          },
          response: "Processed file information with URLs"
        },
        "GET /api/upload": {
          description: "Get uploaded files with filtering",
          parameters: {
            issueId: "Filter by issue",
            userId: "Filter by user",
            fileType: "Filter by file type",
            page: "Page number",
            limit: "Items per page"
          }
        }
      },

      // Media Serving
      media: {
        "GET /api/media/[id]": {
          description: "Serve media files with caching",
          parameters: {
            id: "File ID",
            thumbnail: "Get thumbnail version (true/false)"
          },
          response: "File stream with appropriate headers"
        },
        "DELETE /api/media/[id]": {
          description: "Delete media file",
          response: "Success confirmation"
        }
      },

      // External Integrations
      integrations: {
        "GET /api/integrations/external": {
          description: "Access external services",
          parameters: {
            service: "Service type (maps, weather, sms, email, social)",
            action: "Action to perform"
          }
        },
        "POST /api/integrations/external": {
          description: "Trigger external service actions",
          body: {
            service: "Service type",
            action: "Action to perform",
            data: "Action-specific data"
          }
        },
        "POST /api/integrations/webhook": {
          description: "Webhook endpoint for external integrations",
          headers: {
            "x-webhook-signature": "Webhook signature",
            "x-webhook-id": "Webhook ID"
          },
          body: {
            event: "Event type",
            data: "Event data"
          }
        },
        "GET /api/integrations/webhook": {
          description: "Get webhook logs",
          parameters: {
            event: "Filter by event type",
            limit: "Number of logs to return"
          }
        }
      },

      // Health and Status
      health: {
        "GET /api/health": {
          description: "System health check",
          response: "Health status and metrics"
        }
      }
    },

    // Authentication and Rate Limiting
    authentication: {
      type: "API Key or JWT Token",
      header: "Authorization: Bearer <token>",
      description: "All endpoints require authentication except health check"
    },

    rateLimiting: {
      general: "100 requests per 15 minutes",
      upload: "10 uploads per hour",
      issueCreation: "5 issues per hour",
      admin: "50 operations per 5 minutes"
    },

    // Data Models
    models: {
      Issue: {
        id: "string",
        title: "string",
        description: "string",
        status: "IssueStatus enum",
        priority: "PriorityLevel enum",
        category: "IssueCategory object",
        department: "Department object",
        reporter: "User object",
        location: "Location object",
        createdAt: "ISO date string",
        updatedAt: "ISO date string",
        assignedTo: "string",
        severity: "number (0-1)",
        analytics: "Analytics object"
      },
      Task: {
        id: "string",
        title: "string",
        description: "string",
        status: "TaskStatus enum",
        priority: "PriorityLevel enum",
        issue: "Issue object",
        team: "Team object",
        assignee: "TeamMember object",
        dueDate: "ISO date string",
        createdAt: "ISO date string"
      },
      Analytics: {
        totalIssues: "number",
        resolvedIssues: "number",
        resolutionRate: "number",
        averageResolutionTime: "number",
        citizenSatisfaction: "number",
        systemEfficiency: "SystemEfficiency object",
        departmentPerformance: "DepartmentPerformance array",
        categoryTrends: "CategoryTrend array",
        geographicHotspots: "GeographicHotspot array",
        aiInsights: "AIInsight array"
      }
    },

    // Error Handling
    errorCodes: {
      400: "Bad Request - Invalid parameters",
      401: "Unauthorized - Invalid or missing authentication",
      403: "Forbidden - Insufficient permissions",
      404: "Not Found - Resource not found",
      413: "Payload Too Large - File size exceeds limit",
      415: "Unsupported Media Type - Invalid file type",
      429: "Too Many Requests - Rate limit exceeded",
      500: "Internal Server Error - Server error"
    },

    // Examples
    examples: {
      createIssue: {
        method: "POST",
        url: "/api/issues",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer <token>"
        },
        body: {
          title: "Large pothole on Main Street",
          description: "Dangerous pothole causing traffic issues",
          categoryId: "cat_123",
          latitude: 19.0760,
          longitude: 72.8777,
          address: "Main Street, Mumbai",
          language: "en"
        }
      },
      uploadFile: {
        method: "POST",
        url: "/api/upload",
        headers: {
          "Authorization": "Bearer <token>"
        },
        body: "FormData with file and metadata"
      },
      getAnalytics: {
        method: "GET",
        url: "/api/admin/analytics?period=30&department=dept_123",
        headers: {
          "Authorization": "Bearer <token>"
        }
      }
    }
  };

  return NextResponse.json(apiDocumentation, {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
    }
  });
}


