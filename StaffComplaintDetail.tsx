import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useComplaints } from '@/contexts/ComplaintsContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/common/Header';
import StatusBadge from '@/components/common/StatusBadge';
import PriorityBadge from '@/components/common/PriorityBadge';
import Timeline from '@/components/common/Timeline';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  Building2, 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  Mail,
  User,
  Play,
  CheckCircle,
  MessageSquare,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';

const StaffComplaintDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getComplaintById, updateComplaintStatus, addTimelineEvent } = useComplaints();
  const { user } = useAuth();
  
  const [showNoteDialog, setShowNoteDialog] = useState(false);
  const [note, setNote] = useState('');
  const [actionType, setActionType] = useState<'note' | 'start' | 'resolve' | 'request_info'>('note');

  const complaint = id ? getComplaintById(id) : undefined;

  if (!complaint) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">
          <h2 className="text-xl font-semibold">Complaint not found</h2>
          <Button variant="link" onClick={() => navigate('/admin/dashboard')}>
            Go back to dashboard
          </Button>
        </div>
      </div>
    );
  }

  const handleAction = () => {
    if (!user) return;
    
    switch (actionType) {
      case 'start':
        updateComplaintStatus(complaint.id, 'in_progress', note || 'Work started on this complaint', user.name);
        break;
      case 'resolve':
        updateComplaintStatus(complaint.id, 'closed', note || 'Issue has been resolved', user.name);
        break;
      case 'request_info':
        addTimelineEvent(complaint.id, {
          type: 'info_requested',
          description: note || 'Additional information requested from citizen',
          by: user.name
        });
        break;
      case 'note':
        addTimelineEvent(complaint.id, {
          type: 'note',
          description: note,
          by: user.name
        });
        break;
    }
    
    setShowNoteDialog(false);
    setNote('');
  };

  const openActionDialog = (type: typeof actionType) => {
    setActionType(type);
    setShowNoteDialog(true);
  };

  const getDialogConfig = () => {
    switch (actionType) {
      case 'start':
        return { title: 'Start Work', desc: 'Add a note about starting work on this complaint.', button: 'Start Work', variant: 'gov' as const };
      case 'resolve':
        return { title: 'Mark as Resolved', desc: 'Provide resolution details for this complaint.', button: 'Mark Resolved', variant: 'success' as const };
      case 'request_info':
        return { title: 'Request Information', desc: 'Request additional information from the citizen.', button: 'Send Request', variant: 'warning' as const };
      default:
        return { title: 'Add Internal Note', desc: 'Add a note visible to staff members.', button: 'Add Note', variant: 'secondary' as const };
    }
  };

  const dialogConfig = getDialogConfig();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => navigate('/admin/dashboard')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <Card className={`gov-card ${complaint.status === 'reopened' ? 'border-l-4 border-l-destructive' : ''}`}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <p className="font-mono text-lg font-bold text-primary">
                      {complaint.complaintNumber}
                    </p>
                    <h1 className="text-xl font-semibold mt-1">{complaint.category}</h1>
                    <div className="flex items-center gap-2 mt-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{complaint.departmentName}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-start md:items-end gap-2">
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                    {complaint.reopenCount > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        Reopened {complaint.reopenCount}x
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Warnings */}
                {(complaint.slaBreached || complaint.status === 'reopened') && (
                  <div className="mt-4 space-y-2">
                    {complaint.slaBreached && (
                      <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                        <span className="text-sm text-destructive font-medium">
                          SLA Breached - Immediate attention required
                        </span>
                      </div>
                    )}
                    {complaint.status === 'reopened' && (
                      <div className="p-3 bg-warning/10 border border-warning/20 rounded-lg flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-warning" />
                        <span className="text-sm text-warning font-medium">
                          Reopened by citizen - Issue not fully resolved
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* AI Insights */}
            {complaint.aiSuggestedDepartmentId && (
              <Card className="gov-card bg-accent/10 border-accent/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-accent" />
                    AI Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Suggested Department</p>
                      <p className="font-medium">{complaint.departmentName}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Suggested Category</p>
                      <p className="font-medium">{complaint.aiSuggestedCategory}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Confidence</p>
                      <p className="font-medium">{Math.round((complaint.aiConfidence || 0) * 100)}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Priority Score</p>
                      <p className="font-medium">{complaint.priorityScore}/100</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Description */}
            <Card className="gov-card">
              <CardHeader>
                <CardTitle className="text-base">Issue Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground whitespace-pre-wrap">{complaint.description}</p>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card className="gov-card">
              <CardHeader>
                <CardTitle className="text-base">Activity Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <Timeline events={complaint.timeline} />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="gov-card">
              <CardHeader>
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(complaint.status === 'open' || complaint.status === 'reopened') && (
                  <Button
                    variant="gov"
                    className="w-full justify-start"
                    onClick={() => openActionDialog('start')}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Accept & Start Work
                  </Button>
                )}
                
                {complaint.status === 'in_progress' && (
                  <Button
                    variant="success"
                    className="w-full justify-start"
                    onClick={() => openActionDialog('resolve')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark as Resolved
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => openActionDialog('note')}
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Add Internal Note
                </Button>
                
                {complaint.status !== 'closed' && (
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => openActionDialog('request_info')}
                  >
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Request More Info
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Citizen Info */}
            <Card className="gov-card">
              <CardHeader>
                <CardTitle className="text-base">Citizen Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{complaint.userName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{complaint.userPhone}</span>
                </div>
                {complaint.userEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{complaint.userEmail}</span>
                  </div>
                )}
                {complaint.userAddress && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-sm">{complaint.userAddress}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Dates */}
            <Card className="gov-card">
              <CardHeader>
                <CardTitle className="text-base">Timeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="text-sm">{format(new Date(complaint.createdAt), 'PPP')}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <span className="text-sm">{format(new Date(complaint.updatedAt), 'PPP')}</span>
                  </div>
                </div>
                {complaint.closedAt && (
                  <div>
                    <p className="text-xs text-muted-foreground">Closed</p>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="text-sm">{format(new Date(complaint.closedAt), 'PPP')}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Action Dialog */}
      <Dialog open={showNoteDialog} onOpenChange={setShowNoteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogConfig.title}</DialogTitle>
            <DialogDescription>{dialogConfig.desc}</DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter your note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNoteDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant={dialogConfig.variant}
              onClick={handleAction}
            >
              {dialogConfig.button}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StaffComplaintDetail;
