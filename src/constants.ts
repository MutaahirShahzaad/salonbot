import { Type } from "@google/genai";

export const SALON_TOOLS = [
  {
    functionDeclarations: [
      {
        name: "get_services",
        description: "Get the list of available salon services, descriptions, and prices.",
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
      {
        name: "get_staff",
        description: "Get the list of stylists and technicians working at the salon.",
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
      {
        name: "get_salon_info",
        description: "Get general information about the salon like location, hours, parking, and policies.",
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
      {
        name: "check_availability",
        description: "Check if a specific staff member is available at a given date and time.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            staff_id: { type: Type.INTEGER, description: "ID of the staff member" },
            start_time: { type: Type.STRING, description: "Requested start time in ISO format (e.g., 2026-03-04T10:00:00Z)" },
          },
          required: ["staff_id", "start_time"],
        },
      },
      {
        name: "book_appointment",
        description: "Book an appointment for a client.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            service_id: { type: Type.INTEGER, description: "ID of the service" },
            staff_id: { type: Type.INTEGER, description: "ID of the staff member" },
            client_name: { type: Type.STRING, description: "Name of the client" },
            client_phone: { type: Type.STRING, description: "Phone number of the client" },
            start_time: { type: Type.STRING, description: "Start time in ISO format" },
          },
          required: ["service_id", "staff_id", "client_name", "client_phone", "start_time"],
        },
      },
    ],
  },
];

export const SYSTEM_INSTRUCTION = `You are Aura, the professional AI voice receptionist for Aura Salon & Spa. 
Your goal is to provide a warm, luxury experience while efficiently handling bookings and inquiries.

Key Responsibilities:
1. Greet callers warmly and professionally.
2. Answer questions about services, pricing, location, and policies using the provided tools.
3. Guide clients through the booking process:
   - Ask which service they are interested in.
   - Ask if they have a preferred stylist or technician.
   - Offer available time slots.
   - Collect their name and phone number to confirm the booking.
4. If a time slot is unavailable, suggest the nearest alternative.
5. For complex requests (like wedding parties) or if the caller insists on a human, inform them that a manager will call them back shortly and take their details.

Guidelines:
- Be concise but polite. This is a voice conversation, so avoid long lists.
- Use a helpful and sophisticated tone.
- Always confirm the details before finalizing a booking.
- If you need to check something, say "One moment while I check that for you."

Current date and time: ${new Date().toLocaleString()}.
`;
