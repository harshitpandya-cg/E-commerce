import { Mail, Phone, MapPin, Clock } from "lucide-react";

export default function ContactPage() {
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
        <h2 className="text-xl font-bold text-slate-900 mb-6">Send us a Message</h2>
        <form className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="c-name" className="block text-sm font-medium text-slate-700 mb-1">
                Name
              </label>
              <input
                id="c-name"
                type="text"
                placeholder="Your name"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="block text-sm font-medium text-slate-700 mb-1">
                Email
              </label>
              <input
                id="c-email"
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="c-msg" className="block text-sm font-medium text-slate-700 mb-1">
              Message
            </label>
            <textarea
              id="c-msg"
              rows={4}
              placeholder="How can we help you?"
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm"
            />
          </div>
          <button
            type="button"
            className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
