"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
    ArrowUpRight,
    Facebook,
    Instagram,
    Linkedin,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Twitter,
    Youtube,
} from "lucide-react";
import { Layout } from "@/components/site";
import { siteSettings } from "@/data/site-data";

function whatsappHref(v: string) {
    return `https://wa.me/${v.replace(/[^\d]/g, "")}`;
}

type FormState = "idle" | "sending" | "sent" | "error";

export default function ContactPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [state, setState] = useState<FormState>("idle");

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setState("sending");
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, message }),
            });
            if (res.ok) {
                setState("sent");
                setName("");
                setEmail("");
                setMessage("");
            } else {
                setState("error");
            }
        } catch {
            setState("error");
        }
    };

    return (
        <Layout>
            <section className="contact-hero grid-bg">
                <div className="shell contact-hero-inner">
                    <p className="eyebrow">Start a conversation</p>
                    <h1 className="contact-headline">Let&apos;s discuss your requirements.</h1>
                    <p className="contact-subline">
                        Whether you have a specific project in mind or want to explore what&apos;s possible for your business — we respond to every genuine inquiry.
                    </p>
                </div>
            </section>

            <section className="section shell contact-body">
                <div className="contact-grid">
                    {/* Left column: contact methods + map */}
                    <div className="contact-left">
                        <div className="contact-methods">
                            <a
                                href={`tel:${siteSettings.phone.replace(/[^\d+]/g, "")}`}
                                className="contact-method-card"
                            >
                                <span className="contact-method-icon">
                                    <Phone size={20} />
                                </span>
                                <span className="contact-method-body">
                                    <strong>Phone</strong>
                                    <span>{siteSettings.phone}</span>
                                </span>
                                <ArrowUpRight
                                    size={16}
                                    className="contact-method-arrow"
                                />
                            </a>

                            <a
                                href={whatsappHref(siteSettings.whatsapp)}
                                target="_blank"
                                rel="noreferrer"
                                className="contact-method-card"
                            >
                                <span className="contact-method-icon contact-method-wa">
                                    <MessageCircle size={20} />
                                </span>
                                <span className="contact-method-body">
                                    <strong>WhatsApp</strong>
                                    <span>Start a chat</span>
                                </span>
                                <ArrowUpRight
                                    size={16}
                                    className="contact-method-arrow"
                                />
                            </a>

                            <a
                                href={`mailto:${siteSettings.email}`}
                                className="contact-method-card"
                            >
                                <span className="contact-method-icon">
                                    <Mail size={20} />
                                </span>
                                <span className="contact-method-body">
                                    <strong>Email</strong>
                                    <span>{siteSettings.email}</span>
                                </span>
                                <ArrowUpRight
                                    size={16}
                                    className="contact-method-arrow"
                                />
                            </a>

                            <div className="contact-method-card contact-method-address">
                                <span className="contact-method-icon">
                                    <MapPin size={20} />
                                </span>
                                <span className="contact-method-body">
                                    <strong>Headquarters</strong>
                                    <span>
                                        Uni Plaza, Suite #1020
                                        <br />
                                        I. I. Chundrigar Road
                                        <br />
                                        Karachi, Pakistan
                                    </span>
                                </span>
                            </div>
                        </div>

                        <div className="contact-hours">
                            <p
                                className="eyebrow"
                                style={{ marginBottom: "0.75rem" }}
                            >
                                Office hours
                            </p>
                            <p>Mon – Fri: 11:00 AM – 8:00 PM</p>
                            <p>Saturday: 11:00 AM – 5:00 PM</p>
                            <p>Sunday: Closed</p>
                        </div>

                        <div className="contact-social">
                            <p
                                className="eyebrow"
                                style={{ marginBottom: "0.75rem" }}
                            >
                                Follow us
                            </p>
                            <div className="contact-social-row">
                                {[
                                    {
                                        icon: Linkedin,
                                        href: siteSettings.linkedin,
                                        label: "LinkedIn",
                                    },
                                    {
                                        icon: Instagram,
                                        href: siteSettings.instagram,
                                        label: "Instagram",
                                    },
                                    {
                                        icon: Facebook,
                                        href: siteSettings.facebook,
                                        label: "Facebook",
                                    },
                                    {
                                        icon: Twitter,
                                        href: siteSettings.x,
                                        label: "X / Twitter",
                                    },
                                    {
                                        icon: Youtube,
                                        href: siteSettings.youtube,
                                        label: "YouTube",
                                    },
                                ].map(({ icon: Icon, href, label }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="contact-social-btn"
                                        aria-label={label}
                                    >
                                        <Icon size={16} strokeWidth={1.7} />
                                    </a>
                                ))}
                            </div>
                        </div>

                        <div className="contact-map-wrap">
                            <iframe
                                title="Ceasiun Office"
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3620.400283959781!2d67.00501277445741!3d24.850174777936!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3eb33ff9dd4d6471%3A0xd1c0173002762743!2sCeasiun!5e0!3m2!1sen!2s!4v1790140401067!5m2!1sen!2s"
                                width="100%"
                                height="220"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="contact-map"
                            />
                        </div>
                    </div>

                    {/* Right column: inquiry form */}
                    <div className="contact-right">
                        <div className="contact-form-card">
                            <p
                                className="eyebrow"
                                style={{ marginBottom: "1rem" }}
                            >
                                Send a message
                            </p>
                            <h2 className="contact-form-heading">
                                Tell us what you need.
                            </h2>
                            <p className="contact-form-subtext">
                                Use this for general inquiries. For a detailed
                                project quote, use our{" "}
                                <Link
                                    href="/start-project"
                                    className="contact-inline-link"
                                >
                                    Project Starter
                                </Link>
                                .
                            </p>

                            {state === "sent" ? (
                                <div className="contact-success">
                                    <strong>Message received.</strong>
                                    <p>
                                        We&apos;ll get back to you within one
                                        business day. For urgent matters,
                                        WhatsApp is fastest.
                                    </p>
                                    <button
                                        className="contact-reset-btn"
                                        onClick={() => setState("idle")}
                                    >
                                        Send another message
                                    </button>
                                </div>
                            ) : (
                                <form
                                    className="contact-form"
                                    onSubmit={handleSubmit}
                                    noValidate
                                >
                                    <div className="contact-field">
                                        <label htmlFor="cf-name">
                                            Full Name
                                        </label>
                                        <input
                                            id="cf-name"
                                            type="text"
                                            value={name}
                                            onChange={(e) =>
                                                setName(e.target.value)
                                            }
                                            placeholder="Your full name"
                                            required
                                            disabled={state === "sending"}
                                        />
                                    </div>

                                    <div className="contact-field">
                                        <label htmlFor="cf-email">
                                            Email Address
                                        </label>
                                        <input
                                            id="cf-email"
                                            type="email"
                                            value={email}
                                            onChange={(e) =>
                                                setEmail(e.target.value)
                                            }
                                            placeholder="your@email.com"
                                            required
                                            disabled={state === "sending"}
                                        />
                                    </div>

                                    <div className="contact-field">
                                        <label htmlFor="cf-message">
                                            Message
                                        </label>
                                        <textarea
                                            id="cf-message"
                                            value={message}
                                            onChange={(e) =>
                                                setMessage(e.target.value)
                                            }
                                            placeholder="Briefly describe what you're looking for…"
                                            rows={5}
                                            required
                                            disabled={state === "sending"}
                                        />
                                    </div>

                                    {state === "error" && (
                                        <p className="contact-error">
                                            Something went wrong. Please email
                                            us directly at{" "}
                                            <a
                                                href={`mailto:${siteSettings.email}`}
                                            >
                                                {siteSettings.email}
                                            </a>
                                            .
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        className="button button-primary contact-submit"
                                        disabled={
                                            state === "sending" ||
                                            !name ||
                                            !email ||
                                            !message
                                        }
                                    >
                                        {state === "sending"
                                            ? "Sending…"
                                            : "Send message"}
                                        {state !== "sending" && (
                                            <ArrowUpRight size={16} />
                                        )}
                                    </button>
                                </form>
                            )}
                        </div>

                        <div className="contact-project-cta">
                            <p>
                                Need a full project quote?{" "}
                                <Link
                                    href="/start-project"
                                    className="contact-inline-link"
                                >
                                    Use our Project Starter
                                </Link>{" "}
                                for a structured brief with timelines, budget,
                                and service selection.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
