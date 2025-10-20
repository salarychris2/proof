import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { HeroButton } from "@/components/ui/button-variants";
import { Button } from "@/components/ui/button";
import { Leaf, QrCode, ShieldCheck, Sprout } from "lucide-react";
import heroImage from "@/assets/hero-sustainable-farm.jpg";
import qrIcon from "@/assets/qr-scan-icon.png";
import farmerIcon from "@/assets/farmer-submit-icon.png";

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleGetStarted = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      navigate("/auth");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Leaf className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-foreground">GreenProof</span>
          </div>
          <div className="flex gap-3">
            {user ? (
              <Button onClick={() => navigate("/dashboard")} className="bg-primary hover:bg-primary-hover text-primary-foreground">
                Dashboard
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate("/auth")}>
                  Sign In
                </Button>
                <Button onClick={() => navigate("/auth?mode=signup")} className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-90" />
        <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay" style={{ backgroundImage: `url(${heroImage})` }} />
        <div className="relative container mx-auto px-4 py-32 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-primary-foreground mb-6 drop-shadow-lg">
            Verify Sustainability.<br />Build Trust.
          </h1>
          <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto">
            Blockchain-verified certifications for regenerative agriculture. Connecting conscious consumers with sustainable farmers.
          </p>
          <HeroButton onClick={handleGetStarted}>
            Start Certifying Today
          </HeroButton>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16 text-foreground">How GreenProof Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-lg shadow-medium hover:shadow-strong transition-smooth">
              <div className="w-24 h-24 mx-auto mb-6">
                <img src={farmerIcon} alt="Farmer submitting data" className="w-full h-full object-contain" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-center text-foreground">Farmers Submit Data</h3>
              <p className="text-muted-foreground text-center">
                Upload verifiable sustainability metrics: pesticide use, water conservation, carbon offsets, and supporting evidence.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-lg shadow-medium hover:shadow-strong transition-smooth">
              <div className="flex justify-center mb-6">
                <ShieldCheck className="w-24 h-24 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-center text-foreground">Blockchain Verification</h3>
              <p className="text-muted-foreground text-center">
                Data is timestamped on Hedera Hashgraph, creating immutable records. NFT certifications are issued as proof.
              </p>
            </div>
            
            <div className="bg-card p-8 rounded-lg shadow-medium hover:shadow-strong transition-smooth">
              <div className="w-24 h-24 mx-auto mb-6">
                <img src={qrIcon} alt="QR code scanning" className="w-full h-full object-contain" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-center text-foreground">Consumers Scan & Verify</h3>
              <p className="text-muted-foreground text-center">
                QR codes on products link to public certifications. Full transparency builds trust and supports eco-friendly farming.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="py-20 bg-gradient-accent">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-12 text-accent-foreground">Our Environmental Impact</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card/80 backdrop-blur-sm p-8 rounded-lg">
              <div className="text-5xl font-bold text-primary mb-2">30%</div>
              <p className="text-muted-foreground">Agriculture's share of global emissions we're tackling</p>
            </div>
            <div className="bg-card/80 backdrop-blur-sm p-8 rounded-lg">
              <div className="text-5xl font-bold text-primary mb-2">100%</div>
              <p className="text-muted-foreground">Transparent, immutable verification</p>
            </div>
            <div className="bg-card/80 backdrop-blur-sm p-8 rounded-lg">
              <div className="text-5xl font-bold text-primary mb-2">∞</div>
              <p className="text-muted-foreground">Scalable support for farmers worldwide</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-earth">
        <div className="container mx-auto px-4 text-center">
          <Sprout className="w-20 h-20 mx-auto mb-6 text-secondary-foreground" />
          <h2 className="text-4xl font-bold mb-6 text-secondary-foreground">Join the Regenerative Revolution</h2>
          <p className="text-xl text-secondary-foreground/90 mb-8 max-w-2xl mx-auto">
            Whether you're a farmer looking to certify sustainable practices or a consumer seeking verified products, GreenProof connects you to a transparent future.
          </p>
          <HeroButton onClick={handleGetStarted}>
            Get Started Now
          </HeroButton>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 GreenProof. Building trust through transparency.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
