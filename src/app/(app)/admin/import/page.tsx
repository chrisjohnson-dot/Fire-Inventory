import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CsvImporter } from "@/components/csv-importer";

export const dynamic = "force-dynamic";

const TEMPLATE = `sku,name,description,unit,quantity,minQuantity,expiryDate,category,location
MED-100,Sample Bandage,4x4 sterile gauze,each,24,12,2027-06-30,Medical Supplies,Engine 1
PPE-100,Sample Helmet,Structural firefighting helmet,each,4,2,,PPE,PPE Room`;

export default async function ImportPage() {
  const session = await auth();
  if (session?.user?.role !== "admin") redirect("/");

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">CSV Import</h1>
        <p className="text-sm text-muted-foreground">
          Upload your spreadsheet to bulk-load items. Existing SKUs are updated.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Expected columns</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-3">
          <p>
            <code>sku</code>, <code>name</code>, <code>description</code>, <code>unit</code>,{" "}
            <code>quantity</code>, <code>minQuantity</code>, <code>expiryDate</code> (YYYY-MM-DD),{" "}
            <code>category</code>, <code>location</code>
          </p>
          <p className="text-muted-foreground">
            <code>sku</code> and <code>name</code> are required. Categories and locations are
            created automatically if they don&apos;t exist.
          </p>
          <pre className="rounded-md bg-muted p-3 text-xs overflow-x-auto">{TEMPLATE}</pre>
        </CardContent>
      </Card>

      <CsvImporter />
    </div>
  );
}
