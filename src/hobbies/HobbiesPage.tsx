import { Navigate, NavLink, useNavigate, useParams } from "react-router-dom";
import { hobbies } from "./index";
import Menu from "../Menu";
import "../App.css";

export default function Hobbies() {
  const navigate = useNavigate();
  const { hobby } = useParams();
  const current = hobbies.find(({ slug }) => slug === hobby);

  if (!current) return <Navigate to={`/hobbies/${hobbies[0].slug}`} replace />;
  const { Page } = current;

  return (
    <>
      {/* hobbies sit under the about section, so "cheok" stays marked */}
      <Menu current="about" onSelect={(section) => navigate("/", { state: { section } })} />
      <div className="hobbies">
        <nav className="hobbiesMenu">
          {hobbies.map(({ slug, label }) => (
            <NavLink key={slug} to={`/hobbies/${slug}`} replace>
              {label}
            </NavLink>
          ))}
        </nav>
        <main key={current.slug} className="hobbiesPage">
          <p className="hobbyTitle">
            {current.label}
            {current.labelZh && (
              <span lang="zh" className="zhAside">
                {current.labelZh}
              </span>
            )}
          </p>
          <Page />
          <p className="kbCommissions" onClick={() => navigate("/", { state: { section: "about" } })}>
            back
          </p>
        </main>
      </div>
    </>
  );
}
