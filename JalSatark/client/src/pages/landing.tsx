import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import logoImage from "@assets/image-removebg-preview_1757105199659.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <img 
                src={logoImage} 
                alt="JalSatark Logo" 
                className="w-10 h-10 object-contain"
                data-testid="img-logo-header"
              />
              <div>
                <h1 className="text-xl font-bold text-foreground">JalSatark</h1>
                <p className="text-sm text-muted-foreground">Community Health Monitoring</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <div className="w-32 h-32 flex items-center justify-center mx-auto mb-8">
            <img 
              src={logoImage} 
              alt="JalSatark Logo" 
              className="w-28 h-28 object-contain"
              data-testid="img-logo-hero"
            />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Protecting Communities
            <span className="block text-primary">Through Technology</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Smart Community Health Monitoring and Early Warning System for Water-Borne Diseases in Rural Northeast India
          </p>

          {/* App Bio Section */}
          <div className="bg-card rounded-lg p-8 mb-8 max-w-4xl mx-auto border border-border shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="text-left">
                <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center">
                  <i className="fas fa-info-circle text-primary mr-3"></i>
                  About JalSatark
                </h2>
                <p className="text-muted-foreground mb-4">
                  JalSatark empowers rural communities in Northeast India to combat water-borne diseases through early detection and community-driven health monitoring. Our platform enables healthcare workers and community members to report disease symptoms, track outbreaks, and receive timely health alerts.
                </p>
                <p className="text-muted-foreground">
                  By combining location-based reporting with multilingual support, we bridge the gap between rural communities and healthcare authorities, enabling faster response times and better health outcomes.
                </p>
              </div>
              
              <div className="text-left">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <i className="fas fa-droplet text-secondary mr-3"></i>
                  Water-Borne Disease Challenge
                </h3>
                <p className="text-muted-foreground mb-4">
                  Water-borne diseases like cholera, typhoid, and diarrhea affect millions in rural India annually. Limited healthcare infrastructure and delayed reporting often lead to preventable outbreaks.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-sm">Cholera</span>
                  <span className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-sm">Typhoid</span>
                  <span className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-sm">Diarrhea</span>
                  <span className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-sm">Hepatitis A</span>
                </div>
              </div>
            </div>
          </div>
          
          <Button 
            size="lg" 
            className="text-lg px-8 py-6"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
          >
            <i className="fas fa-sign-in-alt mr-2"></i>
            Get Started
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-file-medical text-primary text-2xl"></i>
              </div>
              <CardTitle>Disease Reporting</CardTitle>
              <CardDescription>
                Easy-to-use forms for reporting water-borne disease symptoms and incidents
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-bell text-secondary text-2xl"></i>
              </div>
              <CardTitle>Early Warning</CardTitle>
              <CardDescription>
                Real-time alerts and risk assessments to prevent disease outbreaks
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-language text-primary text-2xl"></i>
              </div>
              <CardTitle>Multilingual Support</CardTitle>
              <CardDescription>
                Available in Hindi, English, Assamese, Bengali, and Manipuri languages
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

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
