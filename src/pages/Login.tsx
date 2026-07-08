import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useEffect } from "react";

export default function Login() {
  const loginUrl = getLoginUrl();

  useEffect(() => {
    // Redirect to login
    window.location.href = loginUrl;
  }, [loginUrl]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-foreground mb-4">GrowthLab Command Center</h1>
        <p className="text-muted-foreground mb-8">Redirecting to login...</p>
        <Button onClick={() => (window.location.href = loginUrl)}>
          Click here if not redirected
        </Button>
      </div>
    </div>
  );
}
