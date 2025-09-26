"use client";

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { LanguageSelector } from "@/components/language-selector";
import { useLanguage } from "@/hooks/use-language";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart3, 
  Bell, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Search, 
  Filter,
  AlertTriangle,
  Users,
  TrendingUp,
  Calendar,
  Camera,
  MessageSquare,
  Eye,
  Edit,
  Trash2,
  Home,
  Star,
  Award,
  Map,
  Brain,
  Target,
  ThumbsUp,
  ThumbsDown,
  Activity,
  Zap,
  Shield,
  Lightbulb,
  TrendingDown,
  Globe,
  Building,
  Navigation,
  PieChart,
  LineChart,
  ScatterChart,
  BarChart,
  AreaChart
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { AdminAnalytics } from "@/components/admin-analytics";

interface CivicIssue {
  id: string;
  title: string;
  description?: string;
  category: string;
  status: "pending" | "acknowledged" | "in_progress" | "resolved" | "rejected";
  priority: "low" | "medium" | "high" | "critical";
  location: { lat: number; lng: number; address?: string };
  reporter?: { name: string; isAnonymous: boolean };
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  imageUrl?: string;
  severity?: number;
}

interface TopReporter {
  id: string;
  name: string;
  reportsCount: number;
  resolvedIssues: number;
  avgResolutionTime: number;
  accuracy: number;
  rank: number;
  isAnonymous: boolean;
}

interface IssueAnalytics {
  category: string;
  count: number;
  trend: "increasing" | "decreasing" | "stable";
  prediction: number;
  severity: number;
  avgResolutionTime: number;
}

interface ZoneHotspot {
  id: string;
  name: string;
  coordinates: { lat: number; lng: number };
  issueCount: number;
  severity: number;
  categories: string[];
  trend: "increasing" | "decreasing" | "stable";
  riskLevel: "low" | "medium" | "high" | "critical";
}

interface Feedback {
  id: string;
  issueId: string;
  rating: number;
  sentiment: "positive" | "neutral" | "negative";
  comment: string;
  createdAt: string;
  citizenName?: string;
  isAnonymous: boolean;
}

interface AIInsight {
  id: string;
  type: "prediction" | "recommendation" | "anomaly" | "optimization";
  title: string;
  description: string;
  confidence: number;
  impact: "low" | "medium" | "high";
  actionable: boolean;
  category: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [filteredIssues, setFilteredIssues] = useState<CivicIssue[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { t, availableLanguages, language, setLanguage } = useLanguage();

  // Analytics state
  const [topReporters, setTopReporters] = useState<TopReporter[]>([]);
  const [issueAnalytics, setIssueAnalytics] = useState<IssueAnalytics[]>([]);
  const [zoneHotspots, setZoneHotspots] = useState<ZoneHotspot[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  // Mock data - in real app, this would come from API
  const mockIssues: CivicIssue[] = [
    {
      id: "1",
      title: "Large pothole on Highway 101",
      description: "Dangerous pothole causing traffic congestion and potential accidents",
      category: "potholes",
      status: "pending",
      priority: "high",
      location: { lat: 19.0760, lng: 72.8777, address: "Highway 101, Mumbai" },
      reporter: { name: "Rajesh Kumar", isAnonymous: false },
      createdAt: "2024-01-22T10:30:00Z",
      updatedAt: "2024-01-22T10:30:00Z",
      severity: 0.8
    },
    {
      id: "2",
      title: "Open manhole near City Center",
      description: "Uncovered manhole posing serious risk to pedestrians",
      category: "open_manholes",
      status: "in_progress",
      priority: "critical",
      location: { lat: 19.0176, lng: 72.8562, address: "City Center, Mumbai" },
      reporter: { name: "Anonymous", isAnonymous: true },
      createdAt: "2024-01-21T14:15:00Z",
      updatedAt: "2024-01-22T09:00:00Z",
      assignedTo: "Public Works Team A",
      severity: 0.95
    },
    {
      id: "3",
      title: "Broken streetlight on Park Avenue",
      description: "Streetlight not working for past 3 days",
      category: "electricity_issues",
      status: "acknowledged",
      priority: "medium",
      location: { lat: 19.0823, lng: 72.8816, address: "Park Avenue, Mumbai" },
      reporter: { name: "Priya Sharma", isAnonymous: false },
      createdAt: "2024-01-20T18:45:00Z",
      updatedAt: "2024-01-21T11:20:00Z",
      severity: 0.6
    },
    {
      id: "4",
      title: "Overflowing garbage bin",
      description: "Public garbage bin overflowing, spreading bad odor",
      category: "sewage_overflow",
      status: "resolved",
      priority: "medium",
      location: { lat: 19.0634, lng: 72.8697, address: "Market Street, Mumbai" },
      reporter: { name: "Amit Patel", isAnonymous: false },
      createdAt: "2024-01-19T08:30:00Z",
      updatedAt: "2024-01-20T16:00:00Z",
      assignedTo: "Sanitation Team B",
      severity: 0.5
    },
    {
      id: "5",
      title: "Fallen tree blocking road",
      description: "Large tree fell during storm, blocking main road",
      category: "fallen_trees",
      status: "in_progress",
      priority: "high",
      location: { lat: 19.0948, lng: 72.8654, address: "Main Road, Mumbai" },
      reporter: { name: "Anonymous", isAnonymous: true },
      createdAt: "2024-01-22T06:00:00Z",
      updatedAt: "2024-01-22T12:30:00Z",
      assignedTo: "Emergency Response Team",
      severity: 0.85
    }
  ];

  const categories = [
    { id: "potholes", name: "Potholes", department: "Public Works" },
    { id: "open_manholes", name: "Open Manholes", department: "Public Works" },
    { id: "electricity_issues", name: "Electricity Issues", department: "Electricity" },
    { id: "sewage_overflow", name: "Sewage/Trash Overflow", department: "Sanitation" },
    { id: "fallen_trees", name: "Fallen Trees", department: "Public Works" },
    { id: "stray_animals", name: "Stray Animals", department: "Health" },
    { id: "other", name: "Other Issues", department: "General" }
  ];

  // Mock analytics data
  const mockTopReporters: TopReporter[] = [
    {
      id: "1",
      name: "Rajesh Kumar",
      reportsCount: 45,
      resolvedIssues: 42,
      avgResolutionTime: 2.1,
      accuracy: 0.93,
      rank: 1,
      isAnonymous: false
    },
    {
      id: "2",
      name: "Priya Sharma",
      reportsCount: 38,
      resolvedIssues: 35,
      avgResolutionTime: 1.8,
      accuracy: 0.89,
      rank: 2,
      isAnonymous: false
    },
    {
      id: "3",
      name: "Anonymous",
      reportsCount: 32,
      resolvedIssues: 28,
      avgResolutionTime: 2.5,
      accuracy: 0.85,
      rank: 3,
      isAnonymous: true
    },
    {
      id: "4",
      name: "Amit Patel",
      reportsCount: 28,
      resolvedIssues: 26,
      avgResolutionTime: 1.9,
      accuracy: 0.91,
      rank: 4,
      isAnonymous: false
    },
    {
      id: "5",
      name: "Sunita Reddy",
      reportsCount: 25,
      resolvedIssues: 23,
      avgResolutionTime: 2.2,
      accuracy: 0.88,
      rank: 5,
      isAnonymous: false
    }
  ];

  const mockIssueAnalytics: IssueAnalytics[] = [
    {
      category: "potholes",
      count: 156,
      trend: "increasing",
      prediction: 178,
      severity: 0.7,
      avgResolutionTime: 3.2
    },
    {
      category: "open_manholes",
      count: 89,
      trend: "stable",
      prediction: 92,
      severity: 0.9,
      avgResolutionTime: 1.5
    },
    {
      category: "electricity_issues",
      count: 124,
      trend: "decreasing",
      prediction: 110,
      severity: 0.6,
      avgResolutionTime: 2.8
    },
    {
      category: "sewage_overflow",
      count: 67,
      trend: "increasing",
      prediction: 75,
      severity: 0.5,
      avgResolutionTime: 4.1
    },
    {
      category: "fallen_trees",
      count: 45,
      trend: "stable",
      prediction: 47,
      severity: 0.8,
      avgResolutionTime: 1.2
    }
  ];

  const mockZoneHotspots: ZoneHotspot[] = [
    {
      id: "1",
      name: "Downtown Area",
      coordinates: { lat: 19.0760, lng: 72.8777 },
      issueCount: 89,
      severity: 0.75,
      categories: ["potholes", "electricity_issues"],
      trend: "increasing",
      riskLevel: "high"
    },
    {
      id: "2",
      name: "City Center",
      coordinates: { lat: 19.0176, lng: 72.8562 },
      issueCount: 76,
      severity: 0.85,
      categories: ["open_manholes", "sewage_overflow"],
      trend: "stable",
      riskLevel: "critical"
    },
    {
      id: "3",
      name: "Park Avenue",
      coordinates: { lat: 19.0823, lng: 72.8816 },
      issueCount: 54,
      severity: 0.6,
      categories: ["electricity_issues", "fallen_trees"],
      trend: "decreasing",
      riskLevel: "medium"
    },
    {
      id: "4",
      name: "Market Street",
      coordinates: { lat: 19.0634, lng: 72.8697 },
      issueCount: 67,
      severity: 0.5,
      categories: ["sewage_overflow", "stray_animals"],
      trend: "increasing",
      riskLevel: "medium"
    },
    {
      id: "5",
      name: "Main Road",
      coordinates: { lat: 19.0948, lng: 72.8654 },
      issueCount: 43,
      severity: 0.8,
      categories: ["fallen_trees", "potholes"],
      trend: "stable",
      riskLevel: "high"
    }
  ];

  const mockFeedback: Feedback[] = [
    {
      id: "1",
      issueId: "1",
      rating: 5,
      sentiment: "positive",
      comment: "Excellent service! The pothole was fixed within 24 hours.",
      createdAt: "2024-01-22T14:30:00Z",
      citizenName: "Rajesh Kumar",
      isAnonymous: false
    },
    {
      id: "2",
      issueId: "2",
      rating: 4,
      sentiment: "positive",
      comment: "Good response time, but could be faster for critical issues.",
      createdAt: "2024-01-21T16:45:00Z",
      citizenName: "Priya Sharma",
      isAnonymous: false
    },
    {
      id: "3",
      issueId: "3",
      rating: 2,
      sentiment: "negative",
      comment: "Took too long to resolve the streetlight issue.",
      createdAt: "2024-01-20T11:20:00Z",
      citizenName: "Anonymous",
      isAnonymous: true
    },
    {
      id: "4",
      issueId: "4",
      rating: 5,
      sentiment: "positive",
      comment: "Very satisfied with the quick resolution.",
      createdAt: "2024-01-19T09:15:00Z",
      citizenName: "Amit Patel",
      isAnonymous: false
    },
    {
      id: "5",
      issueId: "5",
      rating: 3,
      sentiment: "neutral",
      comment: "Issue was resolved but communication could be better.",
      createdAt: "2024-01-18T13:00:00Z",
      citizenName: "Sunita Reddy",
      isAnonymous: false
    }
  ];

  const mockAIInsights: AIInsight[] = [
    {
      id: "1",
      type: "prediction",
      title: "Pothole Increase Predicted",
      description: "AI predicts 15% increase in pothole reports in Downtown Area due to upcoming monsoon season.",
      confidence: 0.87,
      impact: "high",
      actionable: true,
      category: "preventive_maintenance",
      createdAt: "2024-01-22T10:00:00Z"
    },
    {
      id: "2",
      type: "recommendation",
      title: "Optimize Resource Allocation",
      description: "Recommend reallocating 30% of resources from electricity issues to sewage management in City Center.",
      confidence: 0.92,
      impact: "medium",
      actionable: true,
      category: "resource_optimization",
      createdAt: "2024-01-22T09:30:00Z"
    },
    {
      id: "3",
      type: "anomaly",
      title: "Unusual Issue Pattern Detected",
      description: "Anomaly detected: 40% increase in stray animal reports in Market Street area.",
      confidence: 0.78,
      impact: "medium",
      actionable: true,
      category: "pattern_recognition",
      createdAt: "2024-01-22T08:45:00Z"
    },
    {
      id: "4",
      type: "optimization",
      title: "Resolution Time Optimization",
      description: "AI suggests implementing predictive maintenance to reduce resolution time by 25%.",
      confidence: 0.85,
      impact: "high",
      actionable: true,
      category: "process_improvement",
      createdAt: "2024-01-22T07:15:00Z"
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setIssues(mockIssues);
      setFilteredIssues(mockIssues);
      setLoading(false);
    }, 1000);

    // Simulate analytics data loading
    setTimeout(() => {
      setTopReporters(mockTopReporters);
      setIssueAnalytics(mockIssueAnalytics);
      setZoneHotspots(mockZoneHotspots);
      setFeedback(mockFeedback);
      setAiInsights(mockAIInsights);
      setAnalyticsLoading(false);
    }, 1500);
  }, []);

  useEffect(() => {
    let filtered = issues;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(issue => 
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.location.address?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(issue => issue.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== "all") {
      filtered = filtered.filter(issue => issue.priority === priorityFilter);
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter(issue => issue.category === categoryFilter);
    }

    setFilteredIssues(filtered);
  }, [issues, searchTerm, statusFilter, priorityFilter, categoryFilter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "resolved": return "bg-green-500";
      case "in_progress": return "bg-blue-500";
      case "acknowledged": return "bg-purple-500";
      case "pending": return "bg-yellow-500";
      case "rejected": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "destructive";
      case "high": return "default";
      case "medium": return "secondary";
      case "low": return "outline";
      default: return "outline";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "resolved": return t("resolved");
      case "in_progress": return t("inProgress");
      case "acknowledged": return t("acknowledged");
      case "pending": return t("pending");
      case "rejected": return t("rejected");
      default: return "Unknown";
    }
  };

  const updateIssueStatus = (issueId: string, newStatus: string) => {
    setIssues(prev => prev.map(issue => 
      issue.id === issueId 
        ? { ...issue, status: newStatus as any, updatedAt: new Date().toISOString() }
        : issue
    ));
    
    toast({
      title: t("statusUpdatedMsg"),
      description: `${t("issueStatusUpdated")} ${newStatus.replace('_', ' ')}`,
    });
  };

  const assignIssue = (issueId: string, assignee: string) => {
    setIssues(prev => prev.map(issue => 
      issue.id === issueId 
        ? { ...issue, assignedTo: assignee, updatedAt: new Date().toISOString() }
        : issue
    ));
    
    toast({
      title: t("issueAssignedMsg"),
      description: `${t("issueAssignedTo")} ${assignee}`,
    });
  };

  const stats = {
    total: issues.length,
    pending: issues.filter(i => i.status === "pending").length,
    inProgress: issues.filter(i => i.status === "in_progress").length,
    resolved: issues.filter(i => i.status === "resolved").length,
    critical: issues.filter(i => i.priority === "critical").length,
    high: issues.filter(i => i.priority === "high").length,
    avgResolutionTime: "2.3 days" // Mock data
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="border-b bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{t("adminDashboardHeader")}</h1>
                <p className="text-sm text-gray-600">{t("civicIssueManagement")}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Language Selector */}
              <LanguageSelector 
                currentLanguage={language} 
                onLanguageChange={setLanguage}
              />
              
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                {t("notifications")}
              </Button>
              
              <Avatar>
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              
              {/* Citizen app removed */}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-6 p-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">{t("adminDashboardHeader")}</h1>
            <p className="text-gray-600">{t("viewFilterManage")}</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("totalIssuesStats")}</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">
                +12% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("pendingIssuesStats")}</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">
                {t("requireAttention")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("inProgress")}</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
              <p className="text-xs text-muted-foreground">
                {t("beingWorkedOn")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("criticalIssuesStats")}</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.critical}</div>
              <p className="text-xs text-muted-foreground">
                {t("immediateActionRequired")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>{t("issueManagementSection")}</CardTitle>
            <CardDescription>{t("viewFilterManage")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder={t("searchIssues")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder={t("statusTable")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("allStatus")}</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="acknowledged">Acknowledged</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder={t("priorityTable")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("allPriority")}</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder={t("categoryTable")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("allCategories")}</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Issues Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("issueTable")}</TableHead>
                    <TableHead>{t("categoryTable")}</TableHead>
                    <TableHead>{t("statusTable")}</TableHead>
                    <TableHead>{t("priorityTable")}</TableHead>
                    <TableHead>{t("locationTable")}</TableHead>
                    <TableHead>{t("reportedTable")}</TableHead>
                    <TableHead>{t("assignedTable")}</TableHead>
                    <TableHead>{t("actionsTable")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        {t("loadingIssues")}
                      </TableCell>
                    </TableRow>
                  ) : filteredIssues.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        {t("noIssuesFound")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredIssues.map((issue) => (
                      <TableRow key={issue.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{issue.title}</div>
                            <div className="text-sm text-gray-500">
                              {issue.reporter?.isAnonymous ? t("anonymousLabel") : issue.reporter?.name}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {categories.find(c => c.id === issue.category)?.name}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={`${getStatusColor(issue.status)} text-white border-none`}
                          >
                            {getStatusText(issue.status)}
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
                            {issue.assignedTo || t("unassignedLabel")}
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
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="acknowledged">Acknowledged</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                                <SelectItem value="rejected">Rejected</SelectItem>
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
          </CardContent>
        </Card>

        {/* Issue Detail Modal */}
        {selectedIssue && (
          <Card className="border-2 border-blue-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{t("issueDetails")}</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedIssue(null)}
                >
                  {t("closeAction")}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">{selectedIssue.title}</h4>
                  <p className="text-gray-600 mb-4">{selectedIssue.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{t("categoryLabel")}:</span>
                      <Badge variant="outline">
                        {categories.find(c => c.id === selectedIssue.category)?.name}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{t("statusLabel")}:</span>
                      <Badge 
                        variant="outline" 
                        className={`${getStatusColor(selectedIssue.status)} text-white border-none`}
                      >
                        {getStatusText(selectedIssue.status)}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{t("priorityLabel")}:</span>
                      <Badge variant={getPriorityColor(selectedIssue.priority)}>
                        {selectedIssue.priority}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{t("reporterLabel")}:</span>
                      <span>
                        {selectedIssue.reporter?.isAnonymous ? t("anonymousLabel") : selectedIssue.reporter?.name}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-medium mb-2">{t("locationLabel")}</h5>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>{selectedIssue.location.address}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {selectedIssue.location.lat.toFixed(4)}, {selectedIssue.location.lng.toFixed(4)}
                      </div>
                    </div>
                    
                    <div>
                      <h5 className="font-medium mb-2">{t("timelineLabel")}</h5>
                      <div className="space-y-1 text-sm">
                        <div>Reported: {new Date(selectedIssue.createdAt).toLocaleString()}</div>
                        <div>Updated: {new Date(selectedIssue.updatedAt).toLocaleString()}</div>
                      </div>
                    </div>
                    
                    {selectedIssue.assignedTo && (
                      <div>
                        <h5 className="font-medium mb-2">{t("assignedToLabel")}</h5>
                        <div className="text-sm">{selectedIssue.assignedTo}</div>
                      </div>
                    )}
                    
                    {selectedIssue.severity && (
                      <div>
                        <h5 className="font-medium mb-2">{t("severityScoreLabel")}</h5>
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
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Analytics Section */}
        <AdminAnalytics issues={issues} language={language} />
      </div>
    </div>
  );
}