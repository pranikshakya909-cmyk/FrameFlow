const styles = {
  error: "border-danger/40 bg-danger/10 text-danger",
  success: "border-success/40 bg-success/10 text-success",
  info: "border-gold-400/40 bg-gold-400/10 text-gold-400",
};

export default function Alert({ type = "info", children }) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-3 text-sm ${styles[type]}`}
    >
      {children}
    </div>
  );
}
