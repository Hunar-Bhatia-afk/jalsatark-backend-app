import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardWidgets() {
  // Fetch current risk level and alerts
  const { data: alertsData, isLoading: alertsLoading } = useQuery({
    queryKey: ["/api/alerts/current"],
    retry: false,
  });

  // Fetch weekly statistics
  const { data: weeklyStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/disease-reports/weekly-stats"],
    retry: false,
  });

  // Fetch educational resources
  const { data: educationalResources, isLoading: resourcesLoading } = useQuery({
    queryKey: ["/api/educational-resources"],
    retry: false,
  });

  const getRiskIndicatorClass = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return 'risk-indicator risk-low';
      case 'medium':
        return 'risk-indicator risk-medium';
      case 'high':
        return 'risk-indicator risk-high';
      default:
        return 'risk-indicator risk-medium';
    }
  };

  const getChangePercentage = () => {
    if (!weeklyStats || (weeklyStats as any).lastWeek === 0) return 0;
    return (((weeklyStats as any).thisWeek - (weeklyStats as any).lastWeek) / (weeklyStats as any).lastWeek * 100).toFixed(1);
  };

  const getChangeIcon = () => {
    const change = parseFloat(getChangePercentage().toString());
    if (change > 0) return "↑";
    if (change < 0) return "↓";
    return "→";
  };

  // Mock educational resources if none from API
  const defaultResources = [
    {
      id: "1",
      title: "Water Purification Methods",
      description: "Learn safe water treatment techniques for your home",
      iconClass: "fas fa-hand-holding-water",
      category: "prevention"
    },
    {
      id: "2", 
      title: "Hygiene Best Practices",
      description: "Essential hygiene tips to prevent waterborne diseases",
      iconClass: "fas fa-hands-wash",
      category: "hygiene"
    },
    {
      id: "3",
      title: "Symptom Recognition", 
      description: "Early warning signs and when to seek medical help",
      iconClass: "fas fa-thermometer-half",
      category: "symptoms"
    },
    {
      id: "4",
      title: "Emergency Treatment",
      description: "First aid steps for waterborne disease symptoms", 
      iconClass: "fas fa-first-aid",
      category: "treatment"
    }
  ];

  const resources = (educationalResources as any) && (educationalResources as any).length > 0 
    ? (educationalResources as any) 
    : defaultResources;

  return (
    <>
      {/* Current Risk Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Current Risk Level</span>
            <i className="fas fa-shield-alt text-muted-foreground"></i>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            {alertsLoading ? (
              <Skeleton className="h-8 w-32 mx-auto mb-4" />
            ) : (
              <div className={getRiskIndicatorClass((alertsData as any)?.riskLevel)} data-testid="text-risk-level">
                <i className="fas fa-exclamation-triangle"></i>
                {(alertsData as any)?.riskLevel === 'low' && 'Low Risk'}
                {(alertsData as any)?.riskLevel === 'medium' && 'Medium Risk'}
                {(alertsData as any)?.riskLevel === 'high' && 'High Risk'}
                {!(alertsData as any)?.riskLevel && 'Medium Risk'}
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              Based on recent disease reports and environmental factors
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Cases Statistics */}
      <Card className="stat-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Recent Cases</span>
            <i className="fas fa-chart-line text-white/80"></i>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              {statsLoading ? (
                <Skeleton className="h-12 w-16 mx-auto mb-1 bg-white/20" />
              ) : (
                <div className="text-3xl font-bold mb-1" data-testid="text-cases-this-week">
                  {(weeklyStats as any)?.thisWeek || 0}
                </div>
              )}
              <div className="text-sm opacity-90">This Week</div>
            </div>
            <div>
              {statsLoading ? (
                <Skeleton className="h-12 w-16 mx-auto mb-1 bg-white/20" />
              ) : (
                <div className="text-3xl font-bold mb-1" data-testid="text-cases-last-week">
                  {(weeklyStats as any)?.lastWeek || 0}
                </div>
              )}
              <div className="text-sm opacity-90">Last Week</div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/20">
            <div className="flex items-center justify-between text-sm">
              <span>Change from last week</span>
              {statsLoading ? (
                <Skeleton className="h-4 w-16 bg-white/20" />
              ) : (
                <span className="font-medium" data-testid="text-change-percentage">
                  {getChangePercentage()}% {getChangeIcon()}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Educational Resources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Health Education</span>
            <i className="fas fa-book-open text-muted-foreground"></i>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {resourcesLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))
            ) : (
              resources.map((resource: any, index: number) => (
                <div 
                  key={resource.id || index} 
                  className="education-card bg-accent rounded-md p-4"
                  data-testid={`card-education-${index}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 ${
                      resource.category === 'hygiene' ? 'bg-secondary' : 'bg-primary'
                    }`}>
                      <i className={`${resource.iconClass} text-white text-sm`}></i>
                    </div>
                    <div>
                      <h4 className="font-medium text-accent-foreground mb-1">{resource.title}</h4>
                      <p className="text-sm text-muted-foreground">{resource.description}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <Button 
            className="w-full mt-4"
            data-testid="button-view-all-resources"
          >
            View All Resources
          </Button>
        </CardContent>
      </Card>

      {/* Community Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Community Alerts</span>
            <i className="fas fa-bell text-muted-foreground"></i>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {alertsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))
            ) : (alertsData as any)?.alerts && (alertsData as any).alerts.length > 0 ? (
              (alertsData as any).alerts.map((alert: any, index: number) => (
                <div 
                  key={alert.id}
                  className={`flex items-start space-x-3 p-3 rounded-md ${
                    alert.riskLevel === 'high' ? 'bg-destructive/10' : 'bg-accent'
                  }`}
                  data-testid={`alert-${index}`}
                >
                  <i className={`fas ${
                    alert.riskLevel === 'high' 
                      ? 'fa-exclamation-circle text-destructive' 
                      : 'fa-info-circle text-primary'
                  } mt-0.5`}></i>
                  <div>
                    <p className={`font-medium text-sm ${
                      alert.riskLevel === 'high' ? 'text-destructive' : 'text-accent-foreground'
                    }`}>
                      {alert.message || 'Health Alert'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {alert.location || 'Your area'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              // Default alerts when no data
              <>
                <div className="flex items-start space-x-3 p-3 bg-destructive/10 rounded-md">
                  <i className="fas fa-exclamation-circle text-destructive mt-0.5"></i>
                  <div>
                    <p className="font-medium text-destructive text-sm">High Activity Alert</p>
                    <p className="text-xs text-muted-foreground">Increased cases reported in nearby areas</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 bg-accent rounded-md">
                  <i className="fas fa-info-circle text-primary mt-0.5"></i>
                  <div>
                    <p className="font-medium text-accent-foreground text-sm">Water Quality Advisory</p>
                    <p className="text-xs text-muted-foreground">Boil water before consumption advised</p>
                    <p className="text-xs text-muted-foreground">6 hours ago</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 bg-accent rounded-md">
                  <i className="fas fa-calendar-check text-secondary mt-0.5"></i>
                  <div>
                    <p className="font-medium text-accent-foreground text-sm">Health Camp Scheduled</p>
                    <p className="text-xs text-muted-foreground">Free screening at Community Center tomorrow</p>
                    <p className="text-xs text-muted-foreground">1 day ago</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
