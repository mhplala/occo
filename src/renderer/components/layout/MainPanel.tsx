export function MainPanel() {
  return (
    <div className="h-full flex flex-col bg-[var(--background)]">
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-medium text-[var(--foreground)] mb-1">Claude Client</h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            Create a new session or select an existing one to start
          </p>
        </div>
      </div>
    </div>
  );
}
