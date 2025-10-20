import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, MapPin, Ruler } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Farm {
  id: string;
  name: string;
  location: string;
  size_hectares: number;
}

interface FarmsListProps {
  farms: Farm[];
  onUpdate: () => void;
  userId: string;
}

const FarmsList = ({ farms, onUpdate, userId }: FarmsListProps) => {
  const { toast } = useToast();
  const [showAddFarm, setShowAddFarm] = useState(false);
  const [newFarm, setNewFarm] = useState({
    name: "",
    location: "",
    size_hectares: ""
  });
  const [loading, setLoading] = useState(false);

  const handleAddFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from("farms").insert({
        farmer_id: userId,
        name: newFarm.name,
        location: newFarm.location,
        size_hectares: parseFloat(newFarm.size_hectares)
      });

      if (error) throw error;

      toast({
        title: "Farm added!",
        description: "Your farm has been registered successfully.",
      });
      
      setNewFarm({ name: "", location: "", size_hectares: "" });
      setShowAddFarm(false);
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (farms.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">No farms registered yet</p>
        <Button onClick={() => setShowAddFarm(true)} className="bg-primary hover:bg-primary-hover text-primary-foreground gap-2">
          <Plus className="h-4 w-4" />
          Add Your First Farm
        </Button>
        
        <Dialog open={showAddFarm} onOpenChange={setShowAddFarm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Farm</DialogTitle>
              <DialogDescription>Register a farm to start tracking sustainability metrics</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddFarm} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="farmName">Farm Name</Label>
                <Input
                  id="farmName"
                  value={newFarm.name}
                  onChange={(e) => setNewFarm({ ...newFarm, name: e.target.value })}
                  required
                  placeholder="e.g., Green Valley Farm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newFarm.location}
                  onChange={(e) => setNewFarm({ ...newFarm, location: e.target.value })}
                  required
                  placeholder="e.g., California, USA"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="size">Size (hectares)</Label>
                <Input
                  id="size"
                  type="number"
                  step="0.01"
                  value={newFarm.size_hectares}
                  onChange={(e) => setNewFarm({ ...newFarm, size_hectares: e.target.value })}
                  required
                  placeholder="e.g., 50.5"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-hover text-primary-foreground">
                {loading ? "Adding..." : "Add Farm"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end mb-4">
        <Button onClick={() => setShowAddFarm(true)} variant="outline" className="gap-2">
          <Plus className="h-4 w-4" />
          Add Farm
        </Button>
      </div>

      <div className="grid gap-4">
        {farms.map((farm) => (
          <div key={farm.id} className="border border-border rounded-lg p-4 hover:shadow-soft transition-smooth">
            <h3 className="font-semibold text-lg text-foreground mb-2">{farm.name}</h3>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {farm.location}
              </div>
              <div className="flex items-center gap-1">
                <Ruler className="h-4 w-4" />
                {farm.size_hectares} ha
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showAddFarm} onOpenChange={setShowAddFarm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Farm</DialogTitle>
            <DialogDescription>Register a farm to start tracking sustainability metrics</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddFarm} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="farmName">Farm Name</Label>
              <Input
                id="farmName"
                value={newFarm.name}
                onChange={(e) => setNewFarm({ ...newFarm, name: e.target.value })}
                required
                placeholder="e.g., Green Valley Farm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={newFarm.location}
                onChange={(e) => setNewFarm({ ...newFarm, location: e.target.value })}
                required
                placeholder="e.g., California, USA"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="size">Size (hectares)</Label>
              <Input
                id="size"
                type="number"
                step="0.01"
                value={newFarm.size_hectares}
                onChange={(e) => setNewFarm({ ...newFarm, size_hectares: e.target.value })}
                required
                placeholder="e.g., 50.5"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-hover text-primary-foreground">
              {loading ? "Adding..." : "Add Farm"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FarmsList;
