"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  Filter, 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  Clock, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  MapPin,
  Calendar,
  MessageSquare,
  Bell,
  Target,
  Zap,
  Brain,
  Activity,
  PieChart,
  LineChart,
  Settings,
  Download,
  RefreshCw
} from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useToast } from "@/hooks/use-toast";

interface Issue {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  category: {
    name: string;
  };
  department?: {
    name: string;
  };
  reporter?: {
    name: string;
    isAnonymous: boolean;
  };
  location: {
    address?: string;
  };
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  severity?: number;
  analytics?: {
    resolutionTime?: number;
    feedbackStats?: {
      averageRating: number;
      positiveSentiment: number;
      totalFeedback: number;
    };
    taskCount: number;
    commentCount: number;
  };
}

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  issue: {
    id: string;
    title: string;
    category: {
      name: string;
    };
  };
  team: {
    name: string;
    department: {
      name: string;
    };
  };
  assignee?: {
    name: string;
  };
  createdAt: string;
}

interface Analytics {
  overview: {
    totalIssues: number;
    resolvedIssues: number;
    pendingIssues: number;
    inProgressIssues: number;
    criticalIssues: number;
    trend: number;
  };
  distribution: {
    byCategory: Array<{ category: string; count: number; avgSeverity: number }>;
    byDepartment: Array<{ department: string; count: number }>;
    byPriority: Array<{ priority: string; _count: number }>;
    byStatus: Array<{ status: string; _count: number }>;
  };
  performance: {
    efficiencyMetrics: {
      resolutionRate: number;
      avgResolutionTime: number;
      criticalIssueRate: number;
      citizenSatisfaction: number;
    };
    resolutionTimeStats: Array<{
      resolutionTime: number;
      category: string;
      priority: string;
    }>;
    feedbackAnalytics: {
      totalFeedback: number;
      averageRating: number;
      sentimentBreakdown: {
        positive: number;
        neutral: number;
        negative: number;
      };
    };
  };
}

export function AdminDashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    priority: "all",
    category: "all",
    department: "all",
    dateRange: "30"
  });

  // Pagination states
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalCount: 0,
    totalPages: 0
  });

  const { t } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, [filters, pagination.page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...filters,
        page: pagination.page.toString(),
        limit: pagination.limit.toString()
      });

      const [issuesRes, tasksRes, analyticsRes] = await Promise.all([
        fetch(`/api/admin/issues?${params}`),
        fetch(`/api/admin/tasks?${params}`),
        fetch(`/api/admin/analytics?period=${filters.dateRange}`)
      ]);

      const [issuesData, tasksData, analyticsData] = await Promise.all([
        issuesRes.json(),
        tasksRes.json(),
        analyticsRes.json()
      ]);

      setIssues(issuesData.issues || []);
      setTasks(tasksData.tasks || []);
      setAnalytics(analyticsData);
      setPagination(prev => ({
        ...prev,
        totalCount: issuesData.pagination?.totalCount || 0,
        totalPages: issuesData.pagination?.totalPages || 0
      }));
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateIssueStatus = async (issueId: string, newStatus: string) => {
    try {
      const response = await fetch('/api/admin/issues', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueId,
          updates: { status: newStatus }
        })
      });

      if (response.ok) {
        setIssues(prev => prev.map(issue => 
          issue.id === issueId 
            ? { ...issue, status: newStatus, updatedAt: new Date().toISOString() }
            : issue
        ));
        toast({
          title: "Success",
          description: "Issue status updated successfully"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update issue status",
        variant: "destructive"
      });
    }
  };

  const assignIssue = async (issueId: string, assignee: string) => {
    try {
      const response = await fetch('/api/admin/issues', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueId,
          updates: { assignedTo: assignee }
        })
      });

      if (response.ok) {
        setIssues(prev => prev.map(issue => 
          issue.id === issueId 
            ? { ...issue, assignedTo: assignee, updatedAt: new Date().toISOString() }
            : issue
        ));
        toast({
          title: "Success",
          description: "Issue assigned successfully"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to assign issue",
        variant: "destructive"
      });
    }
  };

  const createTask = async (taskData: any) => {
    try {
      const response = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });

      if (response.ok) {
        const newTask = await response.json();
        setTasks(prev => [newTask, ...prev]);
        setShowCreateTask(false);
        toast({
          title: "Success",
          description: "Task created successfully"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create task",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "RESOLVED": return "bg-green-500";
      case "IN_PROGRESS": return "bg-blue-500";
      case "ACKNOWLEDGED": return "bg-purple-500";
      case "PENDING": return "bg-yellow-500";
      case "REJECTED": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "CRITICAL": return "destructive";
      case "HIGH": return "default";
      case "MEDIUM": return "secondary";
      case "LOW": return "outline";
      default: return "outline";
    }
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED": return "bg-green-500";
      case "IN_PROGRESS": return "bg-blue-500";
      case "PENDING": return "bg-yellow-500";
      case "CANCELLED": return "bg-red-500";
      case "ON_HOLD": return "bg-gray-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">Civic Issue Management System</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => fetchData()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6 p-4">
        {/* Analytics Overview */}
        {analytics && analytics.overview && analytics.performance ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Issues</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.overview.totalIssues || 0}</div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  {analytics.overview.trend > 0 ? '+' : ''}{analytics.overview.trend?.toFixed(1) || 0}% from last period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.performance.efficiencyMetrics?.resolutionRate?.toFixed(1) || 0}%</div>
                <p className="text-xs text-muted-foreground">
                  {analytics.overview.resolvedIssues || 0} of {analytics.overview.totalIssues || 0} resolved
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Resolution Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.performance.efficiencyMetrics?.avgResolutionTime?.toFixed(1) || 0} days</div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  -15% improvement
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Citizen Satisfaction</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.performance.efficiencyMetrics?.citizenSatisfaction?.toFixed(1) || 0}/5</div>
                <p className="text-xs text-muted-foreground">
                  Based on {analytics.performance.feedbackAnalytics?.totalFeedback || 0} feedback responses
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Issues</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Loading...</div>
                <p className="text-xs text-muted-foreground">Fetching data...</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Loading...</div>
                <p className="text-xs text-muted-foreground">Fetching data...</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Resolution Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Loading...</div>
                <p className="text-xs text-muted-foreground">Fetching data...</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Citizen Satisfaction</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Loading...</div>
                <p className="text-xs text-muted-foreground">Fetching data...</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <Tabs defaultValue="issues" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="issues">Issues Management</TabsTrigger>
            <TabsTrigger value="tasks">Task Management</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="communications">Communications</TabsTrigger>
          </TabsList>

          {/* Issues Management Tab */}
          <TabsContent value="issues" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Issue Management</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowFilters(!showFilters)}
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowCreateTask(true)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create Task
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search issues..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  {showFilters && (
                    <div className="flex gap-2">
                      <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                        <SelectTrigger className="w-40">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="PENDING">Pending</SelectItem>
                          <SelectItem value="ACKNOWLEDGED">Acknowledged</SelectItem>
                          <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                          <SelectItem value="RESOLVED">Resolved</SelectItem>
                          <SelectItem value="REJECTED">Rejected</SelectItem>
                        </SelectContent>
                      </Select>

                      <Select value={filters.priority} onValueChange={(value) => setFilters(prev => ({ ...prev, priority: value }))}>
                        <SelectTrigger className="w-40">
                          <SelectValue placeholder="Priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Priority</SelectItem>
                          <SelectItem value="CRITICAL">Critical</SelectItem>
                          <SelectItem value="HIGH">High</SelectItem>
                          <SelectItem value="MEDIUM">Medium</SelectItem>
                          <SelectItem value="LOW">Low</SelectItem>
                        </SelectContent>
                      </Select>

                      <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                        <SelectTrigger className="w-40">
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          <SelectItem value="potholes">Potholes</SelectItem>
                          <SelectItem value="electricity_issues">Electricity</SelectItem>
                          <SelectItem value="sewage_overflow">Sanitation</SelectItem>
                          <SelectItem value="fallen_trees">Trees</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {/* Issues Table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Issue</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Reporter</TableHead>
                        <TableHead>Assigned To</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8">
                            Loading issues...
                          </TableCell>
                        </TableRow>
                      ) : issues.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8">
                            No issues found
                          </TableCell>
                        </TableRow>
                      ) : (
                        issues.map((issue) => (
                          <TableRow key={issue.id} className="hover:bg-muted/40">
                            <TableCell>
                              <div>
                                <div className="font-medium">{issue.title}</div>
                                <div className="text-sm text-gray-500">
                                  {issue.reporter?.isAnonymous ? 'Anonymous' : issue.reporter?.name}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{issue.category.name}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={`${getStatusColor(issue.status)} text-white border-none`}
                              >
                                {issue.status.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getPriorityColor(issue.priority)}>
                                {issue.priority}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-gray-400" />
                                <span className="text-sm">
                                  {issue.location.address?.substring(0, 20)}...
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {new Date(issue.createdAt).toLocaleDateString()}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {issue.assignedTo || 'Unassigned'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSelectedIssue(issue)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Select
                                  value={issue.status}
                                  onValueChange={(value) => updateIssueStatus(issue.id, value)}
                                >
                                  <SelectTrigger className="w-32 h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="PENDING">Pending</SelectItem>
                                    <SelectItem value="ACKNOWLEDGED">Acknowledged</SelectItem>
                                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                                    <SelectItem value="REJECTED">Rejected</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <div className="text-sm text-muted-foreground">
                      Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.totalCount)} of {pagination.totalCount} issues
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page === 1}
                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pagination.page === pagination.totalPages}
                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Task Management Tab */}
          <TabsContent value="tasks" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Task Management</CardTitle>
                <CardDescription>Manage and track task assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Task</TableHead>
                        <TableHead>Issue</TableHead>
                        <TableHead>Team</TableHead>
                        <TableHead>Assignee</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tasks.map((task) => (
                        <TableRow key={task.id} className="hover:bg-muted/40">
                          <TableCell>
                            <div>
                              <div className="font-medium">{task.title}</div>
                              <div className="text-sm text-gray-500">{task.description}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">{task.issue.title}</div>
                              <div className="text-gray-500">{task.issue.category.name}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">{task.team.name}</div>
                              <div className="text-gray-500">{task.team.department.name}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {task.assignee?.name || 'Unassigned'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant="outline" 
                              className={`${getTaskStatusColor(task.status)} text-white border-none`}
                            >
                              {task.status.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getPriorityColor(task.priority)}>
                              {task.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedTask(task)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            {analytics && analytics.distribution && analytics.overview && analytics.performance ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="h-5 w-5" />
                      Issues by Category
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.distribution.byCategory?.map((item, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{item.category}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-600">{item.count}</span>
                              <Badge variant="outline">
                                Severity: {item.avgSeverity?.toFixed(1) || 0}
                              </Badge>
                            </div>
                          </div>
                          <Progress value={analytics.overview.totalIssues > 0 ? (item.count / analytics.overview.totalIssues) * 100 : 0} className="h-2" />
                        </div>
                      )) || []}
                    </div>
                  </CardContent>
                </Card>

                {/* Department Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Department Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.distribution.byDepartment?.map((item, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{item.department}</span>
                            <span className="text-sm text-gray-600">{item.count} issues</span>
                          </div>
                          <Progress value={analytics.overview.totalIssues > 0 ? (item.count / analytics.overview.totalIssues) * 100 : 0} className="h-2" />
                        </div>
                      )) || []}
                    </div>
                  </CardContent>
                </Card>

                {/* Performance Metrics */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      Performance Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {analytics.performance.efficiencyMetrics?.resolutionRate?.toFixed(1) || 0}%
                        </div>
                        <div className="text-sm text-gray-600">Resolution Rate</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {analytics.performance.efficiencyMetrics?.avgResolutionTime?.toFixed(1) || 0} days
                        </div>
                        <div className="text-sm text-gray-600">Avg Resolution Time</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">
                          {analytics.performance.efficiencyMetrics?.criticalIssueRate?.toFixed(1) || 0}%
                        </div>
                        <div className="text-sm text-gray-600">Critical Issue Rate</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {analytics.performance.efficiencyMetrics?.citizenSatisfaction?.toFixed(1) || 0}/5
                        </div>
                        <div className="text-sm text-gray-600">Citizen Satisfaction</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-lg font-semibold mb-2">Loading Analytics...</div>
                <div className="text-gray-600">Please wait while we fetch the latest data</div>
              </div>
            )}
          </TabsContent>

          {/* Communications Tab */}
          <TabsContent value="communications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Communications
                </CardTitle>
                <CardDescription>Manage citizen communications and notifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Communications Center</h3>
                  <p className="text-gray-600 mb-4">
                    Send notifications, updates, and communicate with citizens about issue progress.
                  </p>
                  <Button>
                    <Bell className="h-4 w-4 mr-2" />
                    Send Notification
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Issue Detail Modal */}
        {selectedIssue && (
          <Dialog open={!!selectedIssue} onOpenChange={() => setSelectedIssue(null)}>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Issue Details</DialogTitle>
                <DialogDescription>
                  Comprehensive view of issue information and progress
                </DialogDescription>
              </DialogHeader>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">{selectedIssue.title}</h4>
                  <p className="text-gray-600 mb-4">{selectedIssue.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Category:</span>
                      <Badge variant="outline">{selectedIssue.category.name}</Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Status:</span>
                      <Badge 
                        variant="outline" 
                        className={`${getStatusColor(selectedIssue.status)} text-white border-none`}
                      >
                        {selectedIssue.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Priority:</span>
                      <Badge variant={getPriorityColor(selectedIssue.priority)}>
                        {selectedIssue.priority}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Reporter:</span>
                      <span>
                        {selectedIssue.reporter?.isAnonymous ? 'Anonymous' : selectedIssue.reporter?.name}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-medium mb-2">Location</h5>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>{selectedIssue.location.address}</span>
                      </div>
                    </div>
                    
                    <div>
                      <h5 className="font-medium mb-2">Timeline</h5>
                      <div className="space-y-1 text-sm">
                        <div>Reported: {new Date(selectedIssue.createdAt).toLocaleString()}</div>
                        <div>Updated: {new Date(selectedIssue.updatedAt).toLocaleString()}</div>
                      </div>
                    </div>
                    
                    {selectedIssue.assignedTo && (
                      <div>
                        <h5 className="font-medium mb-2">Assigned To</h5>
                        <div className="text-sm">{selectedIssue.assignedTo}</div>
                      </div>
                    )}
                    
                    {selectedIssue.severity && (
                      <div>
                        <h5 className="font-medium mb-2">Severity Score</h5>
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-red-500 h-2 rounded-full" 
                              style={{ width: `${selectedIssue.severity * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium">
                            {(selectedIssue.severity * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    )}

                    {selectedIssue.analytics && (
                      <div>
                        <h5 className="font-medium mb-2">Analytics</h5>
                        <div className="space-y-2 text-sm">
                          <div>Tasks: {selectedIssue.analytics.taskCount}</div>
                          <div>Comments: {selectedIssue.analytics.commentCount}</div>
                          {selectedIssue.analytics.resolutionTime && (
                            <div>Resolution Time: {selectedIssue.analytics.resolutionTime.toFixed(1)} days</div>
                          )}
                          {selectedIssue.analytics.feedbackStats && (
                            <div>
                              <div>Rating: {selectedIssue.analytics.feedbackStats.averageRating.toFixed(1)}/5</div>
                              <div>Feedback: {selectedIssue.analytics.feedbackStats.totalFeedback} responses</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Create Task Modal */}
        {showCreateTask && (
          <Dialog open={showCreateTask} onOpenChange={setShowCreateTask}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Task</DialogTitle>
                <DialogDescription>
                  Assign a task to a team for issue resolution
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Task Title</Label>
                  <Input id="title" placeholder="Enter task title" />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Enter task description" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="CRITICAL">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input id="dueDate" type="date" />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowCreateTask(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => createTask({})}>
                    Create Task
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

