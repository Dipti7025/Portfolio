import { useEffect } from "react";
import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const projects = [
  {
    title: "CampusFind",
    category: "Full-Stack Web Platform",
    tools: "React, Vite, Node.js, Express, MongoDB",
    description:
      "Full-stack campus lost-and-found platform to report, search, and claim items with a React/Vite frontend and Node.js/Express REST API backed by MongoDB.",
    link: "https://github.com/Dipti7025/campus-find.git",
    image: "/images/Screenshot 2026-12-13 182547.png",
  },
  {
    title: "Nutrient-Coach",
    category: "TypeScript Web App",
    tools: "TypeScript",
    description:
      "TypeScript nutrition coaching app built to help users track and plan meals.",
    link: "https://github.com/Dipti7025/Nutrient-Coach.git",
    image: "/images/nutrient-coach.jpg",
  },
  {
    title: "Worker Safety Detection",
    category: "AI / Computer Vision",
    tools: "Python, YOLO, OpenCV",
    description:
      "AI computer vision system for worker and PPE safety detection using YOLO for object detection and OpenCV for image/video processing.",
    link: "https://github.com/Dipti7025/worker-safety-detection.git",
    image: "/images/worker-safety-detection.jpg",
  },
  {
    title: "NLP Pipeline Dashboard",
    category: "NLP & Machine Learning",
    tools: "Python, NLP",
    description:
      "Dashboard to clean, preprocess, tokenize, and vectorize text data while supporting model training and prediction.",
    link: "https://github.com/Dipti7025/nlp-pipeline-dashboard.git",
    image: "/images/nlp-pipeline-dashboard.jpg",
  },
  {
    title: "Student Performance Predictor",
    category: "Machine Learning App",
    tools: "Python, Scikit-learn, Pandas, Streamlit",
    description:
      "ML application to predict student academic performance from historical data, built with Pandas, Scikit-learn, and a Streamlit interface.",
    link: "https://github.com/Dipti7025/student-performance-predictor.git",
    image: "/images/student-performance-predictor.jpg",
  },
  {
    title: "Skywings – Travel & Flight Booking Website",
    category: "Travel & Booking Website",
    tools: "HTML, CSS, JavaScript",
    description:
      "Responsive travel and flight booking website featuring popular destinations, flight offers, travel guides, testimonials, and contact forms for a seamless travel planning experience.",
    link: "https://github.com/Dipti7025/travels-main.git",
    image: "/images/skywings.jpg",
  },
];

const Work = () => {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1025px)", () => {
      function getTranslateX(): number {
        const box = document.getElementsByClassName("work-box");
        const container = document.querySelector(".work-container");
        if (!box.length || !container || !box[0].parentElement) return 0;

        const rectLeft = container.getBoundingClientRect().left;
        const rect = box[0].getBoundingClientRect();
        const parentWidth = box[0].parentElement.getBoundingClientRect().width;
        const padding =
          parseInt(window.getComputedStyle(box[0]).paddingLeft || "0", 10) / 2;
        const distance =
          rect.width * box.length - (rectLeft + parentWidth) + padding;
        return Math.max(0, distance);
      }

      if (getTranslateX() <= 0) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".work-section",
          start: "top top",
          end: () => `+=${getTranslateX()}`,
          scrub: true,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          id: "work",
        },
      });

      timeline.to(".work-flex", {
        x: () => -getTranslateX(),
        ease: "none",
      });

      return () => {
        timeline.kill();
        ScrollTrigger.getById("work")?.kill();
      };
    });

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh(true);
    });

    return () => {
      cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, []);
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {projects.map((project, index) => (
            <div className="work-box" key={project.title}>
              <div className="work-info">
                <div className="work-title">
                  <h3>0{index + 1}</h3>

                  <div>
                    <h4>{project.title}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
                <p style={{ marginTop: "8px" }}>{project.description}</p>
              </div>
              <WorkImage
                image={project.image}
                alt={project.title}
                link={project.link}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
