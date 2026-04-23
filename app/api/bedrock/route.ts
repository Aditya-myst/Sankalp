import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { NextResponse } from "next/server";

const bedrock = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

// ----- Intent Detection -----
type Intent = 'goal_based' | 'product_based';

function classifyIntent(text: string): { intent: Intent; product?: string } {
    const lower = text.toLowerCase();
    // Product keywords: FD, RD, fixed deposit, recurring deposit, etc.
    const fdPatterns = /\b(fd|fixed deposit|fixed deposi|फिक्स्ड डिपॉजिट|एफडी|ಎಫ್‌ಡಿ)\b/i;
    const rdPatterns = /\b(rd|recurring deposit|आरडी|ರಿಕರಿಂಗ್)\b/i;

    if (fdPatterns.test(lower)) return { intent: 'product_based', product: 'fd' };
    if (rdPatterns.test(lower)) return { intent: 'product_based', product: 'rd' };

    return { intent: 'goal_based' };
}

// ----- Amount Extraction -----
function extractAmount(text: string): number | null {
    const lower = text.toLowerCase();
    // Match "10 lakh", "5 lakh", "1,00,000", "100000", "₹10L", etc.
    let match = lower.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|लाख|ಲಕ್ಷ)/);
    if (match) return parseFloat(match[1]) * 100000;

    match = lower.match(/(\d+(?:\.\d+)?)\s*(crore|करोड़|ಕೋಟಿ)/);
    if (match) return parseFloat(match[1]) * 10000000;

    match = lower.match(/(\d+(?:\.\d+)?)\s*(thousand|हज़ार|ಸಾವಿರ)/);
    if (match) return parseFloat(match[1]) * 1000;

    // Plain number ≥ 1000
    match = lower.match(/₹?\s*(\d{1,3}(?:,\d{2,3})*(?:\d)*)/);
    if (match) {
        const num = parseInt(match[1].replace(/,/g, ''));
        if (num >= 1000) return num;
    }
    return null;
}

// ----- Tenor Extraction -----
function extractTenor(text: string): { years: number; label: string } | null {
    const lower = text.toLowerCase();
    let match = lower.match(/(\d+)\s*(year|sal|साल|वर्ष|ವರ್ಷ|বছর|saal)/);
    if (match) return { years: parseInt(match[1]), label: `${match[1]} year${parseInt(match[1]) > 1 ? 's' : ''}` };

    match = lower.match(/(\d+)\s*(month|mahine|महीने|ತಿಂಗಳು|মাস)/);
    if (match) {
        const months = parseInt(match[1]);
        return { years: months / 12, label: `${months} month${months > 1 ? 's' : ''}` };
    }
    return null;
}

// ----- FD Calculator -----
function calculateFD(principal: number, ratePercent: number, years: number) {
    // Simple interest for clarity (can switch to compound)
    const interest = Math.round(principal * ratePercent / 100 * years);
    const maturity = principal + interest;
    return { interest, maturity };
}

function formatINR(n: number): string {
    return '₹' + n.toLocaleString('en-IN');
}

// ----- System Prompts -----
const goalSystemPrompt = (lang: string) => `You are Sankalp, a financial companion for India.
Language: ${lang}. Respond in the selected language. Warm tone. Short answers.

FLOW for goal-based planning:
1. When user shares a goal, ask: current savings, monthly saving capacity, and timeline.
2. Give 3-4 investment approach options (FD, Gold, MF, Balanced).
3. Only when you have all info, generate PLAN JSON.

PLAN format: PLAN: {"goal":"...","targetAmount":"...","duration":"...","monthlySavings":"...","steps":["...","..."]}`;

const productSystemPrompt = (lang: string) => `You are Sankalp, a banking assistant for India.
Language: ${lang}. Respond in the selected language.

FLOW for product-based requests (FD/RD):
1. Extract amount and tenor from user input.
2. If missing, ask ONLY for amount and tenor — NOT monthly savings.
3. Suggest bank (default: Suryoday Small Finance Bank at 8.5% p.a.).
4. Show maturity calculation.
5. Ask if user wants to book.`;

export async function POST(req: Request) {
  try {
    const { prompt, language, history } = await req.json();

    // Classify intent from entire conversation
    const allText = [...(history || []).map((m: any) => m.text), prompt].join(' ');
    const { intent, product } = classifyIntent(allText);

    // ----- MOCK MODE -----
    if (!process.env.AWS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID === "") {
        await new Promise(r => setTimeout(r, 800));
        const turnCount = (history || []).filter((m: any) => m.role === 'user').length;

        if (intent === 'product_based' && product === 'fd') {
            return handleFDMock(prompt, language, allText, turnCount);
        }
        return handleGoalMock(prompt, language, allText, turnCount);
    }

    // ----- LIVE MODE -----
    const systemPrompt = intent === 'product_based' 
        ? productSystemPrompt(language) 
        : goalSystemPrompt(language);

    const messages = [
      ...(history || []).map((m: any) => ({
        role: m.role === "bot" ? "assistant" : "user",
        content: m.text,
      })),
      { role: "user", content: prompt },
    ];

    const command = new InvokeModelCommand({
      modelId: "anthropic.claude-3-sonnet-20240229-v1:0",
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify({
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: 1000,
        system: systemPrompt,
        messages,
      }),
    });

    const response = await bedrock.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const reply = responseBody.content[0].text;

    let plan = null;
    let productData = null;
    let mainText = reply;

    if (reply.includes("PLAN:")) {
      const parts = reply.split("PLAN:");
      mainText = parts[0].trim();
      try { plan = JSON.parse(parts[1].trim()); } catch (e) { console.error(e); }
    }

    return NextResponse.json({ response: mainText, plan, productData, intent });
  } catch (error: any) {
    console.error("Bedrock Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ========== MOCK: FD Flow ==========
function handleFDMock(prompt: string, language: string, allText: string, turnCount: number) {
    const amount = extractAmount(allText);
    const tenor = extractTenor(allText);

    // If we have both amount and tenor, show the FD plan
    if (amount && tenor) {
        const rate = 8.5;
        const { interest, maturity } = calculateFD(amount, rate, tenor.years);

        const productData = {
            type: 'fd' as const,
            amount: formatINR(amount),
            tenor: tenor.label,
            bank: 'Suryoday Small Finance Bank',
            interestRate: `${rate}% p.a.`,
            maturityAmount: formatINR(maturity),
            interestEarned: formatINR(interest),
        };

        const r: Record<string, string> = {
            hi: `बढ़िया! आपके FD की पूरी जानकारी नीचे है 👇\n\n🏦 बैंक: Suryoday Small Finance Bank\n💰 ब्याज दर: ${rate}% प्रतिवर्ष\n📊 ब्याज: ${formatINR(interest)}\n🎯 परिपक्वता: ${formatINR(maturity)}\n\nक्या आप इसे बुक करना चाहते हैं?`,
            kn: `ಅದ್ಭುತ! ನಿಮ್ಮ FD ವಿವರ ಕೆಳಗಿದೆ 👇\n\n🏦 ಬ್ಯಾಂಕ್: Suryoday Small Finance Bank\n💰 ಬಡ್ಡಿ ದರ: ${rate}% ವಾರ್ಷಿಕ\n📊 ಬಡ್ಡಿ: ${formatINR(interest)}\n🎯 ಮೆಚ್ಯೂರಿಟಿ: ${formatINR(maturity)}`,
            en: `Great! Here's your FD breakdown 👇\n\n🏦 Bank: Suryoday Small Finance Bank\n💰 Interest Rate: ${rate}% p.a.\n📊 Interest Earned: ${formatINR(interest)}\n🎯 Maturity Amount: ${formatINR(maturity)}\n\nWould you like to book this FD?`,
            bn: `চমৎকার! আপনার FD-এর বিবরণ নিচে 👇\n\n🏦 ব্যাংক: Suryoday Small Finance Bank\n💰 সুদের হার: ${rate}% বার্ষিক\n📊 সুদ: ${formatINR(interest)}\n🎯 ম্যাচিউরিটি: ${formatINR(maturity)}`,
        };

        return NextResponse.json({
            response: r[language] || r.en,
            plan: null,
            productData,
            intent: 'product_based',
        });
    }

    // Missing info — ask for it
    if (!amount) {
        const r: Record<string, string> = {
            hi: `FD बनाना अच्छा विचार है! 🏦\n\nकृपया बताइए, कितनी राशि का FD बनाना चाहते हैं?\n\n(उदाहरण: "1 लाख" या "50,000")`,
            kn: `FD ಮಾಡುವುದು ಒಳ್ಳೆಯ ಆಲೋಚನೆ! 🏦\n\nದಯವಿಟ್ಟು ಹೇಳಿ, ಎಷ್ಟು ಮೊತ್ತದ FD ಮಾಡಬೇಕು?\n\n(ಉದಾಹರಣೆ: "1 ಲಕ್ಷ" ಅಥವಾ "50,000")`,
            en: `An FD is a great idea! 🏦\n\nHow much would you like to invest?\n\n(e.g., "1 lakh" or "₹50,000")`,
            bn: `FD করা ভালো সিদ্ধান্ত! 🏦\n\nকত টাকার FD করতে চান?\n\n(যেমন: "1 লক্ষ" বা "50,000")`,
        };
        return NextResponse.json({ response: r[language] || r.en, plan: null, productData: null, intent: 'product_based' });
    }

    if (!tenor) {
        const r: Record<string, string> = {
            hi: `बढ़िया! ${formatINR(amount)} की FD।\n\nकितने समय के लिए?\n\n(उदाहरण: "1 साल" या "6 महीने")`,
            kn: `ಒಳ್ಳೆಯದು! ${formatINR(amount)} FD.\n\nಎಷ್ಟು ಸಮಯಕ್ಕೆ?\n\n(ಉದಾಹರಣೆ: "1 ವರ್ಷ" ಅಥವಾ "6 ತಿಂಗಳು")`,
            en: `Got it! ${formatINR(amount)} FD.\n\nFor how long?\n\n(e.g., "1 year" or "6 months")`,
            bn: `ঠিক আছে! ${formatINR(amount)} FD.\n\nকত সময়ের জন্য?\n\n(যেমন: "1 বছর" বা "6 মাস")`,
        };
        return NextResponse.json({ response: r[language] || r.en, plan: null, productData: null, intent: 'product_based' });
    }

    // Fallback
    return NextResponse.json({ response: 'Please specify FD details.', plan: null, productData: null, intent: 'product_based' });
}

// ========== Goal Parameter Extraction ==========
interface GoalParams {
    currentSavings: number | null;
    monthlySavings: number | null;
    targetAmount: number | null;
    timeline: { years: number; label: string } | null;
    hasApproachChoice: boolean;
}

function extractGoalParams(allText: string): GoalParams {
    const lower = allText.toLowerCase();

    // Hindi number words → digits
    const hindiNums: Record<string, number> = {
        'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5,
        'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
        'बीस': 20, 'तीस': 30, 'चालीस': 40, 'पचास': 50,
        'साठ': 60, 'सत्तर': 70, 'अस्सी': 80, 'नब्बे': 90,
    };

    // Convert Hindi words to numbers in text for easier parsing
    let normalized = lower;
    for (const [word, num] of Object.entries(hindiNums)) {
        normalized = normalized.replace(new RegExp(word, 'g'), num.toString());
    }

    // --- Extract current savings: "mere paas 1 lakh hai", "मेरे पास एक लाख रूपए है" ---
    let currentSavings: number | null = null;
    const savingsPatterns = [
        /(?:mere paas|मेरे पास|i have|current saving|मेरी बचत|saved)\s*(?:₹?\s*)?(\d+(?:\.\d+)?)\s*(lakh|lac|लाख|ಲಕ್ಷ|thousand|हज़ार|हजार|k)?\s*(?:rupee|रूपए|रुपये|rs|hai|है)?/i,
        /(?:paas|पास)\s*(?:₹?\s*)?(\d+(?:\.\d+)?)\s*(lakh|lac|लाख|ಲಕ್ಷ|thousand|हज़ार|हजार|k)?\s*(?:rupee|रूपए|रुपये|rs|hai|है)?/i,
    ];
    for (const pat of savingsPatterns) {
        const m = normalized.match(pat);
        if (m) {
            let val = parseFloat(m[1]);
            const unit = m[2]?.toLowerCase();
            if (unit && /lakh|lac|लाख|ಲಕ್ಷ/.test(unit)) val *= 100000;
            else if (unit && /thousand|हज़ार|हजार|k/.test(unit)) val *= 1000;
            else if (val < 100) val *= 100000; // "mere paas 1" likely means 1 lakh
            currentSavings = val;
            break;
        }
    }

    // --- Extract monthly savings: "har mahine 20 bacha", "हर महीने 20 बचा" ---
    let monthlySavings: number | null = null;
    const monthlyPatterns = [
        /(?:har mahine|हर महीने|monthly|per month|mahine|महीने में|month me|प्रतिमाह)\s*(?:₹?\s*)?(\d+(?:\.\d+)?)\s*(lakh|lac|लाख|thousand|हज़ार|हजार|k)?/i,
        /(?:₹?\s*)?(\d+(?:\.\d+)?)\s*(lakh|lac|लाख|thousand|हज़ार|हजार|k)?\s*(?:har mahine|हर महीने|monthly|per month|mahine|प्रतिमाह|bacha|बचा)/i,
    ];
    for (const pat of monthlyPatterns) {
        const m = normalized.match(pat);
        if (m) {
            let val = parseFloat(m[1]);
            const unit = m[2]?.toLowerCase();
            if (unit && /lakh|lac|लाख/.test(unit)) val *= 100000;
            else if (unit && /thousand|हज़ार|हजार|k/.test(unit)) val *= 1000;
            else if (val <= 100) val *= 1000; // "20 bacha" likely means 20K
            monthlySavings = val;
            break;
        }
    }

    // --- Extract target amount: "50 lakh chahiye", "50 लाख चाहिए" ---
    let targetAmount: number | null = null;
    const targetPatterns = [
        /(\d+(?:\.\d+)?)\s*(lakh|lac|लाख|ಲಕ್ಷ|crore|करोड़)\s*(?:rupee|रूपए|रुपये|rs)?\s*(?:chahiye|चाहिए|ಬೇಕು|need|want|goal|target|chaiye)/i,
        /(?:chahiye|चाहिए|need|want|target)\s*(?:₹?\s*)?(\d+(?:\.\d+)?)\s*(lakh|lac|लाख|ಲಕ್ಷ|crore|करोड़)/i,
        /(\d+(?:\.\d+)?)\s*(lakh|lac|लाख|ಲಕ್ಷ|crore|करोड़)\s*(?:rupee|रूपए|रुपये|rs|chahiye|चाहिए|ಬೇಕು|need|want|goal|target)?/i,
    ];
    for (const pat of targetPatterns) {
        const m = normalized.match(pat);
        if (m) {
            let val = parseFloat(m[1]);
            const unit = m[2]?.toLowerCase();
            if (unit && /lakh|lac|लाख|ಲಕ್ಷ/.test(unit)) val *= 100000;
            else if (unit && /crore|करोड़/.test(unit)) val *= 10000000;
            targetAmount = val;
            break;
        }
    }

    // Extract timeline
    const timeline = extractTenor(normalized);

    // Check if user has chosen an investment approach (A/B/C/D option or keywords)
    const hasApproachChoice = /\b[a-d]\b|safe|gold|mutual|balanced|sip|सुरक्षित|गोल्ड|म्यूचुअल|बैलेंस्ड|ಸುರಕ್ಷಿತ|ಚಿನ್ನ/i.test(lower);

    return { currentSavings, monthlySavings, targetAmount, timeline, hasApproachChoice };
}

// ========== MOCK: Goal Flow (Content-Aware) ==========
function handleGoalMock(prompt: string, language: string, allText: string, turnCount: number) {
    // Detect goal category
    let goalKey = 'generic';
    if (allText.match(/wedding|shaadi|शादी|ಮದುವೆ|বিয়ে|shadi/i)) goalKey = 'wedding';
    else if (allText.match(/home|house|घर|ಮನೆ|ঘর|ghar|makaan/i)) goalKey = 'home';
    else if (allText.match(/education|padhai|पढ़ाई|ಶಿಕ್ಷಣ|পড়াশোনা|school|college/i)) goalKey = 'education';
    else if (allText.match(/retire|रिटायर|ನಿವೃತ್ತಿ|অবসর/i)) goalKey = 'retirement';
    else if (allText.match(/car|गाड़ी|ಕಾರು|গাড়ি|gaadi|bike/i)) goalKey = 'vehicle';
    else if (allText.match(/business|दुकान|ವ್ಯಾಪಾರ|ব্যবসা|shop/i)) goalKey = 'business';

    const goalNames: Record<string, Record<string, string>> = {
        wedding: { hi: 'बेटी की शादी', kn: 'ಮಗಳ ಮದುವೆ', en: 'Wedding', bn: 'বিয়ে' },
        home: { hi: 'नया घर', kn: 'ಹೊಸ ಮನೆ', en: 'New Home', bn: 'নতুন বাড়ি' },
        education: { hi: 'बच्चों की पढ़ाई', kn: 'ಮಕ್ಕಳ ಶಿಕ್ಷಣ', en: "Children's Education", bn: 'পড়াশোনা' },
        retirement: { hi: 'रिटायरमेंट', kn: 'ನಿವೃತ್ತಿ', en: 'Retirement', bn: 'অবসর' },
        vehicle: { hi: 'गाड़ी', kn: 'ಕಾರು', en: 'Vehicle', bn: 'গাড়ি' },
        business: { hi: 'बिज़नेस', kn: 'ವ್ಯಾಪಾರ', en: 'Business', bn: 'ব্যবসা' },
        generic: { hi: 'आपका लक्ष्य', kn: 'ನಿಮ್ಮ ಗುರಿ', en: 'Your Goal', bn: 'আপনার লক্ষ্য' },
    };
    const goalName = goalNames[goalKey]?.[language] || goalNames[goalKey]?.en || 'Your Goal';

    // ---- CONTENT-AWARE: Extract what the user already told us ----
    const params = extractGoalParams(allText);

    // Build list of what's still missing
    const missing: string[] = [];
    if (params.currentSavings === null) missing.push(language === 'hi' ? 'मौजूदा बचत' : 'current savings');
    if (params.monthlySavings === null) missing.push(language === 'hi' ? 'हर महीने बचत' : 'monthly savings capacity');
    if (params.timeline === null) missing.push(language === 'hi' ? 'कब तक चाहिए' : 'timeline');

    // ---- STEP 1: If info is missing, ask ONLY for missing fields ----
    if (missing.length > 0 && !params.hasApproachChoice) {
        // Acknowledge what we already know
        const known: string[] = [];
        if (params.currentSavings !== null) known.push(language === 'hi' ? `मौजूदा बचत: ${formatINR(params.currentSavings)}` : `Current savings: ${formatINR(params.currentSavings)}`);
        if (params.monthlySavings !== null) known.push(language === 'hi' ? `हर महीने: ${formatINR(params.monthlySavings)}` : `Monthly: ${formatINR(params.monthlySavings)}`);
        if (params.targetAmount !== null) known.push(language === 'hi' ? `लक्ष्य: ${formatINR(params.targetAmount)}` : `Target: ${formatINR(params.targetAmount)}`);
        if (params.timeline !== null) known.push(language === 'hi' ? `समय: ${params.timeline.label}` : `Timeline: ${params.timeline.label}`);

        const knownStr = known.length > 0
            ? (language === 'hi' ? `✅ समझ गया:\n${known.map(k => `• ${k}`).join('\n')}\n\n` : `✅ Got it:\n${known.map(k => `• ${k}`).join('\n')}\n\n`)
            : '';

        const missingStr = language === 'hi'
            ? `अभी मुझे यह जानकारी और चाहिए:\n${missing.map((m, i) => `${i + 1}️⃣ ${m}`).join('\n')}`
            : `I still need:\n${missing.map((m, i) => `${i + 1}️⃣ ${m}`).join('\n')}`;

        return NextResponse.json({
            response: `${knownStr}${missingStr}`,
            plan: null, productData: null, intent: 'goal_based'
        });
    }

    // ---- STEP 2: All financial info collected — ask investment approach ----
    if (!params.hasApproachChoice) {
        const ackParts: string[] = [];
        if (params.currentSavings !== null) ackParts.push(formatINR(params.currentSavings));
        if (params.monthlySavings !== null) ackParts.push(language === 'hi' ? `${formatINR(params.monthlySavings)}/महीना` : `${formatINR(params.monthlySavings)}/mo`);
        if (params.timeline !== null) ackParts.push(params.timeline.label);
        if (params.targetAmount !== null) ackParts.push(language === 'hi' ? `लक्ष्य ${formatINR(params.targetAmount)}` : `Target ${formatINR(params.targetAmount)}`);

        const r: Record<string, string> = {
            hi: `धन्यवाद! मैंने सब नोट कर लिया (${ackParts.join(', ')})।\n\nअब बताइए, किस तरीके से निवेश पसंद करेंगे?\n\nA) 🏦 सुरक्षित — FD + RD (कम जोखिम)\nB) 🥇 सोना — Gold ETF + भौतिक सोना\nC) 📈 म्यूचुअल फंड — SIP (ज़्यादा रिटर्न)\nD) ⚖️ बैलेंस्ड — सबका मिश्रण`,
            kn: `ಧನ್ಯವಾದ! ನಾನು ಎಲ್ಲವನ್ನೂ ಗಮನಿಸಿದ್ದೇನೆ (${ackParts.join(', ')}).\n\nಈಗ ಹೇಳಿ, ಯಾವ ಹೂಡಿಕೆ ವಿಧಾನ ಇಷ್ಟ?\n\nA) 🏦 ಸುರಕ್ಷಿತ — FD + RD\nB) 🥇 ಚಿನ್ನ — Gold ETF\nC) 📈 ಮ್ಯೂಚುಯಲ್ ಫಂಡ್ — SIP\nD) ⚖️ ಸಮತೋಲಿತ — ಮಿಶ್ರಣ`,
            en: `Thanks! I've noted everything (${ackParts.join(', ')}).\n\nNow, which investment approach do you prefer?\n\nA) 🏦 Safe — FD + RD (Low Risk)\nB) 🥇 Gold — Gold ETF + Physical Gold\nC) 📈 Mutual Funds — SIP (Higher Returns)\nD) ⚖️ Balanced — Mix of all`,
            bn: `ধন্যবাদ! সব নোট করলাম (${ackParts.join(', ')}).\n\nএবার বলুন, কোন বিনিয়োগ পদ্ধতি পছন্দ?\n\nA) 🏦 নিরাপদ — FD + RD\nB) 🥇 সোনা — Gold ETF\nC) 📈 মিউচুয়াল ফান্ড — SIP\nD) ⚖️ ভারসাম্য — মিশ্রণ`,
        };
        return NextResponse.json({ response: r[language] || r.en, plan: null, productData: null, intent: 'goal_based' });
    }

    // ---- STEP 3: Generate plan using extracted data ----
    const target = params.targetAmount ? formatINR(params.targetAmount) : (
        { wedding: '₹10,00,000', home: '₹25,00,000', education: '₹8,00,000',
          retirement: '₹50,00,000', vehicle: '₹5,00,000', business: '₹15,00,000', generic: '₹10,00,000' }[goalKey] || '₹10,00,000'
    );
    const monthly = params.monthlySavings ? formatINR(params.monthlySavings) : (
        { wedding: '₹12,000', home: '₹30,000', education: '₹9,500',
          retirement: '₹15,000', vehicle: '₹7,500', business: '₹18,000', generic: '₹12,000' }[goalKey] || '₹12,000'
    );
    const duration = params.timeline ? params.timeline.label : '5 years';

    const stepsMap: Record<string, Record<string, string[]>> = {
        hi: {
            wedding: ['SIP ₹5,000 शुरू करें', 'Gold ETF में ₹3,000 लगाएं', 'FD में ₹4,000 रखें'],
            home: ['SIP ₹15,000 शुरू करें', 'RD ₹10,000 रखें', 'होम लोन पात्रता जांचें'],
            education: ['SIP ₹5,000 शुरू करें', 'सुकन्या समृद्धि योजना', 'PPF ₹2,000'],
            generic: ['हर महीने बचत शुरू करें', 'SIP में निवेश', 'FD में सुरक्षित बचत'],
        },
        en: {
            wedding: ['Start SIP ₹5,000/mo', 'Gold ETF ₹3,000/mo', 'FD ₹4,000/mo'],
            home: ['Start SIP ₹15,000/mo', 'RD ₹10,000/mo', 'Check home loan eligibility'],
            education: ['Start SIP ₹5,000/mo', 'Sukanya Samriddhi Yojana', 'PPF ₹2,000/mo'],
            generic: ['Start monthly savings', 'Invest in SIP', 'Keep safe savings in FD'],
        },
        kn: {
            wedding: ['SIP ₹5,000 ಪ್ರಾರಂಭ', 'Gold ETF ₹3,000', 'FD ₹4,000'],
            home: ['SIP ₹15,000', 'RD ₹10,000', 'ಹೋಮ್ ಲೋನ್ ಅರ್ಹತೆ'],
            education: ['SIP ₹5,000', 'ಸುಕನ್ಯಾ ಸಮೃದ್ಧಿ', 'PPF ₹2,000'],
            generic: ['ತಿಂಗಳ ಉಳಿತಾಯ', 'SIP ಹೂಡಿಕೆ', 'FD ಉಳಿತಾಯ'],
        },
        bn: {
            wedding: ['SIP ₹5,000 শুরু', 'Gold ETF ₹3,000', 'FD ₹4,000'],
            home: ['SIP ₹15,000', 'RD ₹10,000', 'হোম লোন যোগ্যতা'],
            education: ['SIP ₹5,000', 'সুকন্যা সমৃদ্ধি', 'PPF ₹2,000'],
            generic: ['মাসিক সঞ্চয়', 'SIP বিনিয়োগ', 'FD সঞ্চয়'],
        },
    };

    const plan = {
        goal: goalName,
        targetAmount: target,
        duration,
        monthlySavings: monthly,
        steps: (stepsMap[language]?.[goalKey] || stepsMap[language]?.generic || stepsMap.en?.[goalKey] || stepsMap.en?.generic) as string[],
    };

    const r: Record<string, string> = {
        hi: `बढ़िया! आपकी जानकारी के आधार पर मैंने पूरी योजना बनाई है 👇`,
        kn: `ಅದ್ಭುತ! ನಿಮ್ಮ ಮಾಹಿತಿ ಆಧಾರದ ಮೇಲೆ ಯೋಜನೆ ತಯಾರಿಸಿದ್ದೇನೆ 👇`,
        en: `Excellent! Based on your inputs, here's your complete plan 👇`,
        bn: `চমৎকার! আপনার তথ্যের ভিত্তিতে পরিকল্পনা 👇`,
    };

    return NextResponse.json({ response: r[language] || r.en, plan, productData: null, intent: 'goal_based' });
}