export type CareerOpening = {
    id: string;
    title: string;
    location: string;
    type: string;
    description: string;
    is_visible: boolean;
};

export const careerOpenings: CareerOpening[] = [
    {
        id: "career-1",
        title: "Full-Stack Web Developer (MERN)",
        location: "Remote / Lahore, Pakistan",
        type: "Full-Time",
        description:
            "We are looking for a skilled MERN-stack developer to join our growing engineering team. You will work on client-facing web applications, SaaS platforms, and automation systems.",
        is_visible: true,
    },
];
