import "./styles/About.css";

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-photo-col">
        <div className="about-photo-glow" aria-hidden="true"></div>
        <div className="about-photo-frame">
          <img
            src="/images/about-profile.jpg"
            alt="Dipti Gupta"
            className="about-photo-img"
          />
          <div className="about-photo-vignette" aria-hidden="true"></div>
        </div>
      </div>
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">
          Third-year Information Technology Engineering student at Shah &amp;
          Anchor Kutchhi Engineering College, Mumbai (9.8 CGPA), with hands-on
          experience in Python, Java, full-stack web development, AI/ML, and
          data analysis. Active hackathon participant and USF Mentor Didi with
          strong leadership, communication, and teaching skills.
        </p>
      </div>
    </div>
  );
};

export default About;
