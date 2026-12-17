import "./campus.css";

const SKILLS = ["Vocabulary", "Grammar", "Listening", "Reading", "Writing", "Speaking"] as const;

export default function CampusStrip() {
  return (
    <section className="landing-campus" aria-label="Cakupan program PRISM">
      <div className="landing-container campus-bar">
        <p className="campus-name">President University Pekanbaru</p>
        <ul className="campus-skills" aria-label="Enam skill yang diukur">
          {SKILLS.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
