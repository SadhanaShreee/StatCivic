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
  RotateCcw,
  MessageSquare,
  AlertTriangle
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

const ComplaintDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getComplaintById, reopenComplaint, addTimelineEvent } = useComplaints();
  const { user } = useAuth();
  
  const [showReopenDialog, setShowReopenDialog] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [showAddInfoDialog, setShowAddInfoDialog] = useState(false);
  const [additionalInfo, setAdditionalInfo] = useState('');

  const complaint = id ? getComplaintById(id) : undefined;

  if (!complaint) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">
          <h2 className="text-xl font-semibold">Complaint not found</h2>
          <Button variant="link" onClick={() => navigate('/citizen/dashboard')}>
            Go back to dashboard
          </Button>
        </div>
      </div>
    );
  }

  const canReopen = complaint.status === 'closed' && 
    differenceInDays(new Date(), new Date(complaint.closedAt!)) <= 7;

  const canAddInfo = complaint.status === 'open' || complaint.status === 'in_progress';

  const handleReopen = () => {
    if (!user || !reopenReason.trim()) return;
    reopenComplaint(complaint.id, reopenReason, user.name);
    setShowReopenDialog(false);
    setReopenReason('');
  };

  const handleAddInfo = () => {
    if (!user || !additionalInfo.trim()) return;
    addTimelineEvent(complaint.id, {
      type: 'info_added',
      description: additionalInfo,
      by: user.name
    });
    setShowAddInfoDialog(false);
    setAdditionalInfo('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => navigate('/citizen/dashboard')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Header Card */}
        <Card className="gov-card mb-6">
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
              </div>
            </div>

            {/* SLA Warning */}
            {complaint.slaBreached && (
              <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <span className="text-sm text-destructive font-medium">
                  This complaint has exceeded the expected resolution time
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card className="gov-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Created On
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{format(new Date(complaint.createdAt), 'PPP')}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="gov-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Estimated Resolution
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <span>{complaint.estimatedResolutionDays} working days</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Description */}
        <Card className="gov-card mb-6">
          <CardHeader>
            <CardTitle className="text-base">Issue Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground whitespace-pre-wrap">{complaint.description}</p>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card className="gov-card mb-6">
          <CardHeader>
            <CardTitle className="text-base">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{complaint.userPhone}</span>
            </div>
            {complaint.userEmail && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{complaint.userEmail}</span>
              </div>
            )}
            {complaint.userAddress && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{complaint.userAddress}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card className="gov-card mb-6">
          <CardHeader>
            <CardTitle className="text-base">Activity Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <Timeline events={complaint.timeline} />
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          {canAddInfo && (
            <Button
              variant="outline"
              onClick={() => setShowAddInfoDialog(true)}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Add Additional Information
            </Button>
          )}
          
          {canReopen && (
            <Button
              variant="destructive"
              onClick={() => setShowReopenDialog(true)}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reopen Complaint
            </Button>
          )}

          {complaint.status === 'closed' && !canReopen && (
            <p className="text-sm text-muted-foreground text-center">
              Reopen window has expired (7 days from closure)
            </p>
          )}
        </div>
      </main>

      {/* Reopen Dialog */}
      <Dialog open={showReopenDialog} onOpenChange={setShowReopenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reopen Complaint</DialogTitle>
            <DialogDescription>
              Please explain why you need to reopen this complaint. The department will be notified.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Describe why the issue is not resolved..."
            value={reopenReason}
            onChange={(e) => setReopenReason(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReopenDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReopen}
              disabled={!reopenReason.trim()}
            >
              Reopen Complaint
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Info Dialog */}
      <Dialog open={showAddInfoDialog} onOpenChange={setShowAddInfoDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Additional Information</DialogTitle>
            <DialogDescription>
              Provide more details or updates about your complaint.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter additional information..."
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddInfoDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="gov" 
              onClick={handleAddInfo}
              disabled={!additionalInfo.trim()}
            >
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ComplaintDetail;
