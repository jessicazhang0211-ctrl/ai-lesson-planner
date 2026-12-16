import { useEffect } from "react";

// Teacher and student pages each own global scripts and DOMContentLoaded handlers.
// Give every page a fresh document, keeping queries such as force_password and id.
export default function LegacyPage({ src, title }) {
  const target = src + window.location.search + window.location.hash;
  useEffect(() => {
    window.location.replace(target);
  }, [target]);
  return <a className="workspace-link" href={target}>{title}</a>;
}
