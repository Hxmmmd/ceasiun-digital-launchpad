"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Upload } from "lucide-react";
import { Layout, PageIntro } from "@/components/site";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CareerOpening } from "@/data/careers";
import {
    createJobApplication,
    type JobApplication,
} from "@/lib/team-inquiries";

const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#00e5bf]";

function readFile(file: File) {
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () =>
            reject(new Error("The selected resume could not be read."));
        reader.readAsDataURL(file);
    });
}

export default function CareerApplicationForm({ job }: { job: CareerOpening }) {
    const [applicantName, setApplicantName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [experience, setExperience] = useState("");
    const [coverLetter, setCoverLetter] = useState("");
    const [resume, setResume] = useState<File | null>(null);
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSaving(true);
        try {
            if (resume && resume.size > 2 * 1024 * 1024)
                throw new Error("Please choose a resume smaller than 2 MB.");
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
                resumeName: resume?.name ?? "",
                resumeDataUrl: resume ? await readFile(resume) : "",
                coverLetter: coverLetter.trim(),
                internalNotes: "",
            };
            createJobApplication(record);
            setSubmitted(true);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Your application could not be saved in this browser.",
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Layout>
            <PageIntro
                eyebrow="Careers · Application"
                title={
                    submitted
                        ? "Application received."
                        : `Apply for ${job.title}`
                }
                copy={
                    submitted
                        ? "Thank you for your interest. Your application is saved in this browser for the team to review."
                        : `${job.location} · ${job.type}. Share your details and a short introduction with our team.`
                }
            />
            <section className="section shell">
                {submitted ? (
                    <div className="form-success">
                        <CheckCircle2 />
                        <h2>Thanks, {applicantName}.</h2>
                        <p>
                            Your application for {job.title} has been recorded.
                        </p>
                        <Link href="/careers">Return to Careers</Link>
                    </div>
                ) : (
                    <form
                        onSubmit={(event) => void submit(event)}
                        className="mx-auto grid max-w-3xl gap-4 rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-7"
                    >
                        <Link
                            href="/careers"
                            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
                        >
                            <ArrowLeft size={15} /> Back to open roles
                        </Link>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="text-sm text-slate-300">
                                Full name *
                                <Input
                                    required
                                    value={applicantName}
                                    onChange={(event) =>
                                        setApplicantName(event.target.value)
                                    }
                                />
                            </label>
                            <label className="text-sm text-slate-300">
                                Email *
                                <Input
                                    required
                                    type="email"
                                    value={email}
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                />
                            </label>
                            <label className="text-sm text-slate-300">
                                Phone *
                                <Input
                                    required
                                    type="tel"
                                    value={phone}
                                    onChange={(event) =>
                                        setPhone(event.target.value)
                                    }
                                />
                            </label>
                            <label className="text-sm text-slate-300">
                                Relevant experience *
                                <Input
                                    required
                                    value={experience}
                                    onChange={(event) =>
                                        setExperience(event.target.value)
                                    }
                                    placeholder="e.g. 3 years"
                                />
                            </label>
                        </div>
                        <label className="text-sm text-slate-300">
                            Cover letter / introduction
                            <Textarea
                                rows={5}
                                value={coverLetter}
                                onChange={(event) =>
                                    setCoverLetter(event.target.value)
                                }
                                placeholder="Tell us what you have worked on and why this role interests you."
                            />
                        </label>
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-300">
                            <Upload size={18} className="text-[#00e5bf]" />
                            <span>
                                {resume ? resume.name : "Attach resume / CV"}
                                <small className="mt-1 block text-xs text-slate-500">
                                    PDF, DOC, or DOCX · up to 2 MB · optional
                                </small>
                            </span>
                            <input
                                className="sr-only"
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(event) =>
                                    setResume(event.target.files?.[0] ?? null)
                                }
                            />
                        </label>
                        {error && (
                            <p role="alert" className="text-sm text-red-300">
                                {error}
                            </p>
                        )}
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-fit rounded-lg bg-[#00e5bf] px-5 py-2.5 text-sm font-semibold text-[#06130f] disabled:opacity-50"
                        >
                            {saving
                                ? "Saving application…"
                                : "Submit application"}
                        </button>
                    </form>
                )}
            </section>
        </Layout>
    );
}
