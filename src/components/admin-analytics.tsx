"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  MapPin, 
  Brain, 
  AlertTriangle,
  Target,
  Clock,
  Star,
  Award,
  Zap,
  Eye,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Activity,
  PieChart,
  LineChart,
  Map
} from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface AnalyticsProps {
  issues: any[];
  language: string;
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

interface IssueFrequency {
  category: string;
  count: number;
  trend: "up" | "down" | "stable";
  percentage: number;
}

interface HotspotZone {
  zone: string;
  issueCount: number;
  severity: number;
  topIssue: string;
  coordinates: { lat: number; lng: number };
}

interface AIInsight {
  id: string;
  type: "prediction" | "recommendation" | "anomaly" | "optimization";
  title: string;
  description: string;
  confidence: number;
  priority: "low" | "medium" | "high" | "critical";
  actionItems: string[];
}

interface Feedback {
  id: string;
  issueId: string;
  citizenName: string;
  rating: number;
  sentiment: "positive" | "neutral" | "negative";
  comment: string;
  timestamp: string;
}

export function AdminAnalytics({ issues, language }: AnalyticsProps) {
  const { t } = useLanguage();

  // Mock data for analytics
  const topReporters: TopReporter[] = [
    {
      id: "1",
      name: "Rajesh Kumar",
      reportsCount: 45,
      resolvedIssues: 42,
      avgResolutionTime: 1.8,
      accuracy: 0.95,
      rank: 1,
      isAnonymous: false
    },
    {
      id: "2",
      name: "Priya Sharma",
      reportsCount: 38,
      resolvedIssues: 35,
      avgResolutionTime: 2.1,
      accuracy: 0.92,
      rank: 2,
      isAnonymous: false
    },
    {
      id: "3",
      name: "Anonymous User",
      reportsCount: 32,
      resolvedIssues: 28,
      avgResolutionTime: 2.5,
      accuracy: 0.87,
      rank: 3,
      isAnonymous: true
    }
  ];

  const issueFrequency: IssueFrequency[] = [
    { category: "potholes", count: 156, trend: "up", percentage: 23 },
    { category: "open_manholes", count: 89, trend: "down", percentage: -12 },
    { category: "electricity_issues", count: 67, trend: "stable", percentage: 5 },
    { category: "sewage_overflow", count: 134, trend: "up", percentage: 18 },
    { category: "fallen_trees", count: 45, trend: "down", percentage: -8 }
  ];

  const hotspotZones: HotspotZone[] = [
    { zone: "Downtown Area", issueCount: 78, severity: 0.85, topIssue: "potholes", coordinates: { lat: 19.0760, lng: 72.8777 } },
    { zone: "Industrial Zone", issueCount: 56, severity: 0.72, topIssue: "electricity_issues", coordinates: { lat: 19.0176, lng: 72.8562 } },
    { zone: "Residential Area", issueCount: 92, severity: 0.68, topIssue: "sewage_overflow", coordinates: { lat: 19.0823, lng: 72.8816 } },
    { zone: "Commercial District", issueCount: 43, severity: 0.59, topIssue: "streetlight", coordinates: { lat: 19.0634, lng: 72.8697 } }
  ];

  const aiInsights: AIInsight[] = [
    {
      id: "1",
      type: "prediction",
      title: "Pothole Increase Predicted",
      description: "AI models predict 35% increase in pothole reports in Downtown Area due to upcoming monsoon season",
      confidence: 0.89,
      priority: "high",
      actionItems: ["Pre-allocate resources", "Schedule preventive maintenance", "Monitor high-risk zones"]
    },
    {
      id: "2",
      type: "recommendation",
      title: "Optimize Resource Allocation",
      description: "Based on historical data, reallocating 20% of resources to sewage issues could reduce resolution time by 40%",
      confidence: 0.92,
      priority: "medium",
      actionItems: ["Adjust team assignments", "Update priority matrix", "Monitor performance metrics"]
    },
    {
      id: "3",
      type: "anomaly",
      title: "Unusual Issue Pattern Detected",
      description: "Anomaly detected in Industrial Zone - unusual spike in electricity issues requires investigation",
      confidence: 0.76,
      priority: "critical",
      actionItems: ["Immediate investigation", "Infrastructure audit", "Preventive measures"]
    },
    {
      id: "4",
      type: "optimization",
      title: "Resolution Time Optimization",
      description: "AI analysis shows potential for 25% reduction in average resolution time through process optimization",
      confidence: 0.84,
      priority: "medium",
      actionItems: ["Implement workflow changes", "Train field teams", "Update protocols"]
    }
  ];

  const feedback: Feedback[] = [
    {
      id: "1",
      issueId: "1",
      citizenName: "Rajesh Kumar",
      rating: 5,
      sentiment: "positive",
      comment: "Excellent service! Issue was resolved within 24 hours.",
      timestamp: "2024-01-22T14:30:00Z"
    },
    {
      id: "2",
      issueId: "2",
      citizenName: "Priya Sharma",
      rating: 4,
      sentiment: "positive",
      comment: "Good response time, but communication could be better.",
      timestamp: "2024-01-21T16:45:00Z"
    },
    {
      id: "3",
      issueId: "3",
      citizenName: "Anonymous",
      rating: 2,
      sentiment: "negative",
      comment: "Took too long to resolve the issue. Needs improvement.",
      timestamp: "2024-01-20T11:20:00Z"
    }
  ];

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "prediction": return <Brain className="h-5 w-5" />;
      case "recommendation": return <Target className="h-5 w-5" />;
      case "anomaly": return <AlertTriangle className="h-5 w-5" />;
      case "optimization": return <Zap className="h-5 w-5" />;
      default: return <Activity className="h-5 w-5" />;
    }
  };

  const getInsightColor = (priority: string) => {
    switch (priority) {
      case "critical": return "destructive";
      case "high": return "default";
      case "medium": return "secondary";
      case "low": return "outline";
      default: return "outline";
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return <ThumbsUp className="h-4 w-4 text-green-600" />;
      case "negative": return <ThumbsDown className="h-4 w-4 text-red-600" />;
      default: return <MessageSquare className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{t("analytics")}</h2>
          <p className="text-muted-foreground">{t("comprehensiveAnalytics")}</p>
        </div>
        <Badge variant="outline" className="px-3 py-1">
          <Brain className="h-4 w-4 mr-2" />
          {t("aiPowered" as any)}
        </Badge>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">{t("dashboardOverview")}</TabsTrigger>
          <TabsTrigger value="reporters">{t("topReporters")}</TabsTrigger>
          <TabsTrigger value="issues">{t("mostReportedIssues")}</TabsTrigger>
          <TabsTrigger value="hotspots">{t("issueHotspots")}</TabsTrigger>
          <TabsTrigger value="insights">{t("aiInsights")}</TabsTrigger>
          <TabsTrigger value="feedback">{t("feedbackPortal")}</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("totalIssuesStats")}</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">489</div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  +12% from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("resolutionTime")}</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2.3 days</div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  -15% {t("improvement" as any)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("citizenEngagement")}</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">94%</div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  {t("satisfactionScore" as any)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("aiPredictions")}</CardTitle>
                <Brain className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">89%</div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  {t("predictionAccuracy" as any)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* AI Insights Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                {t("aiInsights")} & {t("predictions")}
              </CardTitle>
              <CardDescription>{t("automatedInsights")}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiInsights.slice(0, 2).map((insight) => (
                  <div key={insight.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getInsightIcon(insight.type)}
                        <h4 className="font-semibold">{insight.title}</h4>
                      </div>
                      <Badge variant={getInsightColor(insight.priority)}>
                        {t(insight.priority as any)}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span>{t("confidence" as any)}: {(insight.confidence * 100).toFixed(0)}%</span>
                      <Button variant="outline" size="sm">{t("viewDetails" as any)}</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Top Reporters Tab */}
        <TabsContent value="reporters" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                {t("topReporters")}
              </CardTitle>
              <CardDescription>{t("reporterRanking")} based on contribution and accuracy</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topReporters.map((reporter, index) => (
                  <div key={reporter.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full text-white font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold">{reporter.name}</h4>
                        <p className="text-sm text-gray-600">
                          {reporter.reportsCount} reports • {reporter.resolvedIssues} resolved
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-semibold">{(reporter.accuracy * 100).toFixed(0)}%</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Avg: {reporter.avgResolutionTime} days
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Most Reported Issues Tab */}
        <TabsContent value="issues" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  {t("issueFrequency")}
                </CardTitle>
              <CardDescription>{t("trendAnalysis")} of reported issues</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {issueFrequency.map((issue) => (
                    <div key={issue.category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium capitalize">{issue.category.replace('_', ' ')}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">{issue.count}</span>
                          <Badge variant={issue.trend === 'up' ? 'destructive' : issue.trend === 'down' ? 'default' : 'secondary'}>
                            {issue.trend === 'up' ? '↑' : issue.trend === 'down' ? '↓' : '→'} {Math.abs(issue.percentage)}%
                          </Badge>
                        </div>
                      </div>
                      <Progress value={Math.min(Math.abs(issue.percentage), 100)} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  {t("priorityDistribution")}
                </CardTitle>
              <CardDescription>Current priority distribution of active issues</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>{t("critical" as any)}</span>
                    <div className="flex items-center gap-2">
                      <Progress value={25} className="w-20" />
                      <span className="text-sm">25%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{t("high" as any)}</span>
                    <div className="flex items-center gap-2">
                      <Progress value={35} className="w-20" />
                      <span className="text-sm">35%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{t("medium" as any)}</span>
                    <div className="flex items-center gap-2">
                      <Progress value={30} className="w-20" />
                      <span className="text-sm">30%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{t("low" as any)}</span>
                    <div className="flex items-center gap-2">
                      <Progress value={10} className="w-20" />
                      <span className="text-sm">10%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Issue Hotspots Tab */}
        <TabsContent value="hotspots" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {t("issueHotspots")}
              </CardTitle>
              <CardDescription>{t("geographicalDistribution")} of reported issues</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hotspotZones.map((zone, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">{zone.zone}</h4>
                      <Badge variant={zone.severity > 0.7 ? 'destructive' : zone.severity > 0.5 ? 'default' : 'secondary'}>
                        {(zone.severity * 100).toFixed(0)}% {t("severityScore" as any)}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{t("totalIssuesLabel" as any)}</span>
                        <span className="font-medium">{zone.issueCount}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>{t("topIssueLabel" as any)}</span>
                        <span className="font-medium capitalize">{zone.topIssue.replace('_', ' ')}</span>
                      </div>
                      <Progress value={zone.severity * 100} className="h-2 mt-2" />
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      <Map className="h-4 w-4 mr-2" />
                      {t("viewOnMap" as any)}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {aiInsights.map((insight) => (
              <Card key={insight.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getInsightIcon(insight.type)}
                      <CardTitle className="text-lg">{insight.title}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getInsightColor(insight.priority)}>
                        {insight.priority}
                      </Badge>
                      <span className="text-sm text-gray-600">
                        {(insight.confidence * 100).toFixed(0)}% confidence
                      </span>
                    </div>
                  </div>
                  <CardDescription>{insight.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h5 className="font-medium mb-2">{t("recommendedActions" as any)}:</h5>
                      <ul className="space-y-1">
                        {insight.actionItems.map((action, index) => (
                          <li key={index} className="text-sm flex items-center gap-2">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm">{t("implement" as any)}</Button>
                      <Button variant="outline" size="sm">{t("schedule" as any)}</Button>
                      <Button variant="outline" size="sm">{t("dismiss" as any)}</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Feedback Portal Tab */}
        <TabsContent value="feedback" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sentiment Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  {t("sentimentAnalysis")}
                </CardTitle>
                <CardDescription>{t("citizenFeedback")} sentiment breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ThumbsUp className="h-4 w-4 text-green-600" />
                      <span>{t("positive" as any)}</span>
                    </div>
                    <span className="font-semibold">78%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-gray-600" />
                      <span>{t("neutral" as any)}</span>
                    </div>
                    <span className="font-semibold">15%</span>
                  </div>
                  <Progress value={15} className="h-2" />
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ThumbsDown className="h-4 w-4 text-red-600" />
                      <span>{t("negative" as any)}</span>
                    </div>
                    <span className="font-semibold">7%</span>
                  </div>
                  <Progress value={7} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Recent Feedback */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  {t("recentFeedback" as any)}
                </CardTitle>
                <CardDescription>{t("latestFeedback" as any)}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {feedback.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          {getSentimentIcon(item.sentiment)}
                          <div>
                            <h4 className="font-semibold">{item.citizenName}</h4>
                            <p className="text-sm text-gray-600">
                              {new Date(item.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < item.rating
                                  ? 'text-yellow-500 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-700">{item.comment}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}