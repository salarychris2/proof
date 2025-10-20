import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrCode, Search, Camera } from "lucide-react";
import qrIcon from "@/assets/qr-scan-icon.png";
import { QRScanner } from "./QRScanner";

interface ConsumerDashboardProps {
  userId: string;
}

const ConsumerDashboard = ({ userId }: ConsumerDashboardProps) => {
  const [certificationId, setCertificationId] = useState("");
  const [showScanner, setShowScanner] = useState(false);

  const handleSearch = () => {
    if (!certificationId) return;
    
    // Validate certification ID is a valid UUID
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(certificationId.trim())) {
      console.error('Invalid certification ID format');
      return;
    }
    
    window.open(`/certification/${certificationId.trim()}`, "_blank");
  };

  const handleScanSuccess = (decodedText: string) => {
    // Validate QR code input to prevent malicious content
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    
    let certId = decodedText.trim();
    
    // If it's a URL, validate it and extract the ID
    if (decodedText.includes('/certification/')) {
      const urlRegex = /^https?:\/\/[^\/]+\/certification\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
      const match = decodedText.match(urlRegex);
      
      if (!match) {
        console.error('Invalid certification URL format');
        return;
      }
      certId = match[1];
    }
    
    // Validate the certification ID is a valid UUID
    if (!uuidRegex.test(certId)) {
      console.error('Invalid certification ID format');
      return;
    }
    
    setCertificationId(certId);
    setShowScanner(false);
    window.open(`/certification/${certId}`, "_blank");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-foreground mb-2">Consumer Dashboard</h1>
        <p className="text-muted-foreground">Verify sustainable products and view certifications</p>
      </div>

      {/* QR Scanner Card */}
      {showScanner ? (
        <QRScanner 
          onScanSuccess={handleScanSuccess}
          onClose={() => setShowScanner(false)}
        />
      ) : (
        <Card className="shadow-medium bg-gradient-accent">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 text-accent-foreground">
              <QrCode className="h-6 w-6" />
              Scan Product Certification
            </CardTitle>
            <CardDescription className="text-accent-foreground/80">
              Use your device camera or enter certification ID to verify sustainability claims
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center mb-6">
              <img src={qrIcon} alt="QR Scanner" className="w-32 h-32 object-contain" />
            </div>
            
            <Button 
              onClick={() => setShowScanner(true)}
              className="w-full bg-primary hover:bg-primary-hover text-primary-foreground gap-2"
              size="lg"
            >
              <Camera className="h-5 w-5" />
              Open Camera to Scan QR Code
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  Or enter manually
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Enter Certification ID..."
                value={certificationId}
                onChange={(e) => setCertificationId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="bg-card"
              />
              <Button 
                onClick={handleSearch} 
                className="bg-primary hover:bg-primary-hover text-primary-foreground gap-2"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-accent-foreground/70 text-center">
              Scan QR codes on products or manually enter certification IDs
            </p>
          </CardContent>
        </Card>
      )}

      {/* Info Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader>
            <CardTitle>What You Can Verify</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-muted-foreground">
            <p>✓ Pesticide usage levels (kg/hectare)</p>
            <p>✓ Water conservation metrics (liters saved)</p>
            <p>✓ Carbon offset contributions (tons reduced)</p>
            <p>✓ Farm location and certification dates</p>
            <p>✓ Supporting evidence and documentation</p>
          </CardContent>
        </Card>

        <Card className="shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader>
            <CardTitle>Why It Matters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-muted-foreground">
            <p>• Blockchain-verified immutable records</p>
            <p>• Support regenerative farming practices</p>
            <p>• Combat 30% of agriculture's emissions</p>
            <p>• Transparent supply chain visibility</p>
            <p>• Empower smallholder farmers</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ConsumerDashboard;
