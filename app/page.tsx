"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { GraduationCap, Briefcase, Calendar, ShieldCheck, ArrowRight, Users, Globe, Sparkles } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

const features = [
  {
    icon: Users,
    title: "Community",
    description:
      "Every alumnus gets a verified, searchable profile. Stay connected with batchmates and the university.",
    color: "#E74B5F",
    bg: "#FCE8EB",
  },
  {
    icon: Briefcase,
    title: "Career",
    description:
      "Share job openings and referral opportunities, surfaced to the Centre of Talent & Development team.",
    color: "#7C3AED",
    bg: "#EDE9FE",
  },
  {
    icon: Calendar,
    title: "Events",
    description:
      "Real-time notifications and RSVP for university events, reunions, and alumni-organised gatherings.",
    color: "#0EA5E9",
    bg: "#E0F2FE",
  },
  {
    icon: ShieldCheck,
    title: "Trust",
    description:
      "Open registration with a tiered verification badge system. No approval gate — just connect.",
    color: "#10B981",
    bg: "#D1FAE5",
  },
];

const stats = [
  { value: "5,000+", label: "Alumni Connected", icon: Globe },
  { value: "200+", label: "Companies Represented", icon: Briefcase },
  { value: "50+", label: "Events Per Year", icon: Calendar },
  { value: "15+", label: "Schools & Programmes", icon: GraduationCap },
];

export default function LandingPage() {
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* ── Navigation ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image 
              src="/Woxsen_University_Registered-2.jpg" 
              alt="Woxsen Logo" 
              width={32} 
              height={32} 
              className="w-8 h-8 rounded-md object-contain" 
            />
            <span className="font-semibold text-text-primary text-lg">
              Woxsen Alumni
            </span>
          </div>
          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-6 h-10 rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all duration-150"
              >
                Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="text-text-muted hover:text-text-primary font-medium px-4 h-10 rounded-lg flex items-center transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-6 h-10 rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all duration-150"
                >
                  Join Network
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-soft/60 via-white to-white pointer-events-none" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary/3 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeIn}
              custom={0}
              className="inline-flex items-center gap-2 bg-primary-soft text-primary text-sm font-semibold px-4 py-2 rounded-full mb-6"
            >
              <Sparkles className="w-4 h-4" />
              Woxsen University Alumni Network
            </motion.div>

            <motion.h1
              initial="hidden"
              animate="visible"
              variants={fadeIn}
              custom={1}
              className="text-display text-text-primary mb-6"
              style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
            >
              Where Woxsen graduates{" "}
              <span className="text-primary">connect</span>,{" "}
              <span className="text-primary">give back</span>, and{" "}
              <span className="text-primary">grow together</span>
            </motion.h1>

            <motion.p
              initial="hidden"
              animate="visible"
              variants={fadeIn}
              custom={2}
              className="text-body text-text-muted text-lg mb-8 max-w-2xl"
            >
              A living, breathing alumni ecosystem — where every graduate stays
              connected across every stage of their career. Search batchmates,
              share opportunities, and never miss an event.
            </motion.p>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeIn}
              custom={3}
              className="flex flex-wrap gap-4"
            >
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-8 h-12 rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all duration-150 shadow-lg shadow-primary/25"
              >
                Join the Network
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 bg-white text-primary font-semibold border border-primary px-8 h-12 rounded-xl hover:bg-primary-soft transition-all duration-150"
              >
                Sign In
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 px-6 bg-bg">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={fadeIn}
                custom={i}
                className="bg-white rounded-2xl p-6 text-center border border-border shadow-[0_4px_24px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_32px_rgba(231,75,95,0.08)] hover:-translate-y-0.5 transition-all duration-200"
              >
                <stat.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                <p className="text-2xl font-bold text-text-primary">
                  {stat.value}
                </p>
                <p className="text-sm text-text-muted mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.h2
              variants={fadeIn}
              custom={0}
              className="text-h1 text-text-primary mb-4"
            >
              Everything your alumni network needs
            </motion.h2>
            <motion.p
              variants={fadeIn}
              custom={1}
              className="text-body text-text-muted max-w-2xl mx-auto"
            >
              Replacing ad-hoc WhatsApp groups and spreadsheets with a single,
              permanent home for every Woxsen graduate.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-2 gap-6"
          >
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                variants={fadeIn}
                custom={i}
                className="group bg-white rounded-2xl border border-border p-8 hover:shadow-[0_8px_32px_rgba(231,75,95,0.10)] hover:border-primary/20 hover:-translate-y-0.5 transition-all duration-300"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: feature.bg }}
                >
                  <feature.icon
                    className="w-6 h-6"
                    style={{ color: feature.color }}
                  />
                </div>
                <h3 className="text-h3 text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-body text-text-muted">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="bg-gradient-to-br from-primary to-[#c93a4d] rounded-3xl p-12 text-center text-white relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent)] pointer-events-none" />
            <motion.h2
              variants={fadeIn}
              custom={0}
              className="text-h1 text-white mb-4 relative"
            >
              Ready to reconnect with Woxsen?
            </motion.h2>
            <motion.p
              variants={fadeIn}
              custom={1}
              className="text-body text-white/80 mb-8 max-w-lg mx-auto relative"
            >
              Join thousands of alumni already on the platform. It takes less
              than 2 minutes to set up your profile.
            </motion.p>
            <motion.div variants={fadeIn} custom={2} className="relative">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 bg-white text-primary font-semibold px-8 h-12 rounded-xl hover:bg-white/90 active:scale-[0.98] transition-all duration-150"
              >
                Create Your Profile
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-10 px-6 border-t border-border bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Image 
              src="/Woxsen_University_Registered-2.jpg" 
              alt="Woxsen Logo" 
              width={28} 
              height={28} 
              className="w-7 h-7 rounded-md object-contain" 
            />
            <span className="font-semibold text-text-primary">
              Woxsen Alumni Connect
            </span>
          </div>
          <p className="text-sm text-text-muted">
            © {new Date().getFullYear()} Woxsen University. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
