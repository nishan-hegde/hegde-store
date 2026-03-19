// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Hegde Store — WhatsApp Business Cloud API Helper
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//
// SETUP STEPS BEFORE THIS WORKS:
// 1. Go to developers.facebook.com
// 2. Create App → Business type
// 3. Add WhatsApp product
// 4. Add your WhatsApp Business number
// 5. Get Phone Number ID and Access Token
// 6. Register these 5 templates in Meta:
//    - hegde_welcome
//    - hegde_forgot_password
//    - hegde_credit_added
//    - hegde_payment_received
//    - hegde_payment_reminder
// 7. Wait for template approval (1-24 hrs)
// 8. Replace YOUR_PHONE_NUMBER_ID
//    and YOUR_ACCESS_TOKEN below
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const WA_PHONE_NUMBER_ID = "YOUR_PHONE_NUMBER_ID";
const WA_ACCESS_TOKEN = "YOUR_ACCESS_TOKEN";
const WA_API_URL = `https://graph.facebook.com/v18.0/${WA_PHONE_NUMBER_ID}/messages`;

// ── Format phone: 91XXXXXXXXXX (no + sign) ──
function formatPhone(phone) {
    let cleaned = String(phone).replace(/[\s\-\+\(\)]/g, '');
    if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);
    if (cleaned.length === 10) cleaned = '91' + cleaned;
    if (!cleaned.startsWith('91')) cleaned = '91' + cleaned;
    return cleaned;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Core WhatsApp sender — sends template messages
// Never throws. Always returns { success, error }.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function sendWhatsApp(phone, templateName, parameters = []) {
    try {
        const to = formatPhone(phone);
        const body = {
            messaging_product: "whatsapp",
            to: to,
            type: "template",
            template: {
                name: templateName,
                language: { code: "kn" },
                components: parameters.length > 0
                    ? [{
                        type: "body",
                        parameters: parameters.map(val => ({
                            type: "text",
                            text: String(val)
                        }))
                    }]
                    : []
            }
        };

        const res = await fetch(WA_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${WA_ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        if (res.ok) {
            const data = await res.json();
            console.log(`✅ WhatsApp sent [${templateName}] to ${to}`, data);
            return { success: true, error: null };
        } else {
            const errData = await res.json().catch(() => ({}));
            const errMsg = errData?.error?.message || res.statusText;
            console.warn(`⚠️ WhatsApp failed [${templateName}] to ${to}:`, errMsg);
            return { success: false, error: errMsg };
        }
    } catch (err) {
        console.warn(`⚠️ WhatsApp error [${templateName}]:`, err.message);
        return { success: false, error: err.message };
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Send plain text message (24hr window only)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function sendWhatsAppText(phone, message) {
    try {
        const to = formatPhone(phone);
        const body = {
            messaging_product: "whatsapp",
            to: to,
            type: "text",
            text: { body: message }
        };

        const res = await fetch(WA_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${WA_ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        if (res.ok) {
            console.log(`✅ WhatsApp text sent to ${to}`);
            return { success: true, error: null };
        } else {
            const errData = await res.json().catch(() => ({}));
            const errMsg = errData?.error?.message || res.statusText;
            console.warn(`⚠️ WhatsApp text failed to ${to}:`, errMsg);
            return { success: false, error: errMsg };
        }
    } catch (err) {
        console.warn('⚠️ WhatsApp text error:', err.message);
        return { success: false, error: err.message };
    }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Template 1: Welcome message (new customer created)
// Template: hegde_welcome
// Params: {{1}}=name {{2}}=phone {{3}}=password
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export async function sendWelcomeMessage(phone, name, password) {
    return await sendWhatsApp(phone, 'hegde_welcome', [name, phone, password]);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Template 2: Forgot password — new password
// Template: hegde_forgot_password
// Params: {{1}}=password
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export async function sendForgotPasswordMessage(phone, password) {
    return await sendWhatsApp(phone, 'hegde_forgot_password', [password]);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Template 3: Credit entry (ಸಾಲ) added
// Template: hegde_credit_added
// Params: {{1}}=name {{2}}=amount {{3}}=details {{4}}=totalDue
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export async function sendCreditMessage(phone, name, amount, details, totalDue) {
    return await sendWhatsApp(phone, 'hegde_credit_added', [name, String(amount), details, String(totalDue)]);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Template 4: Debit/payment received
// Template: hegde_payment_received
// Params: {{1}}=name {{2}}=amount {{3}}=totalDue
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export async function sendDebitMessage(phone, name, amount, totalDue) {
    return await sendWhatsApp(phone, 'hegde_payment_received', [name, String(amount), String(totalDue)]);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Template 5: Payment reminder
// Template: hegde_payment_reminder
// Params: {{1}}=name {{2}}=totalDue
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export async function sendReminderMessage(phone, name, totalDue) {
    return await sendWhatsApp(phone, 'hegde_payment_reminder', [name, String(totalDue)]);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// OTP — uses plain text (within 24hr window)
// If customer hasn't messaged first, this will fail.
// Fallback: use a template for OTP too.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export async function sendOtpMessage(phone, otp) {
    const msg = `ಹೆಗ್ಡೆ ಅಂಗಡಿ: ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು OTP: ${otp}. ಯಾರಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.`;
    return await sendWhatsAppText(phone, msg);
}
