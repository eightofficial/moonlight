import { getChatbotResponse } from "@/lib/chatbot";

export async function POST(request) {
  try {
    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const history = Array.isArray(body?.history)
      ? body.history
          .slice(-10)
          .filter(
            (item) =>
              (item?.role === "user" || item?.role === "bot") &&
              typeof item?.text === "string",
          )
          .map((item) => ({
            role: item.role,
            text: item.text.trim().slice(0, 500),
          }))
      : [];

    if (!message) {
      return Response.json(
        { error: "Please enter a message." },
        { status: 400 },
      );
    }

    if (message.length > 500) {
      return Response.json(
        { error: "Please keep your message under 500 characters." },
        { status: 400 },
      );
    }

    const result = getChatbotResponse(message, history);
    const product = result.product
      ? {
          name: result.product.name,
          slug: result.product.slug,
          image: result.product.images?.[0] || "",
        }
      : null;

    return Response.json({ reply: result.reply, product });
  } catch {
    return Response.json(
      { error: "Unable to read your message. Please try again." },
      { status: 400 },
    );
  }
}
