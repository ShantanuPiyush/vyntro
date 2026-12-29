import { Link } from "react-router-dom";
import { useBase } from "../context.jsx";

// Jin pages ka design abhi nahi aaya, unka route khali yahin dikhta hai.
export default function ComingSoon({ title = "Page" }) {
  const base = useBase();
  return (
    <div className="sa-soon">
      <h1>{title}</h1>
      <p>Ye page abhi bana nahi hai. Jald aayega.</p>
      <Link className="sa-btn sa-btn-outline" to={`${base}/tenants`}>Tenants par jao</Link>
    </div>
  );
}
