import React, { createContext, useContext, useState, useCallback } from 'react';
import { Complaint, ComplaintFormData, ComplaintStatus, TimelineEvent } from '@/types/grievance';
import { mockComplaints, departments, aiClassifyComplaint, generateComplaintNumber } from '@/data/mockData';
import { toast } from '@/hooks/use-toast';

interface ComplaintsContextType {
  complaints: Complaint[];
  getComplaintById: (id: string) => Complaint | undefined;
  getComplaintByNumber: (number: string) => Complaint | undefined;
  getUserComplaints: (userId: string) => Complaint[];
  getDepartmentComplaints: (departmentId: string) => Complaint[];
  createComplaint: (data: ComplaintFormData, userId: string, userName: string) => Complaint;
  updateComplaintStatus: (complaintId: string, status: ComplaintStatus, note: string, by: string) => void;
  addTimelineEvent: (complaintId: string, event: Omit<TimelineEvent, 'id' | 'timestamp'>) => void;
  reopenComplaint: (complaintId: string, reason: string, by: string) => void;
}

const ComplaintsContext = createContext<ComplaintsContextType | undefined>(undefined);

export const ComplaintsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [complaints, setComplaints] = useState<Complaint[]>(mockComplaints);

  const getComplaintById = useCallback((id: string) => {
    return complaints.find(c => c.id === id);
  }, [complaints]);

  const getComplaintByNumber = useCallback((number: string) => {
    return complaints.find(c => c.complaintNumber === number);
  }, [complaints]);

  const getUserComplaints = useCallback((userId: string) => {
    return complaints.filter(c => c.userId === userId);
  }, [complaints]);

  const getDepartmentComplaints = useCallback((departmentId: string) => {
    return complaints.filter(c => c.departmentId === departmentId);
  }, [complaints]);

  const createComplaint = useCallback((data: ComplaintFormData, userId: string, userName: string): Complaint => {
    const aiResult = aiClassifyComplaint(data.description);
    const department = departments.find(d => d.id === data.departmentId) || departments.find(d => d.id === aiResult.departmentId)!;
    
    const complaintNumber = generateComplaintNumber();
    
    const newComplaint: Complaint = {
      id: `complaint-${Date.now()}`,
      complaintNumber,
      userId,
      userName,
      userPhone: data.phone,
      userEmail: data.email,
      userAddress: data.address,
      departmentId: data.departmentId === 'others' ? aiResult.departmentId : data.departmentId,
      departmentName: data.departmentId === 'others' ? department.shortName : departments.find(d => d.id === data.departmentId)!.shortName,
      category: data.departmentId === 'others' ? aiResult.category : data.category,
      aiSuggestedDepartmentId: aiResult.departmentId,
      aiSuggestedCategory: aiResult.category,
      aiConfidence: aiResult.confidence,
      description: data.description,
      location: data.location,
      status: 'open',
      priority: aiResult.priority,
      priorityScore: Math.floor(30 + Math.random() * 70),
      timeline: [{
        id: '1',
        timestamp: new Date(),
        type: 'created',
        description: 'Complaint registered successfully',
        by: 'System'
      }],
      createdAt: new Date(),
      updatedAt: new Date(),
      reopenCount: 0,
      estimatedResolutionDays: aiResult.priority === 'high' ? 3 : aiResult.priority === 'medium' ? 5 : 10,
      slaBreached: false
    };

    setComplaints(prev => [newComplaint, ...prev]);
    
    toast({
      title: "Complaint Registered",
      description: `Your complaint number is ${complaintNumber}`,
    });

    return newComplaint;
  }, []);

  const updateComplaintStatus = useCallback((complaintId: string, status: ComplaintStatus, note: string, by: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const newTimeline: TimelineEvent = {
          id: `event-${Date.now()}`,
          timestamp: new Date(),
          type: 'status_change',
          description: note,
          by
        };
        
        return {
          ...c,
          status,
          updatedAt: new Date(),
          closedAt: status === 'closed' ? new Date() : c.closedAt,
          timeline: [...c.timeline, newTimeline]
        };
      }
      return c;
    }));

    toast({
      title: "Status Updated",
      description: `Complaint status changed to ${status.replace('_', ' ')}`,
    });
  }, []);

  const addTimelineEvent = useCallback((complaintId: string, event: Omit<TimelineEvent, 'id' | 'timestamp'>) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const newEvent: TimelineEvent = {
          ...event,
          id: `event-${Date.now()}`,
          timestamp: new Date()
        };
        
        return {
          ...c,
          updatedAt: new Date(),
          timeline: [...c.timeline, newEvent]
        };
      }
      return c;
    }));
  }, []);

  const reopenComplaint = useCallback((complaintId: string, reason: string, by: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        const newTimeline: TimelineEvent = {
          id: `event-${Date.now()}`,
          timestamp: new Date(),
          type: 'reopened',
          description: `Complaint reopened: ${reason}`,
          by
        };
        
        return {
          ...c,
          status: 'reopened' as ComplaintStatus,
          updatedAt: new Date(),
          reopenedAt: new Date(),
          reopenCount: c.reopenCount + 1,
          timeline: [...c.timeline, newTimeline]
        };
      }
      return c;
    }));

    toast({
      title: "Complaint Reopened",
      description: "The department has been notified",
    });
  }, []);

  return (
    <ComplaintsContext.Provider value={{
      complaints,
      getComplaintById,
      getComplaintByNumber,
      getUserComplaints,
      getDepartmentComplaints,
      createComplaint,
      updateComplaintStatus,
      addTimelineEvent,
      reopenComplaint
    }}>
      {children}
    </ComplaintsContext.Provider>
  );
};

export const useComplaints = () => {
  const context = useContext(ComplaintsContext);
  if (context === undefined) {
    throw new Error('useComplaints must be used within a ComplaintsProvider');
  }
  return context;
};
