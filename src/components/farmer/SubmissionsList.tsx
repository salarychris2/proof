import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, QrCode, ExternalLink } from "lucide-react";
import { format } from "date-fns";

interface Submission {
  id: string;
  submission_date: string;
  pesticide_use_kg_ha: number;
  water_saved_liters: number;
  carbon_offset_tons: number;
  validation_status: string;
  farm: {
    name: string;
    location: string;
  };
  certifications: Array<{
    id: string;
    qr_code_url: string;
    is_active: boolean;
  }>;
}

interface SubmissionsListProps {
  submissions: Submission[];
}

const SubmissionsList = ({ submissions }: SubmissionsListProps) => {
  if (submissions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No submissions yet. Create your first sustainability report above.
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-accent text-accent-foreground";
      case "pending":
        return "bg-secondary text-secondary-foreground";
      case "rejected":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-4">
      {submissions.map((submission) => (
        <div key={submission.id} className="border border-border rounded-lg p-4 hover:shadow-soft transition-smooth">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-semibold text-foreground">{submission.farm.name}</h4>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                <MapPin className="h-3 w-3" />
                {submission.farm.location}
              </div>
            </div>
            <Badge className={getStatusColor(submission.validation_status)}>
              {submission.validation_status}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-3 text-sm">
            <div>
              <p className="text-muted-foreground">Pesticide</p>
              <p className="font-semibold text-foreground">{submission.pesticide_use_kg_ha} kg/ha</p>
            </div>
            <div>
              <p className="text-muted-foreground">Water Saved</p>
              <p className="font-semibold text-foreground">{submission.water_saved_liters.toLocaleString()} L</p>
            </div>
            <div>
              <p className="text-muted-foreground">Carbon Offset</p>
              <p className="font-semibold text-foreground">{submission.carbon_offset_tons} tons</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {format(new Date(submission.submission_date), "MMM dd, yyyy")}
            </div>
            
            {submission.certifications[0] && (
              <div className="flex gap-2">
                {submission.certifications[0].qr_code_url && (
                  <a
                    href={submission.certifications[0].qr_code_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" size="sm" className="gap-1">
                      <QrCode className="h-3 w-3" />
                      QR Code
                    </Button>
                  </a>
                )}
                <a
                  href={`/certification/${submission.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm" className="gap-1">
                    <ExternalLink className="h-3 w-3" />
                    View
                  </Button>
                </a>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SubmissionsList;
