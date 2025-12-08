import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  FileText, 
  Search, 
  CheckCircle, 
  Clock, 
  Users, 
  Shield,
  ArrowRight,
  Phone,
  MessageSquare,
  Building2
} from 'lucide-react';

const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gov-header">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-primary-foreground rounded-full flex items-center justify-center">
                <span className="text-primary font-bold text-lg md:text-xl">TN</span>
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-bold">Tamil Nadu Grievance Portal</h1>
                <p className="text-xs md:text-sm text-primary-foreground/80 hidden sm:block">
                  Government of Tamil Nadu
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="text-primary-foreground hover:bg-primary/80"
              onClick={() => navigate('/login')}
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary to-primary/80 text-primary-foreground py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
              Your Voice Matters. <br />We Listen & Act.
            </h2>
            <p className="text-lg md:text-xl text-primary-foreground/90 mb-8">
              File your grievance, track its progress, and get resolution from Tamil Nadu Government departments - all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                variant="govAccent" 
                size="xl"
                onClick={() => navigate('/login?role=citizen')}
              >
                File a Complaint
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="xl"
                className="text-primary-foreground border-primary-foreground/30 border hover:bg-primary-foreground/10"
                onClick={() => navigate('/track')}
              >
                Track Your Complaint
              </Button>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute bottom-0 right-0 w-1/3 h-full opacity-10">
          <div className="w-full h-full bg-[url('/api/placeholder/400/400')] bg-no-repeat bg-right-bottom" />
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h3 className="text-2xl md:text-3xl font-bold text-center mb-12">
            How It Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <h4 className="text-lg font-semibold mb-2">1. Submit</h4>
              <p className="text-muted-foreground">
                File your complaint with details. Our AI routes it to the right department automatically.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-warning/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-warning" />
              </div>
              <h4 className="text-lg font-semibold mb-2">2. Track</h4>
              <p className="text-muted-foreground">
                Monitor your complaint status in real-time. Get SMS updates at every step.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
              <h4 className="text-lg font-semibold mb-2">3. Resolve</h4>
              <p className="text-muted-foreground">
                Issue resolved? Mark it closed. Not satisfied? Easily reopen within 7 days.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-muted">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-primary">15,000+</p>
              <p className="text-sm text-muted-foreground">Complaints Resolved</p>
            </div>
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-primary">8</p>
              <p className="text-sm text-muted-foreground">Government Departments</p>
            </div>
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-primary">48hrs</p>
              <p className="text-sm text-muted-foreground">Avg. Response Time</p>
            </div>
            <div className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-primary">92%</p>
              <p className="text-sm text-muted-foreground">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Departments */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h3 className="text-2xl md:text-3xl font-bold text-center mb-12">
            Connected Departments
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'Metro Water', icon: '💧' },
              { name: 'TANGEDCO', icon: '⚡' },
              { name: 'Highways', icon: '🛣️' },
              { name: 'Sanitation', icon: '🧹' },
              { name: 'Health', icon: '🏥' },
              { name: 'Transport (MTC)', icon: '🚌' },
              { name: 'Police', icon: '👮' },
              { name: 'Others', icon: '📋' }
            ].map((dept) => (
              <Card key={dept.name} className="gov-card hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <span className="text-2xl mb-2 block">{dept.icon}</span>
                  <p className="font-medium text-sm">{dept.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl md:text-3xl font-bold mb-4">
            Ready to file your grievance?
          </h3>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Join thousands of citizens who have successfully resolved their issues through our portal.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              variant="govAccent" 
              size="xl"
              onClick={() => navigate('/login?role=citizen')}
            >
              Get Started as Citizen
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="xl"
              className="text-primary-foreground border-primary-foreground/30 border hover:bg-primary-foreground/10"
              onClick={() => navigate('/login?role=staff')}
            >
              Staff Login
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-background rounded-full flex items-center justify-center">
                  <span className="text-foreground font-bold">TN</span>
                </div>
                <span className="font-bold">TN Grievance Portal</span>
              </div>
              <p className="text-sm text-background/70">
                Government of Tamil Nadu's official grievance redressal system.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li><a href="#" className="hover:text-background">File Complaint</a></li>
                <li><a href="#" className="hover:text-background">Track Status</a></li>
                <li><a href="#" className="hover:text-background">FAQs</a></li>
                <li><a href="#" className="hover:text-background">Contact Us</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Departments</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li><a href="#" className="hover:text-background">Metro Water</a></li>
                <li><a href="#" className="hover:text-background">TANGEDCO</a></li>
                <li><a href="#" className="hover:text-background">Highways</a></li>
                <li><a href="#" className="hover:text-background">View All</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  1800-XXX-XXXX (Toll Free)
                </li>
                <li className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  grievance@tn.gov.in
                </li>
                <li className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Chennai, Tamil Nadu
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-background/20 mt-8 pt-8 text-center text-sm text-background/50">
            <p>© 2024 Government of Tamil Nadu. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
