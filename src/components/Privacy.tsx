import { RemovalForm, Shell, useSettings, useTitle } from "@/starter";

export default function Privacy() {
  const { settings } = useSettings();
  useTitle("Privacy");
  return (
    <Shell>
      <div className="st-head">
        <h1>Privacy</h1>
        <p>We store your email address, a one-way hash of your password, and the recipes you save. Only you can see your recipes. We count visits without identifying anyone, and we don't sell or share your information.</p>
        <p className="st-muted">To have everything deleted, enter your email. We'll do it within {settings.removal_days} days.</p>
      </div>
      <div style={{ maxWidth: 440 }}><RemovalForm /></div>
    </Shell>
  );
}
