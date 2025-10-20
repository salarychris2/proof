import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, Droplet, Leaf, Calendar } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface AnalyticsDashboardProps {
  userId: string;
}

interface ChartData {
  date: string;
  pesticide: number;
  water: number;
  carbon: number;
}

export const AnalyticsDashboard = ({ userId }: AnalyticsDashboardProps) => {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({
    totalPesticide: 0,
    totalWater: 0,
    totalCarbon: 0,
    avgPesticide: 0,
  });

  useEffect(() => {
    fetchAnalytics();
  }, [userId]);

  const fetchAnalytics = async () => {
    try {
      const { data: submissions, error } = await supabase
        .from("submissions")
        .select("*")
        .eq("farmer_id", userId)
        .order("submission_date", { ascending: true });

      if (error) throw error;

      if (submissions) {
        const formattedData = submissions.map((sub) => ({
          date: new Date(sub.submission_date).toLocaleDateString(),
          pesticide: Number(sub.pesticide_use_kg_ha),
          water: Number(sub.water_saved_liters),
          carbon: Number(sub.carbon_offset_tons),
        }));

        setChartData(formattedData);

        const totalPesticide = submissions.reduce((sum, s) => sum + Number(s.pesticide_use_kg_ha), 0);
        const totalWater = submissions.reduce((sum, s) => sum + Number(s.water_saved_liters), 0);
        const totalCarbon = submissions.reduce((sum, s) => sum + Number(s.carbon_offset_tons), 0);

        setTotals({
          totalPesticide,
          totalWater,
          totalCarbon,
          avgPesticide: submissions.length > 0 ? totalPesticide / submissions.length : 0,
        });
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Sustainability Analytics</h2>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Pesticide Use</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.avgPesticide.toFixed(2)} kg/ha</div>
            <p className="text-xs text-muted-foreground">Per submission</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Water Saved</CardTitle>
            <Droplet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalWater.toLocaleString()} L</div>
            <p className="text-xs text-muted-foreground">Across all submissions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Carbon Offset</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalCarbon.toFixed(2)} tons</div>
            <p className="text-xs text-muted-foreground">CO₂ equivalent</p>
          </CardContent>
        </Card>
      </div>

      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Sustainability Trends
            </CardTitle>
            <CardDescription>Track your environmental impact over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="pesticide" 
                  stroke="hsl(var(--destructive))" 
                  name="Pesticide (kg/ha)"
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="water" 
                  stroke="hsl(var(--primary))" 
                  name="Water Saved (L)"
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="carbon" 
                  stroke="hsl(var(--accent))" 
                  name="Carbon Offset (tons)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
