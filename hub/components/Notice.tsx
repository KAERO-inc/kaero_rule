export function Notice({ tone, children }: { tone: "danger" | "pending" | "success" | "info"; children: React.ReactNode }) {
  return (
    <div className={`notice notice-${tone}`} role={tone === "danger" ? "alert" : "status"}>
      {children}
    </div>
  );
}
