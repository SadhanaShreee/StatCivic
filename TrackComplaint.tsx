import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useComplaints } from '@/contexts/ComplaintsContext';
import StatusBadge from '@/components/common/StatusBadge';
import PriorityBadge from '@/components/common/PriorityBadge';
import Timeline from '@/components/common/Timeline';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { 
  Search, 
  ArrowLeft, 
  Calendar, 
  Building2, 
  MapPin,
  Clock,
  RefreshCw,
  MessageSquarePlus
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

const TrackComplaint: React.FC = () => {
  const navigate = useNavigate();
  const { getComplaintByNumber, reopenComplaint, addTimelineEvent } = useComplaints();
  
  const [complaintNumber, setComplaintNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [searchedComplaint, setSearchedComplaint] = useState<ReturnType<typeof getComplaintByNumber>>(undefined);
  const [hasSearched, setHasSearched] = useState(false);
  const [reopenDialogOpen, setReopenDialogOpen] = useState(false);
  const [addInfoDialogOpen, setAddInfoDialogOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintNumber.trim()) {
      toast({
        title: "Enter Complaint Number",
        description: "Please enter your complaint number to track",
        variant: "destructive"
      });
      return;
    }
    
    const complaint = getComplaintByNumber(complaintNumber.trim().toUpperCase());
    setSearchedComplaint(complaint);
    setHasSearched(true);
    
    if (!complaint) {
      toast({
        title: "Complaint Not Found",
        description: "No complaint found with this number. Please check and try again.",
        variant: "destructive"
      });
    }
  };

  const canReopen = searchedComplaint?.status === 'closed' && 
    searchedComplaint.closedAt && 
    differenceInDays(new Date(), new Date(searchedComplaint.closedAt)) <= 7;

  const canAddInfo = searchedComplaint?.status === 'open' || searchedComplaint?.status === 'in_progress';

  const handleReopen = () => {
    if (!searchedComplaint || !reopenReason.trim()) return;
    
    reopenComplaint(searchedComplaint.id, reopenReason, 'Citizen');
    setReopenDialogOpen(false);
    setReopenReason('');
    
    // Refresh the complaint data
    const updated = getComplaintByNumber(complaintNumber);
    setSearchedComplaint(updated);
  };

  const handleAddInfo = () => {
    if (!searchedComplaint || !additionalInfo.trim()) return;
    
    addTimelineEvent(searchedComplaint.id, {
      type: 'note',
      description: additionalInfo,
      by: 'Citizen'
    });
    
    setAddInfoDialogOpen(false);
    setAdditionalInfo('');
    
    toast({
      title: "Information Added",
      description: "Your additional information has been recorded"
    });
    
    // Refresh the complaint data
    const updated = getComplaintByNumber(complaintNumber);
    setSearchedComplaint(updated);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gov-header">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-primary/80"
                onClick={() => navigate('/home')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
            <div className="text-center flex-1">
              <h1 className="text-lg md:text-xl font-bold">Track Your Complaint</h1>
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

      <main className="container mx-auto px-4 py-8">
        {/* Search Form */}
        <Card className="max-w-xl mx-auto mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Find Your Complaint
            </CardTitle>
            <CardDescription>
              Enter your complaint number to view status and details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <Input
                  placeholder="Complaint Number (e.g., TN-20241125-0001)"
                  value={complaintNumber}
                  onChange={(e) => setComplaintNumber(e.target.value.toUpperCase())}
                  className="text-lg"
                />
              </div>
              <div>
                <Input
                  placeholder="Mobile Number (optional for verification)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="tel"
                />
              </div>
              <Button type="submit" variant="gov" className="w-full" size="lg">
                <Search className="h-4 w-4 mr-2" />
                Track Complaint
              </Button>
            </form>
            
            {/* Sample complaint numbers for testing */}
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-2">Sample complaint numbers for testing:</p>
              <div className="flex flex-wrap gap-2">
                {['TN-20241125-0001', 'TN-20241123-0002', 'TN-20241120-0003'].map((num) => (
                  <Button
                    key={num}
                    variant="outline"
                    size="sm"
                    onClick={() => setComplaintNumber(num)}
                    className="text-xs"
                  >
                    {num}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search Results */}
        {hasSearched && searchedComplaint && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Status Card */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg">{searchedComplaint.complaintNumber}</CardTitle>
                    <CardDescription>{searchedComplaint.category}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={searchedComplaint.status} />
                    <PriorityBadge priority={searchedComplaint.priority} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    <span>{searchedComplaint.departmentName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Filed: {format(new Date(searchedComplaint.createdAt), 'PPP')}</span>
                  </div>
                  {searchedComplaint.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{searchedComplaint.location.address || `${searchedComplaint.location.lat}, ${searchedComplaint.location.lng}`}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Est. Resolution: {searchedComplaint.estimatedResolutionDays} days</span>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-muted-foreground">{searchedComplaint.description}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-4">
                  {canAddInfo && (
                    <Button 
                      variant="outline" 
                      onClick={() => setAddInfoDialogOpen(true)}
                    >
                      <MessageSquarePlus className="h-4 w-4 mr-2" />
                      Add Information
                    </Button>
                  )}
                  {canReopen && (
                    <Button 
                      variant="warning" 
                      onClick={() => setReopenDialogOpen(true)}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reopen Complaint
                    </Button>
                  )}
                  {searchedComplaint.status === 'closed' && !canReopen && (
                    <p className="text-sm text-muted-foreground">
                      Reopen window has expired (7 days from closure)
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Activity Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <Timeline events={searchedComplaint.timeline} />
              </CardContent>
            </Card>
          </div>
        )}

        {hasSearched && !searchedComplaint && (
          <Card className="max-w-xl mx-auto">
            <CardContent className="py-12 text-center">
              <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Complaint Not Found</h3>
              <p className="text-muted-foreground mb-4">
                We couldn't find a complaint with number "{complaintNumber}". 
                Please check the number and try again.
              </p>
              <Button variant="outline" onClick={() => navigate('/login?role=citizen')}>
                Sign in to view your complaints
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Reopen Dialog */}
      <Dialog open={reopenDialogOpen} onOpenChange={setReopenDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reopen Complaint</DialogTitle>
            <DialogDescription>
              Please explain why you need to reopen this complaint. The department will be notified.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Explain why the issue is not resolved..."
            value={reopenReason}
            onChange={(e) => setReopenReason(e.target.value)}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setReopenDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="warning" 
              onClick={handleReopen}
              disabled={!reopenReason.trim()}
            >
              Reopen Complaint
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Info Dialog */}
      <Dialog open={addInfoDialogOpen} onOpenChange={setAddInfoDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Additional Information</DialogTitle>
            <DialogDescription>
              Provide more details about your complaint. This will be added to the timeline.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter additional details..."
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddInfoDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="gov" 
              onClick={handleAddInfo}
              disabled={!additionalInfo.trim()}
            >
              Add Information
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TrackComplaint;
