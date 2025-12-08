import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { departments, aiClassifyComplaint } from '@/data/mockData';
import { useComplaints } from '@/contexts/ComplaintsContext';
import { useAuth } from '@/contexts/AuthContext';
import { ComplaintFormData } from '@/types/grievance';
import { ArrowLeft, Upload, MapPin, Sparkles, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  address: z.string().max(200).optional(),
  departmentId: z.string().min(1, 'Please select a department'),
  category: z.string().min(1, 'Please select a category'),
  description: z.string().min(20, 'Please provide more details (at least 20 characters)').max(1000),
});

type FormData = z.infer<typeof formSchema>;

const ComplaintForm: React.FC = () => {
  const navigate = useNavigate();
  const { createComplaint } = useComplaints();
  const { user } = useAuth();
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [aiSuggestion, setAiSuggestion] = useState<{ department: string; category: string; confidence: number } | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdComplaint, setCreatedComplaint] = useState<{ number: string; department: string; days: number } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      address: '',
      departmentId: '',
      category: '',
      description: '',
    },
  });

  const description = watch('description');
  const departmentId = watch('departmentId');

  // AI suggestion based on description
  useEffect(() => {
    if (description && description.length > 30) {
      const debounce = setTimeout(() => {
        const result = aiClassifyComplaint(description);
        const dept = departments.find(d => d.id === result.departmentId);
        if (dept) {
          setAiSuggestion({
            department: dept.shortName,
            category: result.category,
            confidence: result.confidence
          });
        }
      }, 500);
      return () => clearTimeout(debounce);
    } else {
      setAiSuggestion(null);
    }
  }, [description]);

  const department = departments.find(d => d.id === departmentId);

  const onSubmit = async (data: FormData) => {
    if (!user) return;

    const formData: ComplaintFormData = {
      name: data.name,
      phone: data.phone,
      email: data.email,
      address: data.address,
      departmentId: data.departmentId,
      category: data.category,
      description: data.description,
    };

    const complaint = createComplaint(formData, user.id, data.name);
    
    setCreatedComplaint({
      number: complaint.complaintNumber,
      department: complaint.departmentName,
      days: complaint.estimatedResolutionDays
    });
    setShowSuccess(true);
  };

  if (showSuccess && createdComplaint) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-lg mx-auto pt-8">
          <Card className="gov-card text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Complaint Registered Successfully!
              </h2>
              <p className="text-muted-foreground mb-6">
                Your complaint has been submitted and assigned to the relevant department.
              </p>
              
              <div className="bg-muted rounded-lg p-4 mb-6 text-left">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Complaint Number</p>
                    <p className="text-lg font-mono font-bold text-primary">{createdComplaint.number}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Assigned Department</p>
                    <p className="font-medium">{createdComplaint.department}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Estimated Resolution</p>
                    <p className="font-medium">{createdComplaint.days} working days</p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-6">
                An SMS with tracking details has been sent to your mobile number.
              </p>

              <div className="flex flex-col gap-3">
                <Button variant="gov" onClick={() => navigate('/citizen/dashboard')}>
                  Go to Dashboard
                </Button>
                <Button variant="outline" onClick={() => {
                  setShowSuccess(false);
                  setCreatedComplaint(null);
                }}>
                  File Another Complaint
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/citizen/dashboard')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">File New Complaint</h1>
            <p className="text-sm text-muted-foreground">
              Fill in the details below to register your grievance
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Personal Information */}
          <Card className="gov-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter your full name"
                    {...register('name')}
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Mobile Number *</Label>
                  <Input
                    id="phone"
                    placeholder="Enter 10-digit number"
                    {...register('phone')}
                  />
                  {errors.phone && (
                    <p className="text-xs text-destructive">{errors.phone.message}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address (Optional)</Label>
                  <Input
                    id="address"
                    placeholder="Your address"
                    {...register('address')}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Complaint Details */}
          <Card className="gov-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Complaint Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Describe Your Issue *</Label>
                <Textarea
                  id="description"
                  placeholder="Please describe your issue in detail. Include information like location, how long the problem has persisted, and any other relevant details."
                  className="min-h-[120px]"
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-xs text-destructive">{errors.description.message}</p>
                )}
              </div>

              {/* AI Suggestion */}
              {aiSuggestion && (
                <div className="bg-accent/20 border border-accent rounded-lg p-3 animate-fade-in">
                  <div className="flex items-start gap-2">
                    <Sparkles className="h-4 w-4 text-accent-foreground mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-accent-foreground">
                        AI Suggestion
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Based on your description, this appears to be related to{' '}
                        <strong>{aiSuggestion.department}</strong> - {aiSuggestion.category}
                        <span className="ml-1 text-muted-foreground">
                          ({Math.round(aiSuggestion.confidence * 100)}% confidence)
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">Department *</Label>
                  <Select
                    onValueChange={(value) => {
                      setValue('departmentId', value);
                      setSelectedDepartment(value);
                      setValue('category', '');
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.shortName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.departmentId && (
                    <p className="text-xs text-destructive">{errors.departmentId.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    onValueChange={(value) => setValue('category', value)}
                    disabled={!departmentId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {department?.categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-xs text-destructive">{errors.category.message}</p>
                  )}
                </div>
              </div>

              {/* File Upload Placeholder */}
              <div className="space-y-2">
                <Label>Attachments (Optional)</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload photos or videos
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Max 5 files, 10MB each
                  </p>
                </div>
              </div>

              {/* Location Placeholder */}
              <div className="space-y-2">
                <Label>Location (Optional)</Label>
                <Button type="button" variant="outline" className="w-full justify-start">
                  <MapPin className="h-4 w-4 mr-2" />
                  Add location
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex flex-col gap-3">
            <Button
              type="submit"
              variant="gov"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/citizen/dashboard')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ComplaintForm;
