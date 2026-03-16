import Link from "next/link";
import Image from "next/image";
import { Shield, Users, Star, Calendar, CreditCard, CheckCircle, ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Shield,
    title: "Verified Parents Only",
    description: "Every parent goes through identity verification. Your family's safety is our top priority.",
    color: "bg-violet-100 text-violet-600",
  },
  {
    icon: Users,
    title: "Real Local Connections",
    description: "Find and connect with families near you. Build a trusted circle that lasts.",
    color: "bg-sky-100 text-sky-600",
  },
  {
    icon: Calendar,
    title: "Easy Playdate Scheduling",
    description: "Create or join playdates in minutes. Filter by age group, location, and availability.",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: CreditCard,
    title: "Community Credits",
    description: "Host playdates to earn credits. Spend credits to join others. Fair and transparent.",
    color: "bg-amber-100 text-amber-600",
  },
  {
    icon: Star,
    title: "Trust-First Design",
    description: "Ratings, reviews, and community standing help you make informed connections.",
    color: "bg-rose-100 text-rose-600",
  },
  {
    icon: CheckCircle,
    title: "Background Check Ready",
    description: "Optional background checks give families added peace of mind.",
    color: "bg-teal-100 text-teal-600",
  },
];

const steps = [
  { step: "01", title: "Create your profile", desc: "Sign up and tell us about your family.", emoji: "👤" },
  { step: "02", title: "Get verified", desc: "Complete a quick ID check for full access.", emoji: "✅" },
  { step: "03", title: "Find playdates", desc: "Browse open playdates near you by age & interests.", emoji: "🗓️" },
  { step: "04", title: "Build your circle", desc: "Connect with trusted families and grow your support network.", emoji: "🤝" },
];

const testimonials = [
  {
    quote: "TrustCircle gave me peace of mind I never thought I'd find online. We've made genuine friends.",
    name: "Sarah M.",
    location: "Brooklyn, NY",
    avatar: "SM",
    color: "bg-violet-500",
  },
  {
    quote: "My daughter has three best friends because of playdates we found here. It's been life-changing.",
    name: "James K.",
    location: "Austin, TX",
    avatar: "JK",
    color: "bg-sky-500",
  },
  {
    quote: "The verification system makes all the difference. I actually trust the parents we meet.",
    name: "Priya L.",
    location: "Chicago, IL",
    avatar: "PL",
    color: "bg-emerald-500",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-sm">
              <Shield className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">TrustCircle</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-sm">
                Get started free
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-50 via-white to-indigo-50">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-200/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-violet-100 text-violet-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
                <Shield className="w-4 h-4" />
                Verified parents. Safer playdates.
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight tracking-tight mb-6">
                The trusted{" "}
                <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  community
                </span>
                <br />for your family.
              </h1>
              <p className="text-lg text-gray-500 mb-8 leading-relaxed max-w-lg">
                TrustCircle connects verified parents for safe playdates and long-term mutual support. No strangers — just trusted neighbours.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md">
                    Join your community <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
                <Link href="/playdates">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto border-gray-200">
                    Browse playdates
                  </Button>
                </Link>
              </div>
              {/* Trust signals */}
              <div className="flex items-center gap-6 mt-8 pt-8 border-t border-gray-100">
                {[
                  { value: "2,400+", label: "Verified parents" },
                  { value: "8,100+", label: "Playdates hosted" },
                  { value: "4.9★", label: "Avg. rating" },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="text-xl font-bold text-gray-900">{s.value}</div>
                    <div className="text-xs text-gray-400">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero image collage */}
            <div className="relative hidden lg:block">
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                {/* Main image */}
                <div className="absolute inset-8 rounded-3xl overflow-hidden shadow-2xl">
                  <Image
                    src="https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&q=80"
                    alt="Children playing together"
                    fill
                    className="object-cover"
                  />
                </div>
                {/* Floating card 1 */}
                <div className="absolute top-4 -left-4 bg-white rounded-2xl shadow-lg p-3 flex items-center gap-2.5 z-10">
                  <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-900">Verified Parent</p>
                    <p className="text-xs text-gray-400">ID confirmed ✓</p>
                  </div>
                </div>
                {/* Floating card 2 */}
                <div className="absolute bottom-8 -right-4 bg-white rounded-2xl shadow-lg p-3 z-10">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-violet-500" />
                    <span className="text-xs font-semibold text-gray-900">Park Playdate</span>
                  </div>
                  <p className="text-xs text-gray-400">Saturday · 3 spots left</p>
                  <div className="flex -space-x-1.5 mt-1.5">
                    {["bg-violet-400", "bg-sky-400", "bg-emerald-400"].map((c, i) => (
                      <div key={i} className={`w-5 h-5 rounded-full ${c} border-2 border-white`} />
                    ))}
                    <div className="w-5 h-5 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center">
                      <span className="text-gray-500" style={{ fontSize: 7 }}>+2</span>
                    </div>
                  </div>
                </div>
                {/* Floating credits pill */}
                <div className="absolute top-1/2 -right-6 bg-amber-400 text-white rounded-full px-3 py-1.5 text-xs font-bold shadow-md z-10">
                  +5 credits 🎉
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Built for trust, designed for families
            </h2>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              Every feature exists to keep your family safe and connected.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className={`w-11 h-11 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-lg text-gray-500">Get connected in four simple steps.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-1/2 w-full h-0.5 bg-gray-100" />
                )}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center text-2xl mb-4 shadow-sm">
                    {s.emoji}
                  </div>
                  <div className="text-xs font-bold text-violet-400 mb-1">{s.step}</div>
                  <h3 className="font-semibold text-gray-900 mb-1">{s.title}</h3>
                  <p className="text-sm text-gray-500">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Credit system */}
      <section className="py-20 bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/15 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6">
              <CreditCard className="w-4 h-4" />
              Community Credit System
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Give & get. That&apos;s how trust grows.
            </h2>
            <p className="text-indigo-200 text-lg max-w-xl mx-auto">
              Host a playdate and earn credits. Use credits to join others.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {[
              { value: "+10", label: "Free welcome credits", icon: "🎁" },
              { value: "+5", label: "Credits per playdate hosted", icon: "🏡" },
              { value: "−2", label: "Credits to attend one", icon: "🎪" },
            ].map((c) => (
              <div key={c.label} className="bg-white/10 backdrop-blur rounded-2xl p-5 text-center border border-white/20">
                <div className="text-3xl mb-2">{c.icon}</div>
                <div className="text-3xl font-black text-white mb-1">{c.value}</div>
                <div className="text-indigo-200 text-sm">{c.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Loved by families everywhere
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex mb-3">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className="text-amber-400 text-sm">★</span>
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full ${t.color} flex items-center justify-center text-white text-xs font-bold`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <div className="text-5xl mb-6">👨‍👩‍👧‍👦</div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Ready to find your circle?
          </h2>
          <p className="text-lg text-gray-500 mb-8">
            Join thousands of families building genuine community — safely and locally.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md">
              Create your free account <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-gray-900">TrustCircle</span>
            <span className="text-sm text-gray-400">© 2025</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <Link href="/login" className="hover:text-gray-900">Log in</Link>
            <Link href="/register" className="hover:text-gray-900">Sign up</Link>
            <Link href="/playdates" className="hover:text-gray-900">Playdates</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
