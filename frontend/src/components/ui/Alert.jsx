const styles = {
  error: "border-bad bg-bad/10 text-bad",
  success: "border-ok bg-ok/10 text-ok",
  info: "border-ink bg-tape/40 text-ink",
};

export default function Alert({ type = "info", children }) {
  return (
    <div role={type === "error" ? "alert" : "status"} className={`border-l-4 px-4 py-3 text-sm font-medium ${styles[type]}`}>
      {children}
    </div>
  );
}
