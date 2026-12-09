
"use client";

import { useState, FormEvent } from "react";
import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";
import emailjs from "@emailjs/browser";

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setStatus(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus({
        type: "error",
        message: "Email service is not configured. Please try again later.",
      });
      setLoading(false);
      return;
    }

    const templateParams = {
      from_name: formData.get("from_name"),
      from_email: formData.get("from_email"),
      subject: "New Contact Message from VENTRO",
      message: formData.get("message"),
      reply_to: formData.get("from_email"),
    };

    try {
      await emailjs.send(
        serviceId,
        templateId,
        templateParams,
        { publicKey }
      );

      setStatus({
        type: "success",
        message: "Your message has been sent successfully! We'll get back to you soon.",
      });

      form.reset();
    } catch (error) {
      console.error("EmailJS error:", error);

      setStatus({
        type: "error",
        message: "Unable to send your message. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-14 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
          Get in Touch
        </h1>
        <p className="text-slate-600">
          Have a question about an order, product, or return? Our VENTRO support team is here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
          <Mail className="h-6 w-6 text-slate-900" />
          <h2 className="font-semibold text-slate-900">Email Us</h2>
          <p className="text-sm text-slate-600">support@ventro.com</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
          <Phone className="h-6 w-6 text-slate-900" />
          <h2 className="font-semibold text-slate-900">Call Us</h2>
          <p className="text-sm text-slate-600">+91 98765 43210</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
          <MapPin className="h-6 w-6 text-slate-900" />
          <h2 className="font-semibold text-slate-900">Headquarters</h2>
          <p className="text-sm text-slate-600">Mumbai, Maharashtra, India</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
          <Clock className="h-6 w-6 text-slate-900" />
          <h2 className="font-semibold text-slate-900">Support Hours</h2>
          <p className="text-sm text-slate-600">Mon – Sat, 9 AM – 7 PM</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <h2 className="text-xl font-bold text-slate-900 mb-6">
          Send us a Message
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="c-name"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Name
              </label>
              <input
                id="c-name"
                name="from_name"
                type="text"
                placeholder="Your name"
                required
                maxLength={100}
                autoComplete="name"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="c-email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email
              </label>
              <input
                id="c-email"
                name="from_email"
                type="email"
                placeholder="you@example.com"
                required
                maxLength={254}
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="c-msg"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Message
            </label>
            <textarea
              id="c-msg"
              name="message"
              rows={4}
              placeholder="How can we help you?"
              required
              maxLength={3000}
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
            />
          </div>

          {status && (
            <p
              role="status"
              aria-live="polite"
              className={`text-sm font-medium ${
                status.type === "success"
                  ? "text-green-700"
                  : "text-red-600"
              }`}
            >
              {status.message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Send className="h-4 w-4" />
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}