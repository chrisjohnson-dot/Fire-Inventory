"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { importCsv, type ImportResult } from "@/app/actions/import";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function CsvImporter() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ImportResult | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      toast.error("Pick a CSV file first");
      return;
    }
    startTransition(async () => {
      try {
        const text = await file.text();
        const r = await importCsv(text);
        setResult(r);
        toast.success(`Imported · ${r.created} new, ${r.updated} updated, ${r.skipped} skipped`);
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Import failed");
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Upload CSV</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block text-sm file:mr-3 file:rounded-md file:border file:bg-background file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-accent"
          />
          <Button type="submit" disabled={pending || !file}>
            {pending ? "Importing..." : "Import"}
          </Button>

          {result && (
            <Alert>
              <AlertDescription>
                <p className="font-medium">
                  {result.created} created · {result.updated} updated · {result.skipped} skipped
                </p>
                {result.errors.length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm">
                      {result.errors.length} error{result.errors.length === 1 ? "" : "s"}
                    </summary>
                    <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
                      {result.errors.slice(0, 20).map((err, i) => (
                        <li key={i}>
                          Row {err.row}: {err.message}
                        </li>
                      ))}
                      {result.errors.length > 20 && (
                        <li>...and {result.errors.length - 20} more</li>
                      )}
                    </ul>
                  </details>
                )}
              </AlertDescription>
            </Alert>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
