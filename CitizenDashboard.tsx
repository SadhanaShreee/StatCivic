import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useComplaints } from '@/contexts/ComplaintsContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/common/Header';
import ComplaintCard from '@/components/common/ComplaintCard';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, FileText, Clock, CheckCircle, RotateCcw, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ComplaintStatus } from '@/types/grievance';

const CitizenDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getUserComplaints } = useComplaints();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | ComplaintStatus>('all');

  const complaints = user ? getUserComplaints(user.id) : [];
  
  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.complaintNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'all' || c.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status === 'open').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    closed: complaints.filter(c => c.status === 'closed').length,
    reopened: complaints.filter(c => c.status === 'reopened').length,
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        {/* Welcome Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            Welcome, {user?.name}
          </h2>
          <p className="text-muted-foreground">
            Manage your grievances and track their status
          </p>
        </div>

        {/* Quick Action */}
        <Button
          variant="gov"
          size="lg"
          className="w-full md:w-auto mb-6"
          onClick={() => navigate('/citizen/new-complaint')}
        >
          <Plus className="h-5 w-5 mr-2" />
          File New Complaint
        </Button>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <Card className="gov-card">
            <CardContent className="p-4 text-center">
              <FileText className="h-6 w-6 mx-auto text-primary mb-1" />
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card className="gov-card">
            <CardContent className="p-4 text-center">
              <Clock className="h-6 w-6 mx-auto text-info mb-1" />
              <p className="text-2xl font-bold">{stats.open}</p>
              <p className="text-xs text-muted-foreground">Open</p>
            </CardContent>
          </Card>
          <Card className="gov-card">
            <CardContent className="p-4 text-center">
              <Clock className="h-6 w-6 mx-auto text-warning mb-1" />
              <p className="text-2xl font-bold">{stats.inProgress}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card className="gov-card">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-6 w-6 mx-auto text-success mb-1" />
              <p className="text-2xl font-bold">{stats.closed}</p>
              <p className="text-xs text-muted-foreground">Closed</p>
            </CardContent>
          </Card>
          <Card className="gov-card col-span-2 md:col-span-1">
            <CardContent className="p-4 text-center">
              <RotateCcw className="h-6 w-6 mx-auto text-destructive mb-1" />
              <p className="text-2xl font-bold">{stats.reopened}</p>
              <p className="text-xs text-muted-foreground">Reopened</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by complaint number or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Complaints Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
            <TabsTrigger value="open">Open ({stats.open})</TabsTrigger>
            <TabsTrigger value="in_progress">In Progress ({stats.inProgress})</TabsTrigger>
            <TabsTrigger value="closed">Closed ({stats.closed})</TabsTrigger>
            <TabsTrigger value="reopened">Reopened ({stats.reopened})</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {filteredComplaints.length === 0 ? (
              <Card className="gov-card">
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No complaints found</h3>
                  <p className="text-muted-foreground mb-4">
                    {activeTab === 'all' 
                      ? "You haven't filed any complaints yet."
                      : `No ${activeTab.replace('_', ' ')} complaints.`}
                  </p>
                  <Button variant="gov" onClick={() => navigate('/citizen/new-complaint')}>
                    <Plus className="h-4 w-4 mr-2" />
                    File Your First Complaint
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredComplaints.map((complaint) => (
                  <ComplaintCard key={complaint.id} complaint={complaint} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default CitizenDashboard;
