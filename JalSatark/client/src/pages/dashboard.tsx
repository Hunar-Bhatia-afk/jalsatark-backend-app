import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import LanguageSelector from "@/components/language-selector";
import DiseaseReportForm from "@/components/disease-report-form";
import DashboardWidgets from "@/components/dashboard-widgets";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import logoImage from "@assets/image-removebg-preview_1757105199659.png";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch current alerts for outbreak banner
  const { data: alertsData } = useQuery({
    queryKey: ["/api/alerts/current"],
    retry: false,
    enabled: isAuthenticated,
  });

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const hasHighRiskAlert = (alertsData as any)?.riskLevel === 'high' || (alertsData as any)?.outbreakProbability > 75;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <div className="flex items-center space-x-3">
              <img 
                src={logoImage} 
                alt="JalSatark Logo" 
                className="w-10 h-10 object-contain"
                data-testid="img-logo-dashboard"
              />
              <div>
                <h1 className="text-xl font-bold text-foreground">JalSatark</h1>
                <p className="text-sm text-muted-foreground">Community Health Monitoring</p>
              </div>
            </div>

            {/* Language Selector and User Menu */}
            <div className="flex items-center space-x-4">
              <LanguageSelector />

              {/* User Profile */}
              <div className="flex items-center space-x-2">
                {(user as any)?.profileImageUrl ? (
                  <img 
                    src={(user as any).profileImageUrl} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <i className="fas fa-user text-white text-sm"></i>
                  </div>
                )}
                <span className="text-sm font-medium text-foreground">
                  {(user as any)?.firstName ? `${(user as any).firstName} ${(user as any).lastName || ''}`.trim() : (user as any)?.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="ml-2 text-sm text-muted-foreground hover:text-foreground"
                  data-testid="button-logout"
                >
                  <i className="fas fa-sign-out-alt"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Outbreak Alert Banner */}
      {hasHighRiskAlert && (
        <div className="alert-banner">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <i className="fas fa-exclamation-triangle text-2xl"></i>
                <div>
                  <p className="font-semibold">High Risk Alert</p>
                  <p className="text-sm opacity-90">Increased waterborne disease activity detected in your area</p>
                </div>
              </div>
              <button 
                className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                data-testid="button-view-alert-details"
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="dashboard-grid">
          {/* Left Column - Disease Reporting Form */}
          <div className="space-y-6">
            <DiseaseReportForm />
          </div>

          {/* Right Column - Dashboard Widgets */}
          <div className="space-y-6">
            <DashboardWidgets />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-heartbeat text-white"></i>
              </div>
              <div>
                <p className="font-semibold text-foreground">JalSatark</p>
                <p className="text-xs text-muted-foreground">Protecting communities through technology</p>
              </div>
            </div>
            <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">About</a>
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Support</a>
              <a href="#" className="hover:text-foreground transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
