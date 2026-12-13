import { PropsWithChildren } from "react";
import "./styles/Landing.css";

const Landing = ({ children }: PropsWithChildren) => {
  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-container">
          <div className="landing-intro">
            <h2>Hello! I'm</h2>
            <h1>
              DIPTI
              <br />
              <span>GUPTA</span>
            </h1>
          </div>
          <div className="landing-portrait-wrap">
            <div className="landing-portrait-glow" aria-hidden="true"></div>
            <div className="landing-portrait-frame">
              <img
                src="/images/profile.webp"
                alt="Dipti Gupta portrait"
                className="landing-portrait-img"
              />
              <div className="landing-portrait-vignette" aria-hidden="true"></div>
            </div>
          </div>
          <div className="landing-info">
            <h3>IT Engineering Student</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1">Full-Stack</div>
              <div className="landing-h2-2">AI & ML</div>
            </h2>
            <h2>
              <div className="landing-h2-info">Developer</div>
              <div className="landing-h2-info-1">Data Analyst</div>
            </h2>
          </div>
        </div>
        {children}
      </div>
    </>
  );
};

export default Landing;
