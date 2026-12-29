// Grievances from the public website (RFP section 7A, Contact page).
export type Grievance = {
  id: string;
  name: string;
  phone: string;
  email: string;
  category: string;
  reference: string;
  message: string;
  submittedOn: string;
  reply?: { text: string; at: string; by: string };
};

export const grievanceCategories = [
  "Subsidy application",
  "Single Window Clearance",
  "Installer or vendor",
  "Payment of subsidy",
  "Website or portal",
  "Other",
];

const digits = (s: string) => s.replace(/\D/g, "").slice(-10);

/** The number alone is not sufficient, because grievance numbers are easy to guess. */
export const findGrievance = (list: Grievance[], id: string, phone: string) =>
  list.find((g) => g.id === id.trim().toUpperCase() && digits(phone).length === 10 && digits(g.phone) === digits(phone));

export function seedGrievances(now = Date.now()): Grievance[] {
  const at = (daysAgo: number) => new Date(now - daysAgo * 24 * 60 * 60 * 1000).toISOString();
  const year = new Date(now).getFullYear();
  return [
    {
      id: `GRV-${year}-0002`,
      name: "Shilpa Kamat",
      phone: "9820067891",
      email: "shilpa.kamat@example.com",
      category: "Subsidy application",
      reference: "APP-2025-0588",
      message: "The site inspection of my rooftop solar system is complete, but the status did not change.",
      submittedOn: at(3),
    },
    {
      id: `GRV-${year}-0001`,
      name: "Aarav Naik",
      phone: "9820012345",
      email: "aarav.naik@example.com",
      category: "Payment of subsidy",
      reference: "APP-2025-0301",
      message: "I did not receive a message about the payment of my subsidy.",
      submittedOn: at(12),
      reply: { text: "The payment was completed. The transaction number is in your portal account.", at: at(9), by: "Ramakant Desai" },
    },
  ];
}
