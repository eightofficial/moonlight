import nodemailer from 'nodemailer'

function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function createTransporter() {
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.NEXT_APP_SMPT_USER;
    const pass = process.env.NEXT_APP_SMPT_PASS;

    if (!user || !pass) {
        throw new Error("SMTP credentials are not configured");
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port,
        secure: port === 465,
        auth: { user, pass },
    });
}

export const sendGlobalQueryEmail = async ({
    name,
    phone,
    message,
    pageUrl,
    submittedAt,
}) => {
    const transporter = createTransporter();
    const safeName = escapeHtml(name || "Website visitor");
    const safePhone = escapeHtml(phone);
    const safeMessage = escapeHtml(message || "No message provided");
    const safePageUrl = escapeHtml(pageUrl || "Not available");
    const safeSubmittedAt = escapeHtml(
        submittedAt ? new Date(submittedAt).toLocaleString("en-IN") : "Not available",
    );
    const subjectName = String(name || phone || "Website visitor")
        .replace(/[\r\n]+/g, " ")
        .slice(0, 80);

    await transporter.sendMail({
        from: `"Moonlight Machinery" <${process.env.NEXT_APP_SMPT_USER}>`,
        to: process.env.NEXT_APP_SMPT_TO_USER || process.env.NEXT_APP_SMPT_USER,
        subject: `New website query from ${subjectName}`,
        html: `
            <h2>New Website Query</h2>
            <p><strong>Name:</strong> ${safeName}</p>
            <p><strong>Phone:</strong> ${safePhone}</p>
            <p><strong>Message:</strong> ${safeMessage}</p>
            <p><strong>Submitted page:</strong> ${safePageUrl}</p>
            <p><strong>Submitted at:</strong> ${safeSubmittedAt}</p>
        `,
        text: [
            "New Website Query",
            `Name: ${name || "Website visitor"}`,
            `Phone: ${phone}`,
            `Message: ${message || "No message provided"}`,
            `Submitted page: ${pageUrl || "Not available"}`,
            `Submitted at: ${submittedAt ? new Date(submittedAt).toLocaleString("en-IN") : "Not available"}`,
        ].join("\n"),
    });

    return { success: true };
};


export const codeSend = async({email,code})=>{
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || "smtp.gmail.com",
            port: process.env.SMTP_PORT || 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.NEXT_APP_SMPT_USER,
                pass: process.env.NEXT_APP_SMPT_PASS,
            },
        });

        const mailOptions = {
            from: process.env.NEXT_APP_SMPT_USER,
            to: email,
            subject: 'Your Verification Code',
            text: `Your verification code is: ${code}`,
        };

        await transporter.sendMail(mailOptions);
        return { success: true, message: 'Verification code sent successfully.' };
    } catch (error) {
        console.error('Error sending verification code:', error);
        return { success: false, message: 'Failed to send verification code.' };
    }
} 