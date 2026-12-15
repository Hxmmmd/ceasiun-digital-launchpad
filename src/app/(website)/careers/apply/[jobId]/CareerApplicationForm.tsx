"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
    ArrowLeft, CheckCircle2, ChevronRight,
    MapPin, TrendingUp, Users, Briefcase,
    Star, Shield, Zap, MessageSquare, Target,
} from "lucide-react";
import { Layout, PageIntro } from "@/components/site";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CareerOpening } from "@/data/careers";
import { createJobApplication, type JobApplication } from "@/lib/team-inquiries";

/* ── Generic form (kept for future non-affiliate positions) ── */
function GenericApplicationForm({ job }: { job: CareerOpening }) {
    const [applicantName, setApplicantName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [experience, setExperience] = useState("");
    const [coverLetter, setCoverLetter] = useState("");
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setSaving(true);
        try {
            const record: JobApplication = {
                id: `application-${crypto.randomUUID()}`,
                applicantName: applicantName.trim(),
                position: job.title,
                positionId: job.id,
                email: email.trim(),
                phone: phone.trim(),
                experience: experience.trim(),
                applicationDate: new Date().toISOString(),
                status: "New",
                resumeName: "",
                resumeDataUrl: "",
                coverLetter: coverLetter.trim(),
                internalNotes: "",
            };
            createJobApplication(record);
            setSubmitted(true);
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Could not save application.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Layout>
            <PageIntro
                eyebrow="Careers · Application"
                title={submitted ? "Application received." : `Apply for ${job.title}`}
                copy={submitted
                    ? "Thank you for your interest. Your application has been recorded."
                    : `${job.location} · ${job.type}.`}
            />
            <section className="section shell">
                {submitted ? (
                    <div className="form-success">
                        <CheckCircle2 />
                        <h2>Thanks, {applicantName}.</h2>
                        <p>Your application for {job.title} has been recorded.</p>
                        <Link href="/careers">Return to Careers</Link>
                    </div>
                ) : (
                    <form onSubmit={(e) => void submit(e)} className="mx-auto grid max-w-3xl gap-4 rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-7">
                        <Link href="/careers" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
                            <ArrowLeft size={15} /> Back to open roles
                        </Link>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="text-sm text-slate-300">Full name *<Input required value={applicantName} onChange={e => setApplicantName(e.target.value)} /></label>
                            <label className="text-sm text-slate-300">Email *<Input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
                            <label className="text-sm text-slate-300">Phone *<Input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} /></label>
                            <label className="text-sm text-slate-300">Years of experience *<Input required value={experience} onChange={e => setExperience(e.target.value)} placeholder="e.g. 3 years" /></label>
                        </div>
                        <label className="text-sm text-slate-300">Cover letter<Textarea rows={5} value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Tell us about yourself." /></label>
                        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
                        <button type="submit" disabled={saving} className="w-fit rounded-lg bg-[#00e5bf] px-5 py-2.5 text-sm font-semibold text-[#06130f] disabled:opacity-50">
                            {saving ? "Saving…" : "Submit application"}
                        </button>
                    </form>
                )}
            </section>
        </Layout>
    );
}

/* ── Affiliate-specific constants ── */
const BUSINESS_TYPES = [
    "Small Businesses", "Startups", "E-commerce Businesses",
    "Retail Businesses", "Restaurants & Hospitality",
    "Manufacturing & Industrial", "Established Companies", "Other",
];

const SERVICES = [
    "Website Development", "E-commerce Development", "Custom Software Development",
    "Mobile App Development", "Branding", "Digital Marketing",
    "Social Media Management", "AI Automation", "Managed Technology Services", "Other",
];

const partnerStages = [
    { num: "01", title: "Apply", desc: "Submit your details, location, and how you plan to find clients." },
    { num: "02", title: "Review & Introduction", desc: "Our team reviews your application and contacts suitable applicants." },
    { num: "03", title: "Guidance & Onboarding", desc: "You receive service information, sales material, and guidance from our team." },
    { num: "04", title: "Find Clients", desc: "Identify and approach businesses in your local market." },
    { num: "05", title: "Connect With Ceasiun", desc: "Introduce qualified, interested businesses to our team." },
    { num: "06", title: "Earn Commission", desc: "Earn 20–30% commission when an introduced client converts to an eligible project." },
];

function MultiSelect({ label, options, selected, onChange }: {
    label: string; options: string[]; selected: string[]; onChange: (v: string[]) => void;
}) {
    const toggle = (opt: string) =>
        onChange(selected.includes(opt) ? selected.filter(o => o !== opt) : [...selected, opt]);
    return (
        <div className="aff-multiselect">
            <span className="aff-field-label">{label}</span>
            <div className="aff-tags-wrap">
                {options.map(opt => (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => toggle(opt)}
                        className={`aff-tag${selected.includes(opt) ? " aff-tag--on" : ""}`}
                        aria-pressed={selected.includes(opt)}
                    >
                        {selected.includes(opt) && <CheckCircle2 size={12} />}
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
}

/* ── Main affiliate form ── */
function AffiliateApplicationForm({ job }: { job: CareerOpening }) {
    const [step, setStep] = useState(0); // 0 = details page, 1 = form
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [country, setCountry] = useState("");
    const [city, setCity] = useState("");
    const [outreachArea, setOutreachArea] = useState("");
    const [experienceLevel, setExperienceLevel] = useState("");
    const [relevantExp, setRelevantExp] = useState("");
    const [businessTypes, setBusinessTypes] = useState<string[]>([]);
    const [serviceComfort, setServiceComfort] = useState<string[]>([]);
    const [acquisitionStrategy, setAcquisitionStrategy] = useState("");
    const [motivation, setMotivation] = useState("");
    const [additionalInfo, setAdditionalInfo] = useState("");

    const submit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setSaving(true);
        try {
            if (!name.trim() || !email.trim() || !phone.trim() || !country.trim() || !city.trim())
                throw new Error("Please fill in all required fields.");
            if (!acquisitionStrategy.trim())
                throw new Error("Please describe your client acquisition strategy.");
            if (!motivation.trim())
                throw new Error("Please tell us why you're interested in this opportunity.");
            const record: JobApplication = {
                id: `application-${crypto.randomUUID()}`,
                applicantName: name.trim(),
                position: job.title,
                positionId: job.id,
                email: email.trim(),
                phone: phone.trim(),
                experience: experienceLevel,
                applicationDate: new Date().toISOString(),
                status: "New",
                resumeName: "",
                resumeDataUrl: "",
                coverLetter: motivation.trim(),
                internalNotes: "",
                country: country.trim(),
                city: city.trim(),
                outreachArea: outreachArea.trim(),
                experienceLevel,
                businessTypes,
                serviceComfort,
                acquisitionStrategy: acquisitionStrategy.trim(),
                motivation: motivation.trim(),
                additionalInfo: [relevantExp.trim(), additionalInfo.trim()].filter(Boolean).join("\n\n"),
            };
            createJobApplication(record);
            setSubmitted(true);
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Could not save application.");
        } finally {
            setSaving(false);
        }
    };

    if (submitted) {
        return (
            <Layout>
                <section className="aff-success-page">
                    <div className="aff-success-inner">
                        <div className="aff-success-icon"><CheckCircle2 size={40} /></div>
                        <h1>Application received.</h1>
                        <p>Thanks, {name}. We&rsquo;ll review your application and reach out to suitable candidates directly.</p>
                        <Link href="/careers" className="button button-primary">Back to Careers</Link>
                    </div>
                </section>
            </Layout>
        );
    }

    if (step === 0) {
        return (
            <Layout>
                {/* ── Job detail hero ── */}
                <section className="aff-detail-hero">
                    <div className="shell aff-detail-hero-inner">
                        <Link href="/careers" className="aff-back-link"><ArrowLeft size={15} /> Open positions</Link>
                        <div className="aff-detail-badges">
                            <span className="aff-badge aff-badge--commission">Commission-Based</span>
                            <span className="aff-badge">Independent Partnership</span>
                            <span className="aff-badge">Local Business Outreach</span>
                        </div>
                        <h1>Local Affiliate <br /><em>Marketing Partner</em></h1>
                        <p className="aff-detail-lede">Identify local businesses, introduce Ceasiun&rsquo;s services, and earn 20–30% commission on every project you bring in.</p>
                        <div className="aff-detail-meta">
                            <span><MapPin size={14} /> Your City, Anywhere</span>
                            <span><TrendingUp size={14} /> 20–30% Commission</span>
                            <span><Users size={14} /> Independent</span>
                        </div>
                        <button onClick={() => setStep(1)} className="button button-primary aff-apply-cta">
                            Apply Now <ChevronRight size={16} />
                        </button>
                    </div>
                </section>

                {/* ── About the opportunity ── */}
                <section className="new-section aff-about-section">
                    <div className="shell aff-two-col">
                        <div className="aff-about-text">
                            <p className="eyebrow">About this opportunity</p>
                            <h2>Bring clients. <em>Earn commission.</em></h2>
                            <p>Ceasiun is looking for motivated individuals who can independently approach businesses in their local markets, identify potential clients, and connect them with our team.</p>
                            <p>You don&rsquo;t need to be a developer or manage technical projects. Your job is client acquisition — finding businesses that need digital services and making the introduction.</p>
                            <p>Ceasiun provides the guidance, service information, and sales materials. You bring the conversations.</p>
                        </div>
                        <div className="aff-about-cards">
                            <div className="aff-about-card">
                                <TrendingUp size={20} className="aff-about-card-icon" />
                                <h4>Performance-Based Earnings</h4>
                                <p>Earn 20–30% commission on eligible projects you bring in. No cap on how many clients you can acquire.</p>
                            </div>
                            <div className="aff-about-card">
                                <Shield size={20} className="aff-about-card-icon" />
                                <h4>Full Support from Ceasiun</h4>
                                <p>We provide service information, sales materials, and guidance. You are never on your own.</p>
                            </div>
                            <div className="aff-about-card">
                                <Zap size={20} className="aff-about-card-icon" />
                                <h4>Flexible &amp; Independent</h4>
                                <p>Work on your own schedule, in your own city, using whatever outreach approach suits you.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Partnership stages ── */}
                <section className="new-section aff-stages-section">
                    <div className="shell">
                        <div className="section-intro compact" style={{ marginBottom: "3rem" }}>
                            <p className="eyebrow">How it works</p>
                            <h2>Six steps from <em>application to earnings.</em></h2>
                        </div>
                        <div className="aff-stages-grid">
                            {partnerStages.map((s) => (
                                <div key={s.num} className="aff-stage-card">
                                    <span className="aff-stage-num">{s.num}</span>
                                    <h4>{s.title}</h4>
                                    <p>{s.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── Responsibilities ── */}
                <section className="new-section aff-resp-section">
                    <div className="shell">
                        <div className="section-intro compact" style={{ marginBottom: "3rem" }}>
                            <p className="eyebrow">What you&rsquo;ll do</p>
                            <h2>Your responsibilities <em>as a partner.</em></h2>
                        </div>
                        <div className="aff-resp-grid">
                            {[
                                { icon: Target, title: "Local Business Prospecting", desc: "Identify businesses in your city that may benefit from Ceasiun's services — websites, apps, marketing, automation, and more." },
                                { icon: MessageSquare, title: "Client Outreach", desc: "Approach potential clients through direct visits, calls, WhatsApp, networking, or social media." },
                                { icon: Briefcase, title: "Business Requirements Identification", desc: "Understand the basic needs of a potential client and identify which Ceasiun services may be relevant." },
                                { icon: Star, title: "Service Introduction", desc: "Introduce Ceasiun using the information and guidance our team provides. Communicate the value clearly." },
                                { icon: Users, title: "Qualified Lead Generation", desc: "Connect interested businesses with Ceasiun and share the relevant client information and requirements." },
                                { icon: ChevronRight, title: "Client Coordination", desc: "Assist with initial communication so the Ceasiun team can continue the sales and project discussion." },
                            ].map(({ icon: Icon, title, desc }) => (
                                <div key={title} className="aff-resp-card">
                                    <div className="aff-resp-icon"><Icon size={18} strokeWidth={1.7} /></div>
                                    <div>
                                        <h4>{title}</h4>
                                        <p>{desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── Commission explained ── */}
                <section className="new-section aff-commission-section">
                    <div className="shell aff-commission-inner">
                        <div className="aff-commission-text">
                            <p className="eyebrow">Commission structure</p>
                            <h2>How you <em>earn.</em></h2>
                            <p>This is a performance-based opportunity. You earn commission when a business you introduced converts into an eligible project with Ceasiun.</p>
                            <ul className="aff-commission-points">
                                <li><CheckCircle2 size={15} /> Commission starts at <strong>20%</strong> and can reach <strong>30%</strong>, depending on the project.</li>
                                <li><CheckCircle2 size={15} /> The exact percentage is agreed before the relevant project engagement is finalized.</li>
                                <li><CheckCircle2 size={15} /> Commission is not paid for unqualified leads or introductions that don&rsquo;t convert.</li>
                                <li><CheckCircle2 size={15} /> There is no cap on how many clients you can bring in.</li>
                            </ul>
                        </div>
                        <div className="aff-commission-visual">
                            <div className="aff-comm-card aff-comm-card--large">
                                <span className="aff-comm-pct">20–30%</span>
                                <span className="aff-comm-label">Commission Range</span>
                                <span className="aff-comm-sub">On eligible projects</span>
                            </div>
                            <div className="aff-comm-card">
                                <span className="aff-comm-pct aff-comm-pct--sm">No cap</span>
                                <span className="aff-comm-label">On client acquisitions</span>
                            </div>
                            <div className="aff-comm-card">
                                <span className="aff-comm-pct aff-comm-pct--sm">0</span>
                                <span className="aff-comm-label">Monthly salary required</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Who should apply ── */}
                <section className="new-section aff-who-section">
                    <div className="shell">
                        <div className="section-intro compact" style={{ marginBottom: "3rem" }}>
                            <p className="eyebrow">Who should apply</p>
                            <h2>This opportunity is for <em>you</em> if&hellip;</h2>
                        </div>
                        <div className="aff-who-grid">
                            {[
                                "You're comfortable approaching local business owners",
                                "You communicate clearly and confidently",
                                "You can independently identify potential clients",
                                "You understand basic business and marketing concepts",
                                "You have a local network or the ability to build one",
                                "You're motivated by performance-based earnings",
                            ].map(text => (
                                <div key={text} className="aff-who-item">
                                    <CheckCircle2 size={16} className="aff-who-check" />
                                    <span>{text}</span>
                                </div>
                            ))}
                        </div>
                        <p className="aff-who-note">Previous experience in sales, marketing, or business development is beneficial but not required. Students, freelancers, independent marketers, and anyone with a strong local network are welcome to apply.</p>
                    </div>
                </section>

                {/* ── CTA to form ── */}
                <section className="new-section aff-cta-section">
                    <div className="shell aff-cta-inner">
                        <h2>Ready to start <em>building your commission?</em></h2>
                        <p>Fill in a short application. No CV required. No technical knowledge necessary.</p>
                        <button onClick={() => setStep(1)} className="button button-primary">
                            Apply Now <ChevronRight size={16} />
                        </button>
                    </div>
                </section>
            </Layout>
        );
    }

    // step === 1: Application form
    return (
        <Layout>
            <section className="aff-form-page">
                <div className="shell aff-form-wrap">
                    <button type="button" onClick={() => setStep(0)} className="aff-back-link">
                        <ArrowLeft size={15} /> Back to opportunity details
                    </button>
                    <div className="aff-form-header">
                        <p className="eyebrow">Apply</p>
                        <h1>Local Affiliate Marketing Partner</h1>
                        <p>Commission-based · Independent partnership · Your city</p>
                    </div>
                    <form onSubmit={(e) => void submit(e)} className="aff-form">
                        {/* Section 1: Personal */}
                        <div className="aff-form-section">
                            <h3 className="aff-form-section-title">Personal Information</h3>
                            <div className="aff-form-row">
                                <label className="aff-label">Full Name *<Input required value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" /></label>
                                <label className="aff-label">Email Address *<Input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
                            </div>
                            <label className="aff-label">Phone / WhatsApp Number *<Input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+92 300 1234567" /></label>
                        </div>

                        {/* Section 2: Location */}
                        <div className="aff-form-section">
                            <h3 className="aff-form-section-title">Your Location</h3>
                            <div className="aff-form-row">
                                <label className="aff-label">Country *<Input required value={country} onChange={e => setCountry(e.target.value)} placeholder="e.g. Pakistan" /></label>
                                <label className="aff-label">City *<Input required value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Karachi" /></label>
                            </div>
                            <label className="aff-label">Local Outreach Area <span className="aff-optional">(optional)</span><Input value={outreachArea} onChange={e => setOutreachArea(e.target.value)} placeholder="e.g. SITE Industrial Area, Defence, Gulshan" /></label>
                        </div>

                        {/* Section 3: Experience */}
                        <div className="aff-form-section">
                            <h3 className="aff-form-section-title">Experience &amp; Background</h3>
                            <div className="aff-exp-options">
                                <span className="aff-field-label">Do you have previous experience in sales, marketing, or business development? *</span>
                                {[
                                    { value: "professional", label: "Yes, professional experience" },
                                    { value: "some", label: "Some practical experience" },
                                    { value: "none", label: "No formal experience, but I can approach businesses confidently" },
                                ].map(opt => (
                                    <label key={opt.value} className="aff-radio-label">
                                        <input type="radio" name="expLevel" value={opt.value} checked={experienceLevel === opt.value} onChange={() => setExperienceLevel(opt.value)} required />
                                        {opt.label}
                                    </label>
                                ))}
                            </div>
                            <label className="aff-label">Briefly describe any relevant experience <span className="aff-optional">(optional)</span>
                                <Textarea rows={3} value={relevantExp} onChange={e => setRelevantExp(e.target.value)} placeholder="Previous sales roles, freelance work, local marketing, etc." />
                            </label>
                        </div>

                        {/* Section 4: Acquisition strategy */}
                        <div className="aff-form-section">
                            <h3 className="aff-form-section-title">Client Acquisition Strategy</h3>
                            <label className="aff-label">How do you plan to find and approach potential clients? *
                                <Textarea required rows={4} value={acquisitionStrategy} onChange={e => setAcquisitionStrategy(e.target.value)} placeholder="e.g. I plan to visit local businesses directly, contact owners via WhatsApp, and leverage my existing professional network..." />
                            </label>
                            <MultiSelect
                                label="What types of businesses can you approach?"
                                options={BUSINESS_TYPES}
                                selected={businessTypes}
                                onChange={setBusinessTypes}
                            />
                            <MultiSelect
                                label="Which Ceasiun services do you feel comfortable introducing?"
                                options={SERVICES}
                                selected={serviceComfort}
                                onChange={setServiceComfort}
                            />
                        </div>

                        {/* Section 5: Motivation */}
                        <div className="aff-form-section">
                            <h3 className="aff-form-section-title">Your Interest</h3>
                            <label className="aff-label">Why are you interested in becoming a Ceasiun Affiliate Marketing Partner? *
                                <Textarea required rows={4} value={motivation} onChange={e => setMotivation(e.target.value)} placeholder="Tell us what attracts you to this opportunity and why you think you'd be a good fit." />
                            </label>
                            <label className="aff-label">Anything else you&rsquo;d like to share? <span className="aff-optional">(optional)</span>
                                <Textarea rows={3} value={additionalInfo} onChange={e => setAdditionalInfo(e.target.value)} placeholder="Any other relevant information." />
                            </label>
                        </div>

                        {error && <p role="alert" className="aff-form-error">{error}</p>}
                        <div className="aff-form-actions">
                            <button type="button" onClick={() => setStep(0)} className="button">&larr; Back</button>
                            <button type="submit" disabled={saving} className="button button-primary">
                                {saving ? "Submitting…" : "Submit Application"}
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </Layout>
    );
}

/* ── Entry point: route to correct form ── */
export default function CareerApplicationForm({ job }: { job: CareerOpening }) {
    if (job.id === "affiliate-marketer") return <AffiliateApplicationForm job={job} />;
    return <GenericApplicationForm job={job} />;
}
