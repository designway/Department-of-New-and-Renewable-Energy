"use client";
import { useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { checklist, dateInGoa, type CheckAnswer, type Inspection, type Photo, type Report } from "@/lib/field-work";
import { PhotoCard } from "./inspection-detail";

const MAX_PHOTOS = 4;
const answers: CheckAnswer[] = ["Yes", "No", "Not applicable"];
const scores = ["Poor", "Below average", "Acceptable", "Good", "Very good"];

/** Current position, or nothing when the device or the user refuses. */
const getPosition = () =>
  new Promise<GeolocationCoordinates | undefined>((resolve) => {
    if (!navigator.geolocation) return resolve(undefined);
    // The browser limit starts only after the user answers the permission question. This limit also covers no answer.
    setTimeout(() => resolve(undefined), 15_000);
    navigator.geolocation.getCurrentPosition((p) => resolve(p.coords), () => resolve(undefined), {
      enableHighAccuracy: true,
      timeout: 10_000,
      maximumAge: 60_000,
    });
  });

// ponytail: a small copy goes into browser storage. The live system uploads the original file for a virus scan.
async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.6);
}

export function ReportForm({ inspection: x, onSend }: { inspection: Inspection; onSend: (r: Report) => void }) {
  const old = x.report;
  const [photos, setPhotos] = useState<Photo[]>(old?.photos ?? []);
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const addPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const files = [...(input.files ?? [])];
    if (files.length === 0) return;
    setBusy(true);
    const place = await getPosition();
    const results = await Promise.allSettled(
      files.map(async (file) => ({
        name: file.name,
        takenAt: new Date(file.lastModified).toISOString(),
        src: await shrink(file),
        lat: place?.latitude,
        lng: place?.longitude,
        accuracy: place?.accuracy,
      }))
    );
    const added = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    const problems = [];
    if (added.length < files.length) problems.push("The browser cannot read one or more files. Use a JPG or PNG photograph.");
    if (photos.length + added.length > MAX_PHOTOS) problems.push(`You can add ${MAX_PHOTOS} photographs. The form did not add the others.`);
    if (added.length && !place) problems.push("The device did not give a location. Allow location access and add the photograph again.");
    setPhotos((p) => [...p, ...added].slice(0, MAX_PHOTOS));
    setPhotoError(problems.join(" "));
    setBusy(false);
    input.value = "";
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (photos.length === 0) {
      setPhotoError("Add at least one photograph of the site.");
      document.getElementById("photos")?.focus();
      return;
    }
    const data = new FormData(e.currentTarget);
    onSend({
      visitedOn: String(data.get("visitedOn")),
      capacity: String(data.get("capacity")).trim(),
      checks: Object.fromEntries(checklist.map((c, i) => [c, data.get(`check-${i}`) as CheckAnswer])),
      score: Number(data.get("score")),
      remarks: String(data.get("remarks")).trim(),
      photos,
    });
    window.scrollTo({ top: 0 });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Inspection report</CardTitle>
        <CardDescription>You can fill in this form on a phone at the site.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="visitedOn">Date of the visit</Label>
              <Input id="visitedOn" name="visitedOn" type="date" required max={dateInGoa(Date.now())} defaultValue={old?.visitedOn ?? dateInGoa(Date.now())} className="mt-1.5 h-12 text-base" />
            </div>
            <div>
              <Label htmlFor="capacity">Capacity on site</Label>
              <Input id="capacity" name="capacity" required maxLength={60} defaultValue={old?.capacity} aria-describedby="capacity-help" className="mt-1.5 h-12 text-base" />
              <p id="capacity-help" className="text-xs text-muted-foreground mt-1.5">In the application: {x.capacity}</p>
            </div>
          </div>

          {checklist.map((c, i) => (
            <Choice key={c} legend={c} name={`check-${i}`} options={answers.map((a) => ({ value: a, label: a }))} selected={old?.checks[c]} />
          ))}

          <div>
            <Label htmlFor="photos">Photographs with location (1 to {MAX_PHOTOS})</Label>
            <p id="photos-help" className="text-xs text-muted-foreground mt-1 mb-2">
              The browser asks for the location of your device when you add a photograph. DNRE uses it to confirm that you visited the site.
              Take the photograph at the site.
            </p>
            <div className="relative">
              <Camera className="h-5 w-5 absolute left-3 top-3.5 text-muted-foreground pointer-events-none" />
              <Input
                id="photos"
                type="file"
                accept="image/*"
                capture="environment"
                multiple
                disabled={busy || photos.length >= MAX_PHOTOS}
                aria-describedby="photos-help photos-status"
                onChange={addPhotos}
                className="h-12 pl-11 pt-3"
              />
            </div>
            <p id="photos-status" role="status" className={`text-sm mt-1.5 ${photoError ? "text-destructive" : "text-muted-foreground"}`}>
              {busy ? "Reading the photograph and the location…" : photoError}
            </p>
            {photos.length > 0 && (
              <ul className="grid sm:grid-cols-2 gap-4 mt-3">
                {photos.map((p, i) => (
                  <li key={p.takenAt + i} className="relative">
                    <PhotoCard photo={p} />
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="absolute top-2 right-2"
                      aria-label={`Remove photograph ${i + 1}`}
                      onClick={() => setPhotos((all) => all.filter((_, n) => n !== i))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Choice
            legend="Quality of the installation"
            name="score"
            options={scores.map((label, i) => ({ value: String(i + 1), label: `${i + 1} ${label}` }))}
            selected={old && String(old.score)}
          />

          <div>
            <Label htmlFor="remarks">Remarks</Label>
            <Textarea id="remarks" name="remarks" rows={4} maxLength={2000} defaultValue={old?.remarks} aria-describedby="remarks-help" className="mt-1.5 text-base" />
            <p id="remarks-help" className="text-xs text-muted-foreground mt-1.5">Necessary if one of your answers is “No”.</p>
          </div>

          <Button type="submit" size="lg" disabled={busy} className="w-full sm:w-auto">Send report</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Choice({ legend, name, options, selected }: { legend: string; name: string; options: { value: string; label: string }[]; selected?: string }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium mb-2">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex items-center gap-2 min-h-12 px-4 rounded-md border text-sm cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <input type="radio" name={name} value={o.value} required defaultChecked={selected === o.value} className="h-4 w-4 accent-primary" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
