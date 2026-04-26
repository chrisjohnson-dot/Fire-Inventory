import Image from "next/image";
import { LoginForm } from "@/components/login-form";

export const metadata = { title: "Sign in — New Tecumseth Fire Rescue Inventory" };

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-3">
          <Image
            src="/logo.png"
            alt="New Tecumseth Fire Rescue"
            width={96}
            height={96}
            priority
          />
          <h1 className="text-xl font-semibold text-center">New Tecumseth Fire Rescue</h1>
          <p className="text-sm text-muted-foreground">Inventory · sign in to continue</p>
        </div>
        <LoginForm />
        <div className="rounded-md border border-dashed bg-background p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Demo accounts</p>
          <p>admin@firedept.local / admin123</p>
          <p>member@firedept.local / member123</p>
        </div>
      </div>
    </div>
  );
}
