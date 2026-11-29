import { notFound } from "next/navigation";
import { careerOpenings } from "@/data/careers";
import CareerApplicationForm from "./CareerApplicationForm";

export default async function ApplyForCareerPage({
    params,
}: {
    params: Promise<{ jobId: string }>;
}) {
    const { jobId } = await params;
    const job = careerOpenings.find(
        (opening) => opening.id === jobId && opening.is_visible,
    );
    if (!job) notFound();
    return <CareerApplicationForm job={job} />;
}
