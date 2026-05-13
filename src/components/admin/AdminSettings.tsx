import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Save, Building2, Upload, ImageIcon, Trash2 } from "lucide-react";

interface GymSettings {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  logo_url: string;
}

export default function AdminSettings() {
  const [settings, setSettings] = useState<GymSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from("gym_settings").select("*").limit(1).single();
      if (data) setSettings(data as unknown as GymSettings);
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    const { error } = await supabase
      .from("gym_settings")
      .update({
        name: settings.name,
        address: settings.address,
        phone: settings.phone,
        email: settings.email,
        description: settings.description,
        logo_url: settings.logo_url,
      })
      .eq("id", settings.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Settings saved", description: "Gym details updated successfully." });
    }
    setSaving(false);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please upload an image file.", variant: "destructive" });
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `logo-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage.from("gym-assets").upload(path, file, { upsert: true });

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("gym-assets").getPublicUrl(path);
    setSettings((prev) => (prev ? { ...prev, logo_url: urlData.publicUrl } : prev));
    toast({ title: "Logo uploaded", description: "Don't forget to save settings." });
    setUploading(false);
  };

  const removeLogo = () => {
    setSettings((prev) => (prev ? { ...prev, logo_url: "" } : prev));
  };

  if (loading) return <p className="text-muted-foreground">Loading settings...</p>;
  if (!settings) return <p className="text-muted-foreground">No settings found.</p>;

  const update = (field: keyof GymSettings, value: string) =>
    setSettings((prev) => (prev ? { ...prev, [field]: value } : prev));

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-heading font-bold">Gym Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-4xl">
        {/* Logo Card */}
        <Card className="border-border lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-base">
              <ImageIcon className="h-4 w-4 text-primary" /> Gym Logo
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            {settings.logo_url ? (
              <div className="relative group">
                <img
                  src={settings.logo_url}
                  alt="Gym Logo"
                  className="w-32 h-32 object-contain rounded-lg border border-border bg-muted/30 p-2"
                />
                <Button
                  size="icon"
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={removeLogo}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <div className="w-32 h-32 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
                <ImageIcon className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-full"
            >
              <Upload className="mr-2 h-4 w-4" /> {uploading ? "Uploading..." : "Upload Logo"}
            </Button>
          </CardContent>
        </Card>

        {/* Details Card */}
        <Card className="border-border lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading">
              <Building2 className="h-5 w-5 text-primary" /> Gym Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gym-name">Gym Name</Label>
              <Input id="gym-name" value={settings.name} onChange={(e) => update("name", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gym-address">Address</Label>
              <Input id="gym-address" value={settings.address} onChange={(e) => update("address", e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gym-phone">Phone</Label>
                <Input id="gym-phone" value={settings.phone} onChange={(e) => update("phone", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gym-email">Email</Label>
                <Input id="gym-email" type="email" value={settings.email} onChange={(e) => update("email", e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="gym-desc">Description</Label>
              <Textarea id="gym-desc" value={settings.description} onChange={(e) => update("description", e.target.value)} rows={3} />
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
              <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
