import { NextResponse } from "next/server";
import webpush from "web-push";

import connectDB from "@/db/mongodb/db";
import GlobalQuery from "@/db/mongodb/globalQuery";
import { addNotification, markDelivered } from "@/services/admin/notification/webpush";
import { getSubscription } from "@/services/admin/notification/subscription";
import { sendGlobalQueryEmail } from "@/services/admin/noadmailer/noadmailer";

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT || "mailto:ifyouthinkiamher@gmail.com",
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
    "BALi_sJ5bAV8rAXH1OAg8LN68D5t4FWs9jO2r8StLpGJGKcMGC4-7QI2PONkWgOuxs-wWfzTG60nTgbriRWTEd4",
  process.env.VAPID_PRIVATE_KEY ||
    "uZgNvCdUJmjcR6Xsxd1Jbd3O5EggTJUB0t_SxecP0uQ",
);

function cleanPhone(phone) {
  return String(phone || "").trim();
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

const CONSENT_TEXT =
  "I consent to Moonlight Machinery processing my phone number only to respond to this request.";
const DEFAULT_MESSAGE = "They are interested to connect.";

const rateLimit = new Map();

async function notifyAdmin(query) {
  const notification = await addNotification({
    title: "New website query",
    body: `Phone: ${query.phone}\nPage: ${query.pageUrl || "Not available"}`,
    url: "/admin",
  });

  const subscription = await getSubscription();
  if (!subscription) return;

  try {
    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: notification.title,
        body: notification.body,
        url: notification.url,
      }),
    );
    await markDelivered(notification.id);
  } catch (error) {
    console.error("Global query push notification error:", error);
  }
}

function isRateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const limit = 5;

  for (const [key, times] of rateLimit.entries()) {
    if (!times.some((time) => now - time < windowMs)) {
      rateLimit.delete(key);
    }
  }

  const recent = (rateLimit.get(ip) || []).filter((time) => now - time < windowMs);

  if (recent.length >= limit) {
    return true;
  }

  recent.push(now);
  rateLimit.set(ip, recent);
  return false;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const submissionId = String(body.submissionId || "").trim();
    const phone = cleanPhone(body.phone);
    const pageUrl = String(body.pageUrl || "").trim();
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    if (
      submissionId.length > 128 ||
      !submissionId ||
      !isValidPhone(phone) ||
      phone.length > 32 ||
      body.consent !== true ||
      body.website ||
      pageUrl.length > 2000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid phone number is required.",
        },
        { status: 400 },
      );
    }

    let originHost;
    try {
      originHost = origin ? new URL(origin).host : null;
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request origin." },
        { status: 403 },
      );
    }

    if (origin && host && originHost !== host) {
      return NextResponse.json(
        { success: false, message: "Invalid request origin." },
        { status: 403 },
      );
    }

    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many requests. Please try again later.",
        },
        { status: 429 },
      );
    }

    await connectDB();

    let query = await GlobalQuery.findOne({ submissionId });
    let createdQuery = false;

    if (!query) {
      try {
        query = await GlobalQuery.create({
          submissionId,
          phone,
          message: DEFAULT_MESSAGE,
          pageUrl,
          consent: true,
          consentText: CONSENT_TEXT,
          consentAt: new Date(),
          source: "global-query-popup",
          expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
        });
        createdQuery = true;
      } catch (error) {
        if (error?.code !== 11000) {
          throw error;
        }
        query = await GlobalQuery.findOne({ submissionId });
      }
    }

    if (!query) {
      throw new Error("Unable to save the query.");
    }

    if (createdQuery) {
      try {
        await notifyAdmin(query);
      } catch (error) {
        console.error("Global query admin notification error:", error);
      }
    }

    if (!query.emailSent) {
      try {
        await sendGlobalQueryEmail({
          name: query.name,
          phone: query.phone,
          message: query.message,
          pageUrl: query.pageUrl,
          submittedAt: query.createdAt,
        });
        query.emailSent = true;
        await query.save();
      } catch (error) {
        console.error("Global query email error:", error);
        return NextResponse.json(
          {
            success: true,
            emailSent: false,
            message: "Your query was saved. Email notification is pending.",
          },
          { status: 202 },
        );
      }
    }

    return NextResponse.json({
      success: true,
      emailSent: true,
      message: "Your query has been submitted successfully.",
    });
  } catch (error) {
    console.error("Global query API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit your query. Please try again.",
      },
      { status: 500 },
    );
  }
}
