import { useState } from "react";
import "./styles/WhatIDo.css";

const WhatIDo = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  const getCardClass = (index: number) => {
    if (activeIndex === null) return "what-content what-noTouch";
    if (activeIndex === index)
      return "what-content what-noTouch what-content-active";
    return "what-content what-noTouch what-sibling";
  };

  return (
    <div className="whatIDO">
      <div className="what-box">
        <h2 className="title">
          W<span className="hat-h2">HAT</span>
          <div>
            I<span className="do-h2"> DO</span>
          </div>
        </h2>
      </div>
      <div className="what-box">
        <div className="what-box-in">
          <div className="what-border2">
            <svg width="100%">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="100%"
                stroke="white"
                strokeWidth="2"
                strokeDasharray="7,7"
              />
              <line
                x1="100%"
                y1="0"
                x2="100%"
                y2="100%"
                stroke="white"
                strokeWidth="2"
                strokeDasharray="7,7"
              />
            </svg>
          </div>
          <div
            className={getCardClass(0)}
            onClick={() => handleToggle(0)}
          >
            <div className="what-border1">
              <svg height="100%">
                <line
                  x1="0"
                  y1="0"
                  x2="100%"
                  y2="0"
                  stroke="white"
                  strokeWidth="2"
                  strokeDasharray="6,6"
                />
                <line
                  x1="0"
                  y1="100%"
                  x2="100%"
                  y2="100%"
                  stroke="white"
                  strokeWidth="2"
                  strokeDasharray="6,6"
                />
              </svg>
            </div>
            <div className="what-corner"></div>

            <div className="what-content-in">
              <h3>FULL-STACK</h3>
              <h4>Web &amp; Database Engineering</h4>
              <p>
                Developing full-stack web applications, REST APIs, and
                database-backed platforms with clean frontend and backend
                architecture.
              </p>
              <h5>Skillset &amp; tools</h5>
              <div className="what-content-flex">
                <div className="what-tags">Python</div>
                <div className="what-tags">Java</div>
                <div className="what-tags">JavaScript</div>
                <div className="what-tags">TypeScript</div>
                <div className="what-tags">C</div>
                <div className="what-tags">React.js</div>
                <div className="what-tags">Vite</div>
                <div className="what-tags">HTML</div>
                <div className="what-tags">CSS</div>
                <div className="what-tags">Node.js</div>
                <div className="what-tags">Express.js</div>
                <div className="what-tags">REST APIs</div>
                <div className="what-tags">MongoDB</div>
                <div className="what-tags">SQL</div>
                <div className="what-tags">Neon Database</div>
                <div className="what-tags">Git</div>
                <div className="what-tags">GitHub</div>
              </div>
              <div className="what-arrow"></div>
            </div>
          </div>
          <div
            className={getCardClass(1)}
            onClick={() => handleToggle(1)}
          >
            <div className="what-border1">
              <svg height="100%">
                <line
                  x1="0"
                  y1="100%"
                  x2="100%"
                  y2="100%"
                  stroke="white"
                  strokeWidth="2"
                  strokeDasharray="6,6"
                />
              </svg>
            </div>
            <div className="what-corner"></div>
            <div className="what-content-in">
              <h3>AI / ML &amp; DATA</h3>
              <h4>Machine Learning &amp; Analytics</h4>
              <p>
                Building Python AI/ML models, computer vision systems, NLP
                pipelines, and interactive data visualizations from real-world
                datasets.
              </p>
              <h5>Skillset &amp; tools</h5>
              <div className="what-content-flex">
                <div className="what-tags">Scikit-learn</div>
                <div className="what-tags">NLP</div>
                <div className="what-tags">YOLO</div>
                <div className="what-tags">OpenCV</div>
                <div className="what-tags">TensorFlow/CNN</div>
                <div className="what-tags">Pandas</div>
                <div className="what-tags">NumPy</div>
                <div className="what-tags">Data Analysis</div>
                <div className="what-tags">Power BI</div>
                <div className="what-tags">Tableau</div>
                <div className="what-tags">Chart.js</div>
                <div className="what-tags">Recharts</div>
                <div className="what-tags">Streamlit</div>
                <div className="what-tags">VS Code</div>
                <div className="what-tags">Antigravity</div>
              </div>
              <div className="what-arrow"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatIDo;
