import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Sprout, BarChart3, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import SubmissionForm from "./SubmissionForm";
import FarmsList from "./FarmsList";
import SubmissionsList from "./SubmissionsList";
import { AnalyticsDashboard } from "./AnalyticsDashboard";

interface FarmerDashboardProps {
  userId: string;
}

const FarmerDashboard = ({ userId }: FarmerDashboardProps) => {
  const { toast } = useToast();
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [farms, setFarms] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalFarms: 0,
    totalSubmissions: 0,
    activeCertifications: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, [userId]);

  const fetchDashboardData = async () => {
    // Fetch farms
    const { data: farmsData, error: farmsError } = await supabase
      .from("farms")
      .select("*")
      .eq("farmer_id", userId)
      .order("created_at", { ascending: false });

    if (farmsError) {
      toast({
        title: "Error loading farms",
        description: farmsError.message,
        variant: "destructive"
      });
    } else {
      setFarms(farmsData || []);
    }

    // Fetch submissions
    const { data: submissionsData, error: submissionsError } = await supabase
      .from("submissions")
      .select(`
        *,
        farm:farms(name, location),
        certifications(id, qr_code_url, is_active)
      `)
      .eq("farmer_id", userId)
      .order("created_at", { ascending: false });

    if (submissionsError) {
      toast({
        title: "Error loading submissions",
        description: submissionsError.message,
        variant: "destructive"
      });
    } else {
      setSubmissions(submissionsData || []);
    }

    // Calculate stats
    const { count: certsCount } = await supabase
      .from("certifications")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true)
      .in("farm_id", farmsData?.map(f => f.id) || []);

    setStats({
      totalFarms: farmsData?.length || 0,
      totalSubmissions: submissionsData?.length || 0,
      activeCertifications: certsCount || 0
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Farmer Dashboard</h1>
          <p className="text-muted-foreground">Manage your farms and sustainability certifications</p>
        </div>
        <Button 
          onClick={() => setShowSubmissionForm(true)} 
          className="bg-primary hover:bg-primary-hover text-primary-foreground gap-2"
        >
          <Plus className="h-4 w-4" />
          New Submission
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Farms</CardTitle>
            <Sprout className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.totalFarms}</div>
          </CardContent>
        </Card>

        <Card className="shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Submissions</CardTitle>
            <BarChart3 className="h-5 w-5 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-secondary">{stats.totalSubmissions}</div>
          </CardContent>
        </Card>

        <Card className="shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Certifications</CardTitle>
            <TrendingUp className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">{stats.activeCertifications}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different sections */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>Your Farms</CardTitle>
              <CardDescription>Manage your registered farms</CardDescription>
            </CardHeader>
            <CardContent>
              <FarmsList farms={farms} onUpdate={fetchDashboardData} userId={userId} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="submissions" className="space-y-6 mt-6">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>All Submissions</CardTitle>
              <CardDescription>Track your sustainability reports and certifications</CardDescription>
            </CardHeader>
            <CardContent>
              <SubmissionsList submissions={submissions} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6 mt-6">
          <AnalyticsDashboard userId={userId} />
        </TabsContent>
      </Tabs>

      {/* Submission Form Dialog */}
      {showSubmissionForm && (
        <SubmissionForm
          userId={userId}
          farms={farms}
          onClose={() => setShowSubmissionForm(false)}
          onSuccess={() => {
            setShowSubmissionForm(false);
            fetchDashboardData();
          }}
        />
      )}
    </div>
  );
};

export default FarmerDashboard;
