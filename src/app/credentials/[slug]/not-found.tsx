import { SiteBackBar } from "@/components/layout/SiteBackBar";

export default function CredentialNotFound() {
  return (
    <div className="min-h-screen bg-transparent text-foreground selection:bg-primary/20 flex flex-col justify-between">
      <main className="max-w-[720px] mx-auto px-4 sm:px-6 md:px-8 pt-28 sm:pt-32 pb-24 text-center w-full">
        <div className="border border-border/80 rounded-2xl p-10 sm:p-14 bg-card/70 backdrop-blur-md max-w-lg mx-auto">
          <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">
            404 / NOT FOUND
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif text-foreground mb-3">
            Credential not found
          </h1>
          <p className="text-xs font-mono text-muted-foreground mb-8 leading-relaxed">
            The requested certification record does not exist.
          </p>
          <div className="flex justify-center">
            <SiteBackBar
              href="/credentials"
              label="Back to Credentials"
              className="pt-0 sm:pt-0"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
