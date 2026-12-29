import { Link } from "react-router-dom";
import { useBase } from "../context.jsx";

// Placeholder for routes whose screens are not built yet.
export default function ComingSoon({ title = "Page" }) {
  const base = useBase();
  return (
    <div className="sa-soon">
      <h1>{title}</h1>
      <p>This section is under development and will be available soon.</p>
      <Link className="sa-btn sa-btn-outline" to={`${base}/tenants`}>Back to Tenants</Link>
    </div>
  );
}
