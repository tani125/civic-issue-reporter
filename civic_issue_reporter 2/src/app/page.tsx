"use client";

import { useState, useRef } from "react";
import { Camera, MapPin, Mic, Send, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { LanguageSelector } from "@/components/language-selector";

export default function Home() {
  const { t, language, setLanguage, availableLanguages } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [description, setDescription] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPastReports, setShowPastReports] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  // Mock issue categories - in real app, these would come from API
  const issueCategories = [
    { id: "potholes", name: t("potholes"), nameHi: "गड्ढे", priority: "medium" },
    { id: "open_manholes", name: t("openManholes"), nameHi: "खुले मैनहोल", priority: "critical" },
    { id: "broken_infrastructure", name: t("brokenInfrastructure"), nameHi: "टूटी बुनियादी ढांचा", priority: "high" },
    { id: "electricity_issues", name: t("electricityIssues"), nameHi: "बिजली समस्याएं", priority: "high" },
    { id: "sewage_overflow", name: t("sewageOverflow"), nameHi: "सीवरेज/कचरा ओवरफ्लो", priority: "medium" },
    { id: "stray_animals", name: t("strayAnimals"), nameHi: "आवारा जानवर", priority: "low" },
    { id: "fallen_trees", name: t("fallenTrees"), nameHi: "गिरे हुए पेड़", priority: "medium" },
    { id: "other", name: t("other"), nameHi: "अन्य समस्याएं", priority: "medium" },
  ];

  // Mock past reports
  const pastReports = [
    { id: "1", title: "Pothole on Main Street", status: "resolved", date: "2024-01-15", category: "potholes" },
    { id: "2", title: "Broken Streetlight", status: "in_progress", date: "2024-01-20", category: "electricity_issues" },
    { id: "3", title: "Overflowing Garbage Bin", status: "pending", date: "2024-01-22", category: "sewage_overflow" },
  ];

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast({
        title: t("cameraError"),
        description: t("cameraPermission"),
        variant: "destructive",
      });
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const imageDataUrl = canvas.toDataURL("image/jpeg");
        setCapturedImage(imageDataUrl);
        
        // Stop camera after capture
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
      }
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            address: t("currentLocation") // In real app, reverse geocoding would be used
          });
          toast({
            title: t("locationCapturedMsg"),
            description: t("locationCapturedMsg"),
          });
        },
        (error) => {
          toast({
            title: t("locationError"),
            description: t("locationPermission"),
            variant: "destructive",
          });
        }
      );
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // In real app, this would start/stop voice recording
    if (!isRecording) {
      toast({
        title: t("recordingStarted"),
        description: t("speakNow"),
      });
    } else {
      toast({
        title: t("recordingStopped"),
        description: t("voiceNoteRecorded"),
      });
    }
  };

  const handleSubmitReport = async () => {
    if (!capturedImage) {
      toast({
        title: t("imageRequired"),
        description: t("pleaseCapturePhoto"),
        variant: "destructive",
      });
      return;
    }

    if (!selectedCategory) {
      toast({
        title: t("categoryRequired"),
        description: t("pleaseSelectCategory"),
        variant: "destructive",
      });
      return;
    }

    if (!location) {
      toast({
        title: t("locationRequired"),
        description: t("pleaseCaptureLocation"),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: t("reportSubmitted"),
        description: t("reportSuccess"),
      });
      
      // Reset form
      setCapturedImage(null);
      setSelectedCategory("");
      setDescription("");
      setLocation(null);
      setIsRecording(false);
    }, 2000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "resolved": return "bg-green-500";
      case "in_progress": return "bg-blue-500";
      case "pending": return "bg-yellow-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "resolved": return t("resolved");
      case "in_progress": return t("inProgress");
      case "pending": return t("pending");
      case "acknowledged": return t("acknowledged");
      case "rejected": return t("rejected");
      default: return "Unknown";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header with Language Selector */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Camera className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{t("appTitle")}</h1>
                <p className="text-sm text-gray-600">{t("appSubtitle")}</p>
              </div>
            </div>
            
            {/* Language Selector */}
            <LanguageSelector 
              currentLanguage={language} 
              onLanguageChange={setLanguage}
              variant="select"
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto space-y-6 p-4">
        {/* Header */}
        <div className="text-center py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("civicIssueReporter")}
          </h1>
          <p className="text-gray-600">
            {t("appDescription")}
          </p>
        </div>

        {/* Main Reporting Card */}
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              {t("reportNewIssue")}
            </CardTitle>
            <CardDescription>
              {t("cardDescription")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Camera Section */}
            <div className="space-y-4">
              <Label className="text-sm font-medium">{t("capturePhoto")} *</Label>
              {!capturedImage ? (
                <div className="space-y-4">
                  <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {!streamRef.current && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                        <div className="text-center text-white">
                          <Camera className="h-12 w-12 mx-auto mb-2" />
                          <p>{t("cameraNotStarted")}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={startCamera} 
                      variant="outline" 
                      className="flex-1"
                      disabled={!!streamRef.current}
                    >
                      {t("startCamera")}
                    </Button>
                    <Button 
                      onClick={capturePhoto} 
                      className="flex-1"
                      disabled={!streamRef.current}
                    >
                      {t("capturePhotoBtn")}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative rounded-lg overflow-hidden aspect-video">
                    <img
                      src={capturedImage}
                      alt={t("capturedIssue")}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button 
                    onClick={() => setCapturedImage(null)} 
                    variant="outline" 
                    className="w-full"
                  >
                    {t("retakePhoto")}
                  </Button>
                </div>
              )}
            </div>

            {/* Category Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t("issueCategory")} *</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder={t("selectIssueType")} />
                </SelectTrigger>
                <SelectContent>
                  {issueCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        <span>{category.name}</span>
                        <Badge 
                          variant={
                            category.priority === "critical" ? "destructive" :
                            category.priority === "high" ? "default" :
                            category.priority === "medium" ? "secondary" : "outline"
                          }
                          className="text-xs"
                        >
                          {category.priority}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t("location")} *</Label>
              <div className="flex gap-2">
                <Button 
                  onClick={getCurrentLocation} 
                  variant="outline" 
                  className="flex-1"
                  disabled={!!location}
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  {location ? t("locationCaptured") : t("getCurrentLocation")}
                </Button>
                {location && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {t("captured")}
                  </Badge>
                )}
              </div>
              {location && (
                <p className="text-sm text-gray-600">
                  📍 {location.address} ({location.lat.toFixed(4)}, {location.lng.toFixed(4)})
                </p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t("description")}</Label>
              <Textarea
                placeholder={t("provideDetails")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            {/* Voice Recording */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t("voiceNote")}</Label>
              <Button
                onClick={toggleRecording}
                variant={isRecording ? "destructive" : "outline"}
                className="w-full"
              >
                <Mic className="h-4 w-4 mr-2" />
                {isRecording ? t("stopRecording") : t("startVoiceRecording")}
              </Button>
              {isRecording && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {t("recordingInProgress")}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {/* Anonymous Reporting */}
            <div className="flex items-center space-x-2">
              <Switch
                id="anonymous"
                checked={isAnonymous}
                onCheckedChange={setIsAnonymous}
              />
              <Label htmlFor="anonymous" className="text-sm">
                {t("reportAnonymously")}
              </Label>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmitReport}
              className="w-full"
              disabled={isSubmitting}
            >
              <Send className="h-4 w-4 mr-2" />
              {isSubmitting ? t("submitting") : t("submitReport")}
            </Button>
          </CardContent>
        </Card>

        {/* Past Reports Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {showPastReports ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                {t("trackPastReports")}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPastReports(!showPastReports)}
              >
                {showPastReports ? t("hide") : t("show")}
              </Button>
            </CardTitle>
          </CardHeader>
          {showPastReports && (
            <CardContent>
              <div className="space-y-3">
                {pastReports.map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{report.title}</h4>
                      <p className="text-sm text-gray-500">{report.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline" 
                        className={`${getStatusColor(report.status)} text-white border-none`}
                      >
                        {getStatusText(report.status)}
                      </Badge>
                      <Badge variant="secondary">
                        {issueCategories.find(c => c.id === report.category)?.name}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>

        {/* Admin Dashboard Link */}
        <Card className="bg-green-50 border-green-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-green-900 mb-2">{t("areYouAdministrator")}</h3>
              <p className="text-green-700 mb-4">
                {t("accessAdminDashboard")}
              </p>
              <Button 
                variant="outline" 
                className="border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
                onClick={() => window.location.href = '/admin'}
              >
                {t("goToAdminDashboard")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}