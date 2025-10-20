import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Upload } from "lucide-react";

interface SubmissionFormProps {
  userId: string;
  farms: any[];
  onClose: () => void;
  onSuccess: () => void;
}

const SubmissionForm = ({ userId, farms, onClose, onSuccess }: SubmissionFormProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    farmId: "",
    pesticideUse: "",
    waterSaved: "",
    carbonOffset: ""
  });
  const [files, setFiles] = useState<FileList | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.farmId) {
      toast({
        title: "Validation Error",
        description: "Please select a farm",
        variant: "destructive",
      });
      return;
    }

    const pesticideUse = parseFloat(formData.pesticideUse);
    const waterSaved = parseFloat(formData.waterSaved);
    const carbonOffset = parseFloat(formData.carbonOffset);

    // Validate numeric values
    if (isNaN(pesticideUse) || pesticideUse < 0 || pesticideUse > 999999.99) {
      toast({
        title: "Validation Error",
        description: "Pesticide use must be between 0 and 999,999.99 kg/ha",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(waterSaved) || waterSaved < 0 || waterSaved > 999999999.99) {
      toast({
        title: "Validation Error",
        description: "Water saved must be between 0 and 999,999,999.99 liters",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(carbonOffset) || carbonOffset < 0 || carbonOffset > 999999.99) {
      toast({
        title: "Validation Error",
        description: "Carbon offset must be between 0 and 999,999.99 tons",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Create submission
      const { data: submission, error: submissionError } = await supabase
        .from("submissions")
        .insert({
          farm_id: formData.farmId,
          farmer_id: userId,
          pesticide_use_kg_ha: pesticideUse,
          water_saved_liters: waterSaved,
          carbon_offset_tons: carbonOffset,
          validation_status: "pending"
        })
        .select()
        .single();

      if (submissionError) {
        console.error("Submission error:", submissionError);
        throw new Error(submissionError.message || "Failed to create submission");
      }

      if (!submission) {
        throw new Error("No submission data returned");
      }

      // Upload evidence files if any
      if (files && files.length > 0) {
        const uploadPromises = [];
        
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          
          // Validate file size (max 10MB)
          if (file.size > 10 * 1024 * 1024) {
            toast({
              title: "File Too Large",
              description: `${file.name} exceeds 10MB limit`,
              variant: "destructive",
            });
            continue;
          }

          const fileExt = file.name.split('.').pop();
          const fileName = `${submission.id}_${Date.now()}_${i}.${fileExt}`;
          
          uploadPromises.push(
            supabase.storage
              .from("evidence-files")
              .upload(fileName, file)
              .then(async ({ error: uploadError, data }) => {
                if (uploadError) {
                  console.error("Upload error:", uploadError);
                  throw new Error(`Failed to upload ${file.name}: ${uploadError.message}`);
                }

                // Store just the file path - signed URLs will be generated on demand when viewing
                return supabase.from("evidence").insert({
                  submission_id: submission.id,
                  file_name: file.name,
                  file_url: fileName, // Store path, not public URL
                  file_type: file.type
                });
              })
          );
        }

        try {
          await Promise.all(uploadPromises);
        } catch (uploadErr: any) {
          console.error("Evidence upload error:", uploadErr);
          toast({
            title: "Upload Warning",
            description: "Some files failed to upload but submission was created",
            variant: "destructive",
          });
        }
      }

      // Create certification with QR code
      const publicUrl = `${window.location.origin}/certification/${submission.id}`;
      
      const { error: certError } = await supabase
        .from("certifications")
        .insert({
          submission_id: submission.id,
          farm_id: formData.farmId,
          public_url: publicUrl,
          qr_code_url: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(publicUrl)}`,
          is_active: false // Will be activated after Hedera verification
        });

      if (certError) {
        console.error("Certification error:", certError);
        throw new Error(`Failed to create certification: ${certError.message}`);
      }

      // Submit to Hedera for blockchain verification and NFT minting
      try {
        const { error: hederaError } = await supabase.functions.invoke('hedera-submit', {
          body: { submissionId: submission.id }
        });

        if (hederaError) {
          console.error('Hedera submission error:', hederaError);
          toast({
            title: "Partial Success",
            description: "Data saved but blockchain verification pending. Your certification will be activated shortly.",
          });
          onSuccess();
          return;
        }
      } catch (hederaErr: any) {
        console.error('Hedera invocation error:', hederaErr);
        toast({
          title: "Partial Success",
          description: "Data saved. Blockchain verification will process in background.",
        });
        onSuccess();
        return;
      }

      toast({
        title: "Success!",
        description: "Your sustainability data has been verified on Hedera Hashgraph and certified as an NFT.",
      });

      onSuccess();
    } catch (error: any) {
      console.error("Submission error:", error);
      toast({
        title: "Submission Failed",
        description: error.message || "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submit Sustainability Data</DialogTitle>
          <DialogDescription>
            Record your farm's environmental metrics to generate a verified certification
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="farm">Select Farm</Label>
            <Select value={formData.farmId} onValueChange={(value) => setFormData({ ...formData, farmId: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a farm..." />
              </SelectTrigger>
              <SelectContent>
                {farms.map((farm) => (
                  <SelectItem key={farm.id} value={farm.id}>
                    {farm.name} - {farm.location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="pesticide">Pesticide Use (kg/ha)</Label>
              <Input
                id="pesticide"
                type="number"
                step="0.01"
                min="0"
                max="999999.99"
                value={formData.pesticideUse}
                onChange={(e) => setFormData({ ...formData, pesticideUse: e.target.value })}
                required
                placeholder="e.g., 2.5"
              />
              <p className="text-xs text-muted-foreground">Max: 999,999.99</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="water">Water Saved (liters)</Label>
              <Input
                id="water"
                type="number"
                step="0.01"
                min="0"
                max="999999999.99"
                value={formData.waterSaved}
                onChange={(e) => setFormData({ ...formData, waterSaved: e.target.value })}
                required
                placeholder="e.g., 10000"
              />
              <p className="text-xs text-muted-foreground">Max: 999,999,999.99</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="carbon">Carbon Offset (tons)</Label>
              <Input
                id="carbon"
                type="number"
                step="0.01"
                min="0"
                max="999999.99"
                value={formData.carbonOffset}
                onChange={(e) => setFormData({ ...formData, carbonOffset: e.target.value })}
                required
                placeholder="e.g., 0.5"
              />
              <p className="text-xs text-muted-foreground">Max: 999,999.99</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="evidence">Upload Evidence (optional)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="evidence"
                type="file"
                multiple
                onChange={(e) => setFiles(e.target.files)}
                className="flex-1"
              />
              <Upload className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">
              Upload photos, documents, or other supporting evidence
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-primary hover:bg-primary-hover text-primary-foreground">
              {loading ? "Submitting..." : "Submit Data"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SubmissionForm;
