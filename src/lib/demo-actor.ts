import { cookies } from "next/headers";
import { isDemoMode, type DemoRole } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";

const allowed = new Set<DemoRole>([
    "Super Admin",
    "Admin",
    "Manager",
    "Sales Representative",
    "Employee",
]);
export async function getDemoActor() {
    if (!isDemoMode()) return null;
    const records = await getDemoBusinessRepository().read();
    const cookieId = (await cookies()).get("ceasiun_demo_actor")?.value;
    const chosen = records.employees.find(
        (person) =>
            person.id === cookieId && allowed.has(person.role as DemoRole),
    );
    const person = chosen || records.employees[0];
    return {
        id: person.id,
        name: person.name,
        email: person.email,
        role: person.role as DemoRole,
        isActive: true,
    };
}

export async function getDemoAdminActor() {
    if (!isDemoMode()) return null;
    const records = await getDemoBusinessRepository().read();
    const jar = await cookies();
    const activeId =
        jar.get("ceasiun_demo_actor")?.value || records.employees[0]?.id;
    const active = records.employees.find((person) => person.id === activeId);
    const rememberedId = jar.get("ceasiun_demo_manager")?.value;
    const remembered = records.employees.find(
        (person) =>
            person.id === rememberedId &&
            ["Super Admin", "Admin"].includes(String(person.role)),
    );
    const admin =
        active && ["Super Admin", "Admin"].includes(String(active.role))
            ? active
            : remembered;
    return admin
        ? {
              id: admin.id,
              name: admin.name,
              email: admin.email,
              role: admin.role as DemoRole,
              isActive: true,
          }
        : null;
}
