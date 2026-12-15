"use client";

import { Check, Circle } from "lucide-react";
import { getPasswordPolicyStatus } from "@/lib/password-policy";

export function PasswordRequirements({ password }: { password: string }) {
    const status = getPasswordPolicyStatus(password);
    const requirements = [
        { label: "At least 8 characters", met: status.length },
        { label: "One capital letter (A–Z)", met: status.uppercase },
        { label: "One number (0–9)", met: status.number },
        { label: "One symbol (such as ! or #)", met: status.symbol },
        { label: "No more than 128 characters", met: status.maxLength },
    ];

    return (
        <ul
            aria-label="Password requirements"
            aria-live="polite"
            className="password-requirements"
        >
            {requirements.map(({ label, met }) => (
                <li
                    key={label}
                    className={met ? "password-requirement-met" : ""}
                >
                    {met ? <Check size={13} /> : <Circle size={11} />}
                    <span>{label}</span>
                </li>
            ))}
        </ul>
    );
}
