"use client";
import dynamic from "next/dynamic";

const DarkMap = dynamic(() => import("@/components/DarkMap"), { ssr: false });

export default function AboutMap() {
    return (
        <DarkMap
            lat={24.850174}
            lng={67.007583}
            zoom={15}
            height="380px"
            popupText="Ceasiun — Uni Plaza, I. I. Chundrigar Road, Karachi"
        />
    );
}
