import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import FileUpload from "@/components/ui/file-upload";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";

const diseaseReportSchema = z.object({
  diseaseType: z.string().min(1, "Please select a disease type"),
  symptoms: z.array(z.string()).min(1, "Please select at least one symptom"),
  dateOfOnset: z.string().min(1, "Please select the date of onset"),
});

const symptoms = [
  "Fever",
  "Vomiting", 
  "Diarrhea",
  "Dehydration",
  "Abdominal Pain",
  "Nausea",
];

const diseaseTypes = [
  "Diarrhea",
  "Cholera", 
  "Typhoid",
  "Hepatitis A",
  "Dysentery",
  "Other",
];

export default function DiseaseReportForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [location, setLocation] = useState("");
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const form = useForm<z.infer<typeof diseaseReportSchema>>({
    resolver: zodResolver(diseaseReportSchema),
    defaultValues: {
      diseaseType: "",
      symptoms: [],
      dateOfOnset: "",
    },
  });

  const reportMutation = useMutation({
    mutationFn: async (data: z.infer<typeof diseaseReportSchema>) => {
      const reportData = {
        ...data,
        dateOfOnset: new Date(data.dateOfOnset).toISOString(),
      };
      return await apiRequest("POST", "/api/disease-reports", reportData);
    },
    onSuccess: () => {
      toast({
        title: "Report Submitted",
        description: "Your disease report has been submitted successfully.",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/disease-reports"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Submission Failed",
        description: "Failed to submit disease report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const detectLocation = async () => {
    setIsDetectingLocation(true);
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            try {
              const response = await apiRequest("POST", "/api/location/geocode", {
                lat: latitude,
                lng: longitude,
              });
              const data = await response.json();
              setLocation(data.locationName);
            } catch (error) {
              console.error("Geocoding failed:", error);
              setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
            } finally {
              setIsDetectingLocation(false);
            }
          },
          (error) => {
            console.error("Geolocation failed:", error);
            toast({
              title: "Location Detection Failed",
              description: "Unable to detect your location. Please enter manually.",
              variant: "destructive",
            });
            setIsDetectingLocation(false);
          }
        );
      } else {
        toast({
          title: "Geolocation Not Supported",
          description: "Your browser doesn't support geolocation.",
          variant: "destructive",
        });
        setIsDetectingLocation(false);
      }
    } catch (error) {
      setIsDetectingLocation(false);
    }
  };

  const onSubmit = (data: z.infer<typeof diseaseReportSchema>) => {
    reportMutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-file-medical text-white"></i>
          </div>
          <span>Report Disease Symptoms</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                <Input 
                  value={(user as any)?.firstName ? `${(user as any).firstName} ${(user as any).lastName || ''}`.trim() : (user as any)?.email || ""}
                  disabled
                  data-testid="input-full-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Age</label>
                <Input 
                  type="number" 
                  value={(user as any)?.age || ""}
                  disabled
                  placeholder="Update in profile"
                  data-testid="input-age"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Gender</label>
                <Input 
                  value={(user as any)?.gender || ""}
                  disabled
                  placeholder="Update in profile"
                  data-testid="input-gender"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
                <Input 
                  value={(user as any)?.phone || ""}
                  disabled
                  placeholder="Update in profile"
                  data-testid="input-phone"
                />
              </div>
            </div>

            {/* Disease Information */}
            <div className="border-t border-border pt-6">
              <h3 className="text-lg font-medium text-foreground mb-4">Disease Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="diseaseType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Disease Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-disease-type">
                            <SelectValue placeholder="Select disease type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {diseaseTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="dateOfOnset"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Onset</FormLabel>
                      <FormControl>
                        <Input 
                          type="date" 
                          {...field} 
                          data-testid="input-date-onset"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="symptoms"
                render={() => (
                  <FormItem className="mt-4">
                    <FormLabel>Symptoms</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {symptoms.map((symptom) => (
                        <FormField
                          key={symptom}
                          control={form.control}
                          name="symptoms"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={symptom}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(symptom)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...field.value, symptom])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== symptom
                                            )
                                          )
                                    }}
                                    data-testid={`checkbox-symptom-${symptom.toLowerCase().replace(/\s+/g, '-')}`}
                                  />
                                </FormControl>
                                <FormLabel className="text-sm font-normal">
                                  {symptom}
                                </FormLabel>
                              </FormItem>
                            )
                          }}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Location and ID Proof */}
            <div className="border-t border-border pt-6">
              <h3 className="text-lg font-medium text-foreground mb-4">Location & Verification</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Location</label>
                  <div className="flex space-x-2">
                    <Input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Auto-detected location"
                      className="flex-1"
                      data-testid="input-location"
                    />
                    <Button 
                      type="button" 
                      variant="secondary" 
                      onClick={detectLocation}
                      disabled={isDetectingLocation}
                      data-testid="button-detect-location"
                    >
                      {isDetectingLocation ? (
                        <i className="fas fa-spinner fa-spin"></i>
                      ) : (
                        <i className="fas fa-location-arrow"></i>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Click to auto-detect current location</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Government ID Proof</label>
                  <FileUpload />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="border-t border-border pt-6">
              <Button 
                type="submit" 
                className="w-full" 
                disabled={reportMutation.isPending}
                data-testid="button-submit-report"
              >
                {reportMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane mr-2"></i>
                    Submit Disease Report
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
