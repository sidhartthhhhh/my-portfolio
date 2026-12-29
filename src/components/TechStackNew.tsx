import "./styles/TechStackNew.css";

const icon = (name: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${name}-original.svg`;
const techStack = [
  [
    ["Python", icon("python"), "https://python.org"],
    ["JavaScript", icon("javascript"), "https://developer.mozilla.org/docs/Web/JavaScript"],
    ["Go", icon("go"), "https://go.dev"],
    ["Django", "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/django/django-plain.svg", "https://djangoproject.com"],
    ["React", icon("react"), "https://react.dev"],
    ["Node.js", icon("nodejs"), "https://nodejs.org"],
    ["PostgreSQL", icon("postgresql"), "https://postgresql.org"],
    ["Redis", icon("redis"), "https://redis.io"]
  ],
  [
    ["Docker", icon("docker"), "https://docker.com"],
    ["AWS", icon("amazonwebservices"), "https://aws.amazon.com"],
    ["Git", icon("git"), "https://git-scm.com"],
    ["Linux", icon("linux"), "https://kernel.org"],
    ["SQLite", icon("sqlite"), "https://sqlite.org"],
    ["Pandas", icon("pandas"), "https://pandas.pydata.org"]
  ],
  [
    ["HTML", icon("html5"), "https://developer.mozilla.org/docs/Web/HTML"],
    ["CSS", icon("css3"), "https://developer.mozilla.org/docs/Web/CSS"],
    ["GitHub", icon("github"), "https://github.com/sidhartthhhhh"],
    ["VS Code", icon("vscode"), "https://code.visualstudio.com"]
  ]
];

const TechStackNew = () => (
  <div className="techstack-new">
    <div className="techstack-video-container"><video autoPlay loop muted playsInline className="techstack-video"><source src="/video/video.webm" type="video/webm" /></video><div className="techstack-overlay" /></div>
    <div className="techstack-content">
      <h2>Tech Stack</h2>
      <div className="techstack-pyramid">
        {techStack.map((row, rowIndex) => <div key={rowIndex} className="techstack-row">{row.map(([name, image, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="techstack-item" title={name} data-cursor="disable"><img src={image} alt={name} loading="lazy" decoding="async" /><span>{name}</span></a>)}</div>)}
      </div>
    </div>
  </div>
);

export default TechStackNew;
