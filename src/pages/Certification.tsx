import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Leaf, MapPin, Calendar, CheckCircle2, ShieldCheck, ArrowLeft } from "lucide-react";
import { format } from "date-fns";

const Certification = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCertification = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      // Fetch only from certifications table to respect RLS policies
      // Only active certifications are publicly accessible
      const { data: certData, error } = await supabase
        .from("certifications")
        .select(`
          id,
          qr_code_url,
          is_active,
          issued_at,
          nft_token_id,
          public_url,
          submission:submissions(
            id,
            submission_date,
            pesticide_use_kg_ha,
            water_saved_liters,
            carbon_offset_tons,
            farm:farms(name, location)
          )
        `)
        .eq("submission_id", id)
        .eq("is_active", true)
        .maybeSingle();

      if (error) {
        console.error("Error:", error);
      } else if (certData) {
        // Reshape data to match previous structure
        setData({
          ...certData.submission,
          certifications: [certData]
        });
      }
      setLoading(false);
    };

    fetchCertification();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Leaf className="h-12 w-12 text-primary animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Certification Not Found</h1>
          <p className="text-muted-foreground mb-4">This certification does not exist or has been removed.</p>
          <Button onClick={() => navigate("/")} className="bg-primary hover:bg-primary-hover text-primary-foreground">
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  const certification = data.certifications[0];

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-12">
        <Button variant="ghost" onClick={() => navigate("/")} className="mb-6 gap-2 text-primary-foreground hover:bg-primary-foreground/10">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Button>

        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <ShieldCheck className="h-16 w-16 text-accent" />
            </div>
            <h1 className="text-4xl font-bold text-primary-foreground mb-2">Sustainability Certification</h1>
            <p className="text-primary-foreground/80">Verified on Hedera Hashgraph</p>
          </div>

          {/* Main Certification Card */}
          <Card className="shadow-strong mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl">{data.farm.name}</CardTitle>
                {certification?.is_active && (
                  <Badge className="bg-accent text-accent-foreground">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Farm Info */}
              <div className="flex flex-wrap gap-4 text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {data.farm.location}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(data.submission_date), "MMMM dd, yyyy")}
                </div>
              </div>

              {/* Metrics */}
              <div className="grid md:grid-cols-3 gap-6 pt-4 border-t border-border">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-1">
                    {data.pesticide_use_kg_ha}
                  </div>
                  <p className="text-sm text-muted-foreground">Pesticide Use (kg/ha)</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-1">
                    {data.water_saved_liters.toLocaleString()}
                  </div>
                  <p className="text-sm text-muted-foreground">Water Saved (liters)</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-accent mb-1">
                    {data.carbon_offset_tons}
                  </div>
                  <p className="text-sm text-muted-foreground">Carbon Offset (tons CO₂)</p>
                </div>
              </div>

              {/* Blockchain Info */}
              {certification && (
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <h3 className="font-semibold text-foreground mb-2">Blockchain Verification</h3>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Certification ID: {data.id}</p>
                    <p>Issued: {format(new Date(certification.issued_at), "PPpp")}</p>
                    {certification.nft_token_id && (
                      <p>NFT Token: {certification.nft_token_id}</p>
                    )}
                    <p className="pt-2 text-xs">
                      This record is immutably stored on Hedera Hashgraph, ensuring permanent transparency and authenticity.
                    </p>
                  </div>
                </div>
              )}

              {/* QR Code */}
              {certification?.qr_code_url && (
                <div className="text-center pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-3">Share this certification</p>
                  <img
                    src={certification.qr_code_url}
                    alt="QR Code"
                    className="mx-auto w-32 h-32"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Evidence removed for security - only available to authenticated farmers */}
        </div>
      </div>
    </div>
  );
};

export default Certification;
