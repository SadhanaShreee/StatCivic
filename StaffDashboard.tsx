import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useComplaints } from '@/contexts/ComplaintsContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/common/Header';
import ComplaintCard from '@/components/common/ComplaintCard';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  RotateCcw, 
  Search,
  AlertTriangle,
  TrendingUp,
  Users
} from 'lucide-react';
import { departments } from '@/data/mockData';

const StaffDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { complaints, getDepartmentComplaints } = useComplaints();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<string>('prioritized');

  // Get complaints for staff's department (or all for admin)
  const departmentComplaints = useMemo(() => {
    if (user?.role === 'admin') {
      return complaints;
    }
    return user?.departmentId ? getDepartmentComplaints(user.departmentId) : [];
  }, [user, complaints, getDepartmentComplaints]);

  const department = user?.departmentId 
    ? departments.find(d => d.id === user.departmentId) 
    : null;

  // Filter and sort complaints
  const filteredComplaints = useMemo(() => {
    let result = departmentComplaints.filter(c => 
      c.complaintNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    switch (activeTab) {
      case 'prioritized':
        return result.filter(c => c.status !== 'closed')
          .sort((a, b) => b.priorityScore - a.priorityScore);
      case 'high':
        return result.filter(c => c.priority === 'high' && c.status !== 'closed');
      case 'reopened':
        return result.filter(c => c.status === 'reopened');
      case 'sla':
        return result.filter(c => c.slaBreached && c.status !== 'closed');
      default:
        return result;
    }
  }, [departmentComplaints, searchTerm, activeTab]);

  // Stats
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    return {
      open: departmentComplaints.filter(c => c.status === 'open').length,
      inProgress: departmentComplaints.filter(c => c.status === 'in_progress').length,
      closedToday: departmentComplaints.filter(c => 
        c.status === 'closed' && c.closedAt && new Date(c.closedAt) >= today
      ).length,
      closedThisWeek: departmentComplaints.filter(c => 
        c.status === 'closed' && c.closedAt && new Date(c.closedAt) >= weekAgo
      ).length,
      reopened: departmentComplaints.filter(c => c.status === 'reopened').length,
      slaBreached: departmentComplaints.filter(c => c.slaBreached && c.status !== 'closed').length,
    };
  }, [departmentComplaints]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            Admin Dashboard
          </h2>
          <p className="text-muted-foreground">
            {department ? department.name : 'All Departments'} - Welcome, {user?.name}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          <Card className="gov-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{stats.open}</p>
                  <p className="text-xs text-muted-foreground">Open</p>
                </div>
                <FileText className="h-8 w-8 text-info opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="gov-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{stats.inProgress}</p>
                  <p className="text-xs text-muted-foreground">In Progress</p>
                </div>
                <Clock className="h-8 w-8 text-warning opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="gov-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{stats.closedToday}</p>
                  <p className="text-xs text-muted-foreground">Closed Today</p>
                </div>
                <CheckCircle className="h-8 w-8 text-success opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="gov-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{stats.closedThisWeek}</p>
                  <p className="text-xs text-muted-foreground">This Week</p>
                </div>
                <TrendingUp className="h-8 w-8 text-success opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className={`gov-card ${stats.reopened > 0 ? 'border-l-4 border-l-destructive' : ''}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-destructive">{stats.reopened}</p>
                  <p className="text-xs text-muted-foreground">Reopened</p>
                </div>
                <RotateCcw className="h-8 w-8 text-destructive opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className={`gov-card ${stats.slaBreached > 0 ? 'border-l-4 border-l-warning' : ''}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-warning">{stats.slaBreached}</p>
                  <p className="text-xs text-muted-foreground">SLA Breached</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-warning opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by complaint number, name, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Complaints Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="prioritized">
              <TrendingUp className="h-4 w-4 mr-1" />
              Prioritized
            </TabsTrigger>
            <TabsTrigger value="high">
              <AlertTriangle className="h-4 w-4 mr-1" />
              High Priority
            </TabsTrigger>
            <TabsTrigger value="reopened">
              <RotateCcw className="h-4 w-4 mr-1" />
              Reopened ({stats.reopened})
            </TabsTrigger>
            <TabsTrigger value="sla">
              <Clock className="h-4 w-4 mr-1" />
              SLA Breach ({stats.slaBreached})
            </TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {filteredComplaints.length === 0 ? (
              <Card className="gov-card">
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No complaints found</h3>
                  <p className="text-muted-foreground">
                    {activeTab === 'reopened' 
                      ? 'No reopened complaints at this time.'
                      : activeTab === 'sla'
                      ? 'No complaints beyond SLA.'
                      : 'No complaints match your search criteria.'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredComplaints.map((complaint) => (
                  <ComplaintCard 
                    key={complaint.id} 
                    complaint={complaint} 
                    showPriority={true}
                    basePath="/admin"
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default StaffDashboard;
