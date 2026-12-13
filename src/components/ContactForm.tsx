import { ChangeEvent, FormEvent, useState } from "react";
import emailjs from "@emailjs/browser";
import { MdSend } from "react-icons/md";

interface FormState {
  from_name: string;
  from_email: string;
  subject: string;
  message: string;
}

type StatusState =
  | { type: "idle" }
  | { type: "success"; text: string }
  | { type: "error"; text: string };

const INITIAL_FORM: FormState = {
  from_name: "",
  from_email: "",
  subject: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ContactForm = () => {
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<StatusState>({ type: "idle" });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status.type !== "idle") {
      setStatus({ type: "idle" });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const fromName = formData.from_name.trim();
    const fromEmail = formData.from_email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!fromName || !fromEmail || !subject || !message) {
      setStatus({
        type: "error",
        text: "Please fill in all required fields before sending.",
      });
      return;
    }

    if (!EMAIL_PATTERN.test(fromEmail)) {
      setStatus({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    const env = import.meta.env ?? {};
    const serviceId = env.VITE_EMAILJS_SERVICE_ID?.trim() ?? "";
    const templateId = env.VITE_EMAILJS_TEMPLATE_ID?.trim() ?? "";
    const publicKey = env.VITE_EMAILJS_PUBLIC_KEY?.trim() ?? "";

    if (!serviceId || !templateId || !publicKey) {
      setStatus({
        type: "error",
        text: "Email service is not configured yet. Please reach out directly at gdipti0760@gmail.com.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "idle" });

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: fromName,
          from_email: fromEmail,
          subject,
          message,
        },
        { publicKey }
      );

      setFormData(INITIAL_FORM);
      setStatus({
        type: "success",
        text: "Message sent! Thank you for reaching out — I'll get back to you soon.",
      });
    } catch {
      setStatus({
        type: "error",
        text: "Something went wrong while sending your message. Please try again or email gdipti0760@gmail.com.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-form-card" data-cursor="disable">
      <div className="contact-form-header">
        <h4>Send a Message</h4>
        <p>Have a project or question? Drop me a quick note.</p>
      </div>

      <form className="contact-form" onSubmit={handleSubmit}>
        <div className="contact-form-row">
          <div className="contact-field">
            <label htmlFor="contact-name">Name</label>
            <input
              id="contact-name"
              type="text"
              name="from_name"
              value={formData.from_name}
              onChange={handleChange}
              placeholder="Your name"
              required
              disabled={isSubmitting}
              autoComplete="name"
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              type="email"
              name="from_email"
              value={formData.from_email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              disabled={isSubmitting}
              autoComplete="email"
            />
          </div>
        </div>

        <div className="contact-field">
          <label htmlFor="contact-subject">Subject</label>
          <input
            id="contact-subject"
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="Project inquiry or collaboration"
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="contact-field">
          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            rows={3}
            value={formData.message}
            onChange={handleChange}
            placeholder="Write your message here..."
            required
            disabled={isSubmitting}
          />
        </div>

        {status.type !== "idle" && (
          <div
            className={`contact-form-status contact-form-status--${status.type}`}
            role="status"
            aria-live="polite"
          >
            {status.text}
          </div>
        )}

        <button
          type="submit"
          className="contact-submit-btn"
          disabled={isSubmitting}
        >
          <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
          <MdSend aria-hidden="true" />
        </button>
      </form>
    </div>
  );
};

export default ContactForm;
