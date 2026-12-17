import DemoRequestForm from "~/components/features/demo-request-form";

const points = [
  "A live class with a teacher",
  "Weekday and weekend times",
  "No commitment after the session",
];

const ContactForm = () => {
  return (
    <section id="join" className="me-talk" aria-labelledby="join-title">
      <div className="me-talk-copy">
        <p className="me-kicker">Talk to us</p>
        <h2 id="join-title">
          Book a <em>Parent Session.</em>
        </h2>
        <p>
          Tell us the course you are considering. We will help you choose a next
          step. A course does not have to be chosen yet.
        </p>
        <ul>
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      <div className="me-talk-card">
        <h3>Tell us where to start.</h3>
        <DemoRequestForm />
      </div>
    </section>
  );
};

export default ContactForm;
