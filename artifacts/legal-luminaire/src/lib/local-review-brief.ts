const english = [
  "## English · Local review brief",
  "",
  "> Prepared in this browser from a review template. Verify the supplied account and fill the evidence gaps before sending or filing anything.",
  "",
  "### Questions for the client",
  "- Who are the parties, and what records support each material assertion?",
  "- What does the other side dispute? What response or remedy does the client want?",
  "",
  "### Chronology and evidence",
  "- For each dated entry, record the supporting document and mark whether the account is confirmed, disputed, or unverified.",
  "- Collect the underlying agreement or order, dated correspondence and proof of delivery, and any records of payment, performance, or objections that apply.",
  "- Check forum, limitation, the other side’s position, and any required procedural step against verified documents and sources.",
];

const hindi = [
  "## हिंदी · स्थानीय समीक्षा सार",
  "",
  "> यह प्रारूप इसी ब्राउज़र में तैयार हुआ है। कोई पत्र भेजने या दस्तावेज़ दाखिल करने से पहले दिए गए तथ्यों और साक्ष्यों की जाँच करें।",
  "",
  "### मुवक्किल से पूछें",
  "- पक्षकार कौन हैं और प्रत्येक महत्वपूर्ण कथन के समर्थन में कौन-सा दस्तावेज़ है?",
  "- दूसरा पक्ष किस बात से असहमत है? मुवक्किल क्या समाधान चाहता है?",
  "",
  "### घटनाक्रम और साक्ष्य",
  "- हर दिनांकित कथन के सामने समर्थक दस्तावेज़ लिखें और दर्ज करें कि वह पुष्ट, विवादित या अपुष्ट है।",
  "- संबंधित करार या आदेश, दिनांकित पत्राचार और प्राप्ति का प्रमाण जुटाएँ। जहाँ लागू हो, भुगतान, कार्य और आपत्तियों के रिकॉर्ड भी लें।",
  "- सत्यापित दस्तावेज़ों और स्रोतों से उपयुक्त मंच, परिसीमा, दूसरे पक्ष का कथन और आवश्यक प्रक्रिया जाँचें।",
];

const stageQuestions = {
  "Pre-litigation / Notice": ["What has already been requested, and is there proof the other side received it?", "अब तक क्या माँगा गया है और क्या दूसरे पक्ष को सूचना मिलने का प्रमाण है?"],
  "FIR / Complaint": ["Which events did the complainant see directly, and which are based on someone else’s account?", "शिकायतकर्ता ने कौन-सी घटनाएँ स्वयं देखीं और कौन-सी जानकारी दूसरे व्यक्ति से मिली?"],
  Bail: ["What does the record say about custody, residence, and any alleged risk to witnesses?", "हिरासत, निवास और गवाहों को कथित जोखिम के बारे में रिकॉर्ड में क्या है?"],
  "Charge / Discharge": ["What conduct is attributed to each person, and which records are said to support each allegation?", "हर व्यक्ति पर कौन-सा कृत्य आरोपित है और किस रिकॉर्ड से उसका समर्थन बताया गया है?"],
  "Trial / Evidence": ["Which witnesses or documents support each disputed fact, and what remains to be produced?", "किस विवादित तथ्य के समर्थन में कौन-से गवाह या दस्तावेज़ हैं और क्या पेश होना बाकी है?"],
  Arguments: ["What relief does each party seek, and where in the record is each disputed point addressed?", "प्रत्येक पक्ष क्या राहत चाहता है और हर विवादित बिंदु का उल्लेख रिकॉर्ड में कहाँ है?"],
  Judgment: ["Which findings and directions appear in the operative order, and what does it leave unresolved?", "आदेश के प्रभावी हिस्से में कौन-से निष्कर्ष और निर्देश हैं और क्या अनसुलझा है?"],
  Appeal: ["Which finding is challenged, what record supports that challenge, and which dates require verification?", "किस निष्कर्ष को चुनौती दी जा रही है, कौन-सा रिकॉर्ड समर्थन करता है और किन तारीखों की जाँच चाहिए?"],
} as const;

const day = "[0-9०-९]{1,2}";
const year = "[0-9०-९]{4}";
const month = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर)";
const explicitDate = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${year}-${day}-${day}|${day}\\s+${month}(?:\\s+${year})?|${month}\\s+${day}(?:,?\\s+${year})?)(?![\\p{L}\\p{M}\\p{N}])`,
  "iu",
);

function literalBlock(text: string): string {
  return text.split(/\r?\n/).map((line) => `    ${line}`).join("\n");
}

export function buildLocalReviewBrief(facts: string, language: "English" | "Hindi" | "Bilingual", stage: keyof typeof stageQuestions): string {
  const [questionEn, questionHi] = stageQuestions[stage];
  const account = facts.trim();
  const datedPassages = [...new Set(account.split(/(?<=[.!?।])\s+|\r?\n/)
    .map((passage) => passage.trim()).filter((passage) => explicitDate.test(passage)))];
  const chronologyHeading = language === "English" ? "### Dated passages to verify" : language === "Hindi"
    ? "### जाँच के लिए दिनांकित अंश" : "### Dated passages to verify · जाँच के लिए दिनांकित अंश";
  const chronologyNote = language === "Hindi"
    ? "अंश दिए गए क्रम में हैं। अधूरी तारीखें और उनका आधार जाँचें।"
    : "Passages are quoted in the order supplied. Confirm incomplete dates and their supporting records.";
  const sections = [
    language === "English" ? "## Supplied account · Unverified" : language === "Hindi"
      ? "## दिया गया विवरण · अपुष्ट" : "## Supplied account · दिया गया विवरण (अपुष्ट)",
    "",
    // An indented Markdown block preserves input as literal text in exported files.
    literalBlock(account),
    "", chronologyHeading, "",
  ];
  if (datedPassages.length) {
    sections.push(chronologyNote, "");
    if (language === "Bilingual") sections.push("अंश दिए गए क्रम में हैं। अधूरी तारीखें और उनका आधार जाँचें।", "");
    sections.push(literalBlock(datedPassages.join("\n\n")));
  } else {
    if (language !== "Hindi") sections.push("No named or ISO-format date was found. Ask for the dates and supporting records before making a timeline.");
    if (language !== "English") sections.push("महीने के नाम वाली या ISO प्रारूप की कोई तारीख नहीं मिली। घटनाक्रम बनाने से पहले तारीखें और समर्थक दस्तावेज़ माँगें।");
  }
  if (language !== "Hindi") {
    sections.push("", ...english, "", `### Stage review · ${stage}`, `- ${questionEn}`);
    if (stage === "Pre-litigation / Notice") sections.push(
      "- Gather the agreement and variations, any invoice, payment records, delivery or completion evidence, and the other side’s written objections, as applicable.",
      "", "### Notice outline for review",
      "To [recipient]. We write on behalf of [client] regarding [matter and supporting documents]. Our client states [verified account]. Please provide your position and supporting particulars on [disputed points]. Our client requests [proposed resolution]. [Response date and service method to be confirmed by the reviewing advocate.]");
  }
  if (language !== "English") {
    sections.push("", ...hindi, "", "### इस चरण की समीक्षा", `- ${questionHi}`);
    if (stage === "Pre-litigation / Notice") sections.push(
      "- जहाँ लागू हो, करार और उसके बदलाव, बिल, भुगतान रिकॉर्ड, काम पूरा होने या डिलीवरी का प्रमाण और दूसरे पक्ष की लिखित आपत्तियाँ जुटाएँ।",
      "", "### समीक्षा हेतु नोटिस की रूपरेखा",
      "प्रति [प्राप्तकर्ता]। हम [मुवक्किल] की ओर से [विषय और समर्थक दस्तावेज़] के संबंध में लिख रहे हैं। हमारे मुवक्किल के अनुसार [जाँचा गया विवरण]। कृपया [विवादित बिंदुओं] पर अपना पक्ष और संबंधित विवरण दें। हमारे मुवक्किल का अनुरोध है [प्रस्तावित समाधान]। [उत्तर की तारीख और सूचना देने की विधि अधिवक्ता तय करें।]");
  }
  return sections.join("\n");
}
