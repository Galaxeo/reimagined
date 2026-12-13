import { Fragment } from "react";
import "./App.css";

type Link = { label: string; href: string };

type Paper = {
  title: string;
  authors: string[];
  venue: string;
  year: number;
  links: Link[];
};

type Project = {
  title: string;
  subtitle: string;
  type: string;
  venue: string;
  tools: string[];
  description: string;
  links: Link[];
};

const SELF = "J. Cheok";
const AUTHORS = ["A. Keramati", SELF, "J. Horne", "M. Warschauer"];

const papers: Paper[] = [
  {
    title: "The Confident Liar: Diagnosing Multi-Agent Debate with Log-Probabilities and LLM-as-Judge",
    authors: AUTHORS,
    venue: "ACL 2026 · Student Research Workshop",
    year: 2026,
    links: [{ label: "ACL Anthology", href: "https://aclanthology.org/2026.acl-srw.121/" }],
  },
  {
    title: "Early-Token Confidence Predicts Reasoning Quality in Multi-Agent LLM Debate",
    authors: AUTHORS,
    venue: "GEM 2026",
    year: 2026,
    links: [{ label: "ACL Anthology", href: "https://aclanthology.org/2026.gem-main.60/" }],
  },
  {
    title: "The First Tokens Matter: Early Confidence Signals for Evaluating LLM Reasoning",
    authors: AUTHORS,
    venue: "ICLR 2026 · Workshop on LLM Reasoning",
    year: 2026,
    links: [{ label: "OpenReview", href: "https://openreview.net/forum?id=0FOOrwSQ9E" }],
  },
];

const projects: Project[] = [
  {
    title: "PapyrusAI",
    subtitle: "Digital Learning Lab",
    type: "Web Application",
    venue: "UC Irvine",
    tools: ["React", "TypeScript", "Python", "AWS"],
    description:
      "Built an analytics dashboard enabling real-time classroom usage insights, with a React frontend and AWS Lambda backend. Currently developing a multi-agent debate pipeline for automated essay scoring, extending the LLM-as-Judge framework from our ICLR paper to evaluate student writing.",
    links: [
      { label: "Project", href: "https://www.genaied.org/papyrusai.html" },
      { label: "GitHub", href: "https://github.com/UCI-DLL/PapyrusAI" },
    ],
  },
  {
    title: "wav2sleep · PyHealth",
    subtitle: "Sleep Stage Classification from Waveforms",
    type: "Open Source",
    venue: "PyHealth · UIUC",
    tools: ["Python", "PyTorch", "PyHealth"],
    description:
      "Implemented wav2sleep into PyHealth, an open-source clinical ML library. wav2sleep is a unified sleep staging model that jointly trains across heterogeneous polysomnography datasets, supporting cardio-respiratory (ECG, PPG, respiratory) and neural (EOG) modalities with variable signal availability at test-time.",
    links: [{ label: "GitHub", href: "https://github.com/Galaxeo/PyHealth-proj" }],
  },
];

function Links({ links }: { links: Link[] }) {
  return (
    <div className="workHelpers">
      {links.map((link, i) => (
        <Fragment key={link.href}>
          {i > 0 && <span className="aboutLinkDot">·</span>}
          <a href={link.href} target="_blank" rel="noreferrer noopener">
            {link.label}
          </a>
        </Fragment>
      ))}
    </div>
  );
}

function Works() {
  return (
    <div className="works">
      <div className="featuredWorks">
        <p className="featuredWorksHeader">papers</p>
        <div className="papersCont">
          {papers.map((paper) => (
            <div key={paper.title} className="paperRow">
              <p className="featuredWorkTitle">{paper.title}</p>
              <p className="paperAuthors">
                {paper.authors.map((author, i) => (
                  <Fragment key={author}>
                    {i > 0 && ", "}
                    {author === SELF ? <span className="paperSelf">{author}</span> : author}
                  </Fragment>
                ))}
              </p>
              <p className="featuredWorkVenue">{paper.venue}</p>
              {paper.links.length > 0 && <Links links={paper.links} />}
            </div>
          ))}
        </div>

        <p className="featuredWorksHeader">projects</p>
        <div className="featuredWorksCont">
          {projects.map((project) => (
            <div key={project.title} className="featuredWorkCard">
              <p className="featuredWorkType">{project.type}</p>
              <p className="featuredWorkTitle">{project.title}</p>
              <p className="featuredWorkSubtitle">{project.subtitle}</p>
              <p className="featuredWorkVenue">{project.venue}</p>
              <p className="featuredWorkDesc">{project.description}</p>
              <div className="featuredWorkTags">
                {project.tools.map((tool) => (
                  <span key={tool} className="featuredWorkTag">
                    {tool}
                  </span>
                ))}
              </div>
              <Links links={project.links} />
            </div>
          ))}
        </div>

        <div className="workHelpers">
          <a
            className="kbCommissions"
            href="https://scholar.google.com/citations?user=hqcUkdkAAAAJ&hl=en"
            target="_blank"
            rel="noreferrer noopener"
          >
            google scholar
          </a>
          <span className="aboutLinkDot">·</span>
          <a className="kbCommissions" href="https://github.com/galaxeo" target="_blank" rel="noreferrer noopener">
            github
          </a>
        </div>
      </div>
    </div>
  );
}

export default Works;
