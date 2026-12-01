import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";

/**
 * /login — minimal placeholder registered so the 401 redirect from
 * configureHttp's onUnauthorized lands on a real route instead of NotFound.
 * The full session flow ships with the backend auth patch; until then this
 * explains the state and forwards to the originally requested path.
 */

/** Allow only a same-origin absolute path — never an open redirect. */
function safeNext(): string {
  const raw = new URLSearchParams(window.location.search).get("next");
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
}

export default function LoginPage() {
  const next = safeNext();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">
              Sign-in required — साइन-इन आवश्यक
            </h1>
          </div>
          <p className="text-sm text-gray-600">
            Your session is missing or has expired. Sign in again to continue
            where you left off.
          </p>
          <p className="text-sm text-gray-600">
            आपका सत्र अनुपलब्ध है या समाप्त हो गया है। जहाँ से रुके थे वहीं जारी
            रखने के लिए पुनः साइन-इन करें।
          </p>
          <Button className="w-full" onClick={() => window.location.assign(next)}>
            Continue — जारी रखें
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
