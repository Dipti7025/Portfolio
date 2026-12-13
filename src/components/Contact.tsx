import { MdArrowOutward, MdCopyright } from "react-icons/md";
import ContactForm from "./ContactForm";
import ErrorBoundary from "./ErrorBoundary";
import "./styles/Contact.css";

const Contact = () => {
  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <h3>Contact</h3>
        <div className="contact-layout">
          <div className="contact-details-col">
            <div className="contact-flex">
              <div className="contact-box">
                <h4>Email</h4>
                <p>
                  <a href="mailto:gdipti0760@gmail.com" data-cursor="disable">
                    gdipti0760@gmail.com
                  </a>
                </p>
                <h4>Phone</h4>
                <p>
                  <a href="tel:+919819087442" data-cursor="disable">
                    +91 98190 87442
                  </a>
                </p>
                <h4>Location</h4>
                <p>Mumbai, Maharashtra</p>
              </div>
              <div className="contact-box">
                <h4>Social</h4>
                <a
                  href="https://github.com/Dipti7025"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="disable"
                  className="contact-social"
                >
                  Github <MdArrowOutward />
                </a>
                <a
                  href="https://www.linkedin.com/in/dipti-gupta-025384329?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="disable"
                  className="contact-social"
                >
                  Linkedin <MdArrowOutward />
                </a>
              </div>
              <div className="contact-box contact-credit-box">
                <h2>
                  Designed and Developed <br /> by <span>Dipti Gupta</span>
                </h2>
                <h5>
                  <MdCopyright /> 2026
                </h5>
              </div>
            </div>
          </div>

          <div className="contact-form-col">
            <ErrorBoundary
              fallback={
                <div className="contact-form-card">
                  <p>
                    Contact form is temporarily unavailable. Please email{" "}
                    <a href="mailto:gdipti0760@gmail.com">gdipti0760@gmail.com</a>.
                  </p>
                </div>
              }
            >
              <ContactForm />
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
