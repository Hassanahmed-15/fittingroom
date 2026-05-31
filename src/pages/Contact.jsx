import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";

export default function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div className="wrap py-12">
      <p className="eyebrow text-copper">Get in touch</p>
      <h1 className="mt-2 text-5xl font-extrabold uppercase">Contact us</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <form
          onSubmit={(e) => { e.preventDefault(); setSent(true); }}
          className="grid gap-4"
        >
          <input required className="field" placeholder="Your name" />
          <input required type="email" className="field" placeholder="Email address" />
          <textarea required rows={6} className="field resize-none" placeholder="How can we help?" />
          <button className="btn btn-dark w-fit">{sent ? "Message sent ✓" : "Send message"}</button>
        </form>

        <div className="grid h-fit gap-5">
          {[
            [MapPin, "Visit", "Lahore flagship showroom"],
            [Mail, "Email", "hello@urbanthreads.pk"],
            [Phone, "Call", "+92 300 0000000"],
          ].map(([Icon, t, v]) => (
            <div key={t} className="flex items-center gap-4 border border-ink/10 bg-white p-5">
              <Icon className="text-copper" size={22} />
              <div>
                <p className="eyebrow text-clay">{t}</p>
                <p className="font-semibold">{v}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
