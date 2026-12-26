// Page width. Grows with the screen instead of staying in a narrow box.
export default function Shell({ className = "", as: Tag = "div", children }) {
  return <Tag className={`shell ${className}`}>{children}</Tag>;
}
