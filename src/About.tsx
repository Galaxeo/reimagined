import "./App.css";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Github, GraduationCap, Linkedin, FileText, Mail } from "lucide-react";
import icon from "/assets/icon.png";
import headshot from "/assets/headshot.jpg";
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

// clicking the avatar opens a profile card; set to true to turn it back on
const PROFILE_CARD_ENABLED = false;

// shown on the card that opens from the avatar
const profileDetails: { label: string; value: ReactNode }[] = [
  { label: "location", value: "Palo Alto, CA" },
  {
    label: "languages",
    value: (
      <>
        English (native)
        <br />
        <span lang="zh">中文（一般）</span>
      </>
    ),
  },
];

function ProfileCard({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // on <body> so the page fade-in can't trap it under the bottom menu
  return createPortal(
    <div className="profileBackdrop" onClick={onClose}>
      <div className="profileCard" role="dialog" aria-label="About Justin" onClick={(e) => e.stopPropagation()}>
        <img src={headshot} alt="Photo of Justin" className="profileCardAvatar" />
        <p className="profileCardName">Justin Cheok</p>
        <p lang="zh" className="profileCardNameZh">
          石皓文
        </p>
        <dl className="gearList">
          {profileDetails.map(({ label, value }) => (
            <div key={label} className="gearRow">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="kbInfoClose" onClick={onClose}>
          close
        </p>
      </div>
    </div>,
    document.body,
  );
}

function About() {
  const [cardOpen, setCardOpen] = useState(false);

  return (
    <div className="about">
      {PROFILE_CARD_ENABLED ? (
        <button className="aboutAvatar" aria-label="More about Justin" onClick={() => setCardOpen(true)}>
          <img src={icon} alt="Illustrated avatar of Justin" />
        </button>
      ) : (
        <img src={icon} alt="Illustrated avatar of Justin" style={{ height: "125px", borderRadius: "3%" }} />
      )}
      {cardOpen && <ProfileCard onClose={() => setCardOpen(false)} />}
      {/* name and roles read as one group, with more room above and below */}
      <div style={{ textAlign: "center", margin: "8px 0" }}>
        <p style={{ fontSize: "1.6rem", letterSpacing: "0.04em", lineHeight: 1.25 }}>Justin Cheok</p>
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
