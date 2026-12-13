import "./App.css";
import { Github, GraduationCap, Linkedin, FileText, Mail } from "lucide-react";
import icon from "/assets/icon.png";
import { Link } from "react-router-dom";

const links = [
  { icon: <Github size={16} />, label: "GitHub", href: "https://github.com/Galaxeo" },
  {
    icon: <GraduationCap size={16} />,
    label: "Scholar",
    href: "https://scholar.google.com/citations?user=hqcUkdkAAAAJ&hl=en",
  },
  { icon: <Linkedin size={16} />, label: "LinkedIn", href: "https://www.linkedin.com/in/jhcheok/" },
  {
    icon: <FileText size={16} />,
    label: "Resume",
    href: "https://drive.google.com/file/d/1ruBMpq06NN1lkmKuMDuX4M0W1sTwDbkr/view?usp=sharing",
  },
  { icon: <Mail size={16} />, label: "Email", href: "mailto:hwjustincheok@gmail.com" },
];

function About() {
  return (
    <div className="about">
      <img src={icon} alt="Illustrated avatar of Justin" style={{ height: "125px", borderRadius: "3%" }} />
      <div style={{ textAlign: "center" }}>
        <p style={{ fontSize: "1.6rem", letterSpacing: "0.04em" }}>Justin Cheok</p>
        <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: "6px", lineHeight: "1.6" }}>
          Humanoid Robot Pilot @ Figure · MCS, UIUC
        </p>
        <p style={{ color: "var(--text-subtle)", fontSize: "0.7rem", lineHeight: "1.6" }}>
          prev. Research Associate, Digital Learning Lab @ UCI
        </p>
      </div>
      <div className="aboutLinks">
        {links.map(({ icon, label, href }) => {
          const external = !href.startsWith("mailto:");
          return (
            <div key={label} className="aboutIconLink">
              <a
                href={href}
                aria-label={label}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer noopener" : undefined}
              >
                {icon}
              </a>
              <span className="aboutIconLabel">{label}</span>
            </div>
          );
        })}
      </div>
      <p className="aboutInterests">
        <Link to="/hobbies">photos</Link>
      </p>
    </div>
  );
}
export default About;
