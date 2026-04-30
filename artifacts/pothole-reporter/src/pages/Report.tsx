import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useUpload } from "@workspace/object-storage-web";
import { useCreateReport } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPicker } from "@/components/MapPicker";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Camera,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  Locate,
  X,
} from "lucide-react";

export default function Report() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { uploadFile, isUploading, progress } = useUpload();
  const createReport = useCreateReport();

  const [imageObjectPath, setImageObjectPath] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number | null; lng: number | null }>({
    lat: null,
    lng: null,
  });
  const [description, setDescription] = useState("");
  const [locating, setLocating] = useState(false);

  // Auto-request location once on mount.
  useEffect(() => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
      },
      () => {
        setCoords({ lat: 37.7749, lng: -122.4194 });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagePreview(URL.createObjectURL(file));

    const result = await uploadFile(file);
    if (result) {
      setImageObjectPath(result.objectPath);
      toast({ title: "Photo uploaded", description: "Ready to submit." });
    } else {
      toast({
        title: "Upload failed",
        description: "Please try a different photo.",
        variant: "destructive",
      });
    }
  };

  const requestGps = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
        toast({ title: "Location updated" });
      },
      () => {
        setLocating(false);
        toast({
          title: "Couldn't get location",
          description: "Drop the pin manually on the map.",
          variant: "destructive",
        });
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const submit = async () => {
    if (!imageObjectPath) {
      toast({ title: "Add a photo first", variant: "destructive" });
      return;
    }
    if (coords.lat == null || coords.lng == null) {
      toast({ title: "Set the location", variant: "destructive" });
      return;
    }
    try {
      const report = await createReport.mutateAsync({
        data: {
          imageUrl: imageObjectPath,
          latitude: coords.lat,
          longitude: coords.lng,
          description: description.trim() || undefined,
        },
      });
      toast({
        title: report.aiDetected ? "Report verified!" : "Report submitted",
        description: report.aiDetected
          ? `AI confirmed pothole (${Math.round(report.aiConfidence * 100)}% confidence).`
          : "An admin will review your submission.",
      });
      setLocation("/dashboard");
    } catch (err) {
      toast({
        title: "Couldn't submit report",
        description: err instanceof Error ? err.message : "Try again.",
        variant: "destructive",
      });
    }
  };

  const canSubmit =
    !!imageObjectPath &&
    coords.lat != null &&
    coords.lng != null &&
    !createReport.isPending;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Report a pothole
        </h1>
        <p className="text-sm text-muted-foreground">
          Add a photo and pin the location. AI will verify it instantly.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Camera className="h-4 w-4 text-primary" /> Photo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {imagePreview ? (
            <div className="relative">
              <img
                src={imagePreview}
                alt="preview"
                className="h-64 w-full rounded-md border border-border object-cover"
                data-testid="img-preview"
              />
              <button
                type="button"
                onClick={() => {
                  setImagePreview(null);
                  setImageObjectPath(null);
                }}
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
                aria-label="Remove photo"
                data-testid="button-clear-photo"
              >
                <X className="h-4 w-4" />
              </button>
              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/40 text-white">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Uploading {progress}%
                </div>
              )}
            </div>
          ) : (
            <label
              className="flex h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-border bg-muted/40 px-4 text-center transition-colors hover:bg-muted"
              data-testid="dropzone-photo"
            >
              <Camera className="h-8 w-8 text-primary" />
              <p className="text-sm font-medium">Tap to take or upload a photo</p>
              <p className="text-xs text-muted-foreground">
                JPG or PNG, up to 10 MB
              </p>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFile}
                className="hidden"
                data-testid="input-photo"
              />
            </label>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <MapPin className="h-4 w-4 text-primary" /> Location
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={requestGps}
            disabled={locating}
            data-testid="button-locate-me"
          >
            {locating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Locate className="mr-2 h-4 w-4" />
            )}
            Use my location
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          <MapPicker
            latitude={coords.lat}
            longitude={coords.lng}
            onChange={(lat, lng) => setCoords({ lat, lng })}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="lat" className="text-xs uppercase tracking-wide">
                Latitude
              </Label>
              <Input
                id="lat"
                value={coords.lat?.toFixed(6) ?? ""}
                onChange={(e) =>
                  setCoords((c) => ({ ...c, lat: Number(e.target.value) || null }))
                }
                data-testid="input-latitude"
              />
            </div>
            <div>
              <Label htmlFor="lng" className="text-xs uppercase tracking-wide">
                Longitude
              </Label>
              <Input
                id="lng"
                value={coords.lng?.toFixed(6) ?? ""}
                onChange={(e) =>
                  setCoords((c) => ({ ...c, lng: Number(e.target.value) || null }))
                }
                data-testid="input-longitude"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Description (optional)</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="e.g. Large pothole on the right lane near the crosswalk."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            data-testid="input-description"
          />
        </CardContent>
      </Card>

      <div className="flex items-center justify-between rounded-md border border-border bg-accent/30 p-3 text-sm">
        <span className="inline-flex items-center gap-2 text-accent-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          When you submit, AI scans the photo for road damage.
        </span>
        <StatusBadge status="Uploaded" />
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          onClick={() => setLocation("/dashboard")}
          data-testid="button-cancel"
        >
          Cancel
        </Button>
        <Button
          onClick={submit}
          disabled={!canSubmit}
          size="lg"
          data-testid="button-submit-report"
        >
          {createReport.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Send className="mr-2 h-4 w-4" />
          )}
          Submit report
        </Button>
      </div>
    </div>
  );
}
