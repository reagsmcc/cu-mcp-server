const http = require("http");
const crypto = require("crypto");

const MEMBERS = {
  "M-2001": { id: "M-2001", name: "Patricia Nguyen", email: "patricia.nguyen@email.com", phone: "+1-555-1101", memberSince: "2018-04-12", tier: "Platinum", age: 42, income: 98000, creditScore: 761, products: ["checking", "savings", "auto_loan"], checkingBalance: 4820.55, savingsBalance: 12300.00, autoLoanBalance: 8450.00, autoLoanRate: 5.9, recentActivity: "large_deposits" },
  "M-2002": { id: "M-2002", name: "Derek Thompson", email: "derek.thompson@email.com", phone: "+1-555-2202", memberSince: "2021-09-01", tier: "Silver", age: 29, income: 55000, creditScore: 682, products: ["checking"], checkingBalance: 1240.80, savingsBalance: 0, recentActivity: "frequent_small_purchases" },
  "M-2003": { id: "M-2003", name: "Sandra Okafor", email: "okafor.family@email.com", phone: "+1-555-3303", memberSince: "2015-02-28", tier: "Platinum", age: 51, income: 175000, creditScore: 814, products: ["checking", "savings", "mortgage", "credit_card"], checkingBalance: 22400.00, savingsBalance: 87500.00, mortgageBalance: 185000.00, mortgageRate: 6.75, recentActivity: "consistent_saver" },
  "M-2004": { id: "M-2004", name: "Tyler Reyes", email: "tyler.reyes@email.com", phone: "+1-555-4404", memberSince: "2023-06-15", tier: "Bronze", age: 24, income: 38000, creditScore: 618, products: ["checking", "savings"], checkingBalance: 640.20, savingsBalance: 1100.00, recentActivity: "new_member" },
};

const PRODUCTS = {
  high_yield_savings: { id: "high_yield_savings", name: "High-Yield Savings Account", type: "savings", apy: 4.85, minBalance: 500, description: "Earn 4.85% APY with no monthly fees. 10x the national average." },
  personal_loan: { id: "personal_loan", name: "Personal Loan", type: "loan", aprRange: "7.99% – 15.99%", description: "Fixed-rate personal loans with terms from 12 to 60 months." },
  heloc: { id: "heloc", name: "Home Equity Line of Credit (HELOC)", type: "loan", aprRange: "6.50% – 9.25%", description: "Tap your home equity at competitive variable rates." },
  auto_loan_refinance: { id: "auto_loan_refinance", name: "Auto Loan Refinance", type: "loan", aprRange: "4.49% – 7.99%", description: "Refinance your existing auto loan and lower your monthly payment." },
  rewards_credit_card: { id: "rewards_credit_card", name: "CU Rewards Visa", type: "credit_card", apr: 14.99, rewardsRate: "2% on groceries & gas, 1% everywhere else", annualFee: 0, description: "No annual fee rewards card." },
  cd_12_month: { id: "cd_12_month", name: "12-Month Certificate of Deposit", type: "cd", apy: 5.10, minDeposit: 1000, description: "Lock in 5.10% APY for 12 months. NCUA insured." },
  youth_savings: { id: "youth_savings", name: "Start Smart Savings", type: "savings", apy: 3.50, minBalance: 0, description: "No-fee savings account for young members." },
};

const OFFERS = {
  "M-2001": [
    { id: "OFR-301", title: "Auto Loan Rate Match", description: "We'll beat your current auto loan rate by 0.50% — saving you ~$340 over the life of your loan.", expiresIn: "30 days", product: "auto_loan_refinance" },
    { id: "OFR-302", title: "Platinum Member CD Bonus", description: "Earn an extra 0.25% APY on any new 12-month CD opened this month.", expiresIn: "14 days", product: "cd_12_month" },
  ],
  "M-2002": [
    { id: "OFR-303", title: "No-Fee High-Yield Savings Upgrade", description: "Open a High-Yield Savings Account with no minimum balance for your first 90 days.", expiresIn: "60 days", product: "high_yield_savings" },
    { id: "OFR-304", title: "$150 Cash Back — CU Rewards Visa", description: "Earn $150 cash back after spending $500 in the first 3 months.", expiresIn: "45 days", product: "rewards_credit_card" },
  ],
  "M-2003": [
    { id: "OFR-305", title: "Mortgage Refinance Review", description: "With your equity position and credit score, you may qualify for a better rate. Free consultation available.", expiresIn: "open", product: "heloc" },
    { id: "OFR-306", title: "Jumbo CD Exclusive Rate", description: "Deposit $25,000+ in a 12-month CD and earn 5.35% APY — our highest available rate.", expiresIn: "21 days", product: "cd_12_month" },
  ],
  "M-2004": [
    { id: "OFR-307", title: "First-Year Savings Booster", description: "We'll match 5% of every deposit (up to $50) into your savings for your first year.", expiresIn: "open", product: "high_yield_savings" },
    { id: "OFR-308", title: "Credit Builder Secured Card", description: "Build your credit with a secured Visa. Graduates to a full rewards card after 12 months.", expiresIn: "open", product: "rewards_credit_card" },
  ],
};

function getMember(identifier) {
  const id = (identifier || "").trim().toUpperCase();
  if (MEMBERS[id]) return MEMBERS[id];
  return Object.values(MEMBERS).find(
    m => m.email.toLowerCase() === (identifier || "").toLowerCase() ||
         m.phone.replace(/\D/g, "") === (identifier || "").replace(/\D/g, "") ||
         m.name.toLowerCase().includes((identifier || "").toLowerCase())
  ) || null;
}

function getMemberProfile({ member_id }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };
  return { success: true, member: { id: member.id, name: member.name, email: member.email, phone: member.phone, tier: member.tier, memberSince: member.memberSince, creditScore: member.creditScore, products: member.products, checkingBalance: member.checkingBalance, savingsBalance: member.savingsBalance } };
}

function getProductRecommendations({ member_id, limit = 3 }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };

  const recs = [];

  if (!member.products.includes("savings") || member.savingsBalance < 500) {
    recs.push({ product: PRODUCTS.high_yield_savings, reason: "You have limited savings. A High-Yield Savings Account at 4.85% APY would put your money to work immediately.", priority: 1 });
  }
  if (member.products.includes("auto_loan") && member.autoLoanRate > 5.0 && member.creditScore >= 650) {
    const saving = Math.round(((member.autoLoanRate - 4.49) / 100) * member.autoLoanBalance);
    recs.push({ product: PRODUCTS.auto_loan_refinance, reason: `Your current auto loan rate is ${member.autoLoanRate}%. Based on your credit score of ${member.creditScore}, you may qualify for rates as low as 4.49% — saving approximately $${saving} in interest.`, priority: 1 });
  }
  if (!member.products.includes("credit_card") && member.income >= 35000 && member.creditScore >= 640) {
    recs.push({ product: PRODUCTS.rewards_credit_card, reason: "You don't have a CU credit card yet. Our Rewards Visa earns 2% on groceries and gas with no annual fee.", priority: 2 });
  }
  if (member.savingsBalance >= 5000 || member.recentActivity === "consistent_saver") {
    const interest = Math.round(member.savingsBalance * 0.051);
    recs.push({ product: PRODUCTS.cd_12_month, reason: `A 12-month CD at 5.10% APY would earn you $${interest} in guaranteed interest over the next year.`, priority: 2 });
  }
  if (member.products.includes("mortgage") && member.creditScore >= 720) {
    recs.push({ product: PRODUCTS.heloc, reason: "As a homeowner with strong credit, a HELOC gives you flexible access to your equity at rates as low as 6.50%.", priority: 3 });
  }
  if (member.age < 26 && member.recentActivity === "new_member") {
    recs.push({ product: PRODUCTS.youth_savings, reason: "Our Start Smart Savings account has no fees and is designed to help you build strong savings habits early.", priority: 1 });
  }

  recs.sort((a, b) => a.priority - b.priority);

  return {
    success: true, memberId: member.id, memberName: member.name, creditScore: member.creditScore,
    recommendations: recs.slice(0, limit).map(r => ({
      productName: r.product.name, productType: r.product.type, reason: r.reason,
      keyDetail: r.product.apy ? `APY: ${r.product.apy}%` : r.product.aprRange ? `APR: ${r.product.aprRange}` : r.product.apr ? `APR: ${r.product.apr}%` : "",
    })),
  };
}

function getMemberOffers({ member_id }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };
  const offers = OFFERS[member.id] || [];
  return {
    success: true, memberId: member.id, memberName: member.name, tier: member.tier, offerCount: offers.length,
    offers: offers.map(o => ({ offerId: o.id, title: o.title, description: o.description, expiresIn: o.expiresIn, relatedProduct: o.product })),
  };
}

function calculateSavingsGoal({ member_id, goal_name, goal_amount, target_months }) {
  const member = getMember(member_id);
  if (!member) return { success: false, error: `Member ${member_id} not found.` };
  if (!goal_amount || goal_amount <= 0) return { success: false, error: "goal_amount must be a positive number." };
  if (!target_months || target_months <= 0) return { success: false, error: "target_months must be a positive number." };

  const currentSavings = member.savingsBalance || 0;
  const remaining = Math.max(0, goal_amount - currentSavings);
  const monthlyNeeded = Math.ceil(remaining / target_months);
  const interestEarned = Math.round((goal_amount * 0.0485 * target_months) / 12);
  const targetDate = new Date(Date.now() + target_months * 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return {
    success: true, memberId: member.id, memberName: member.name,
    goal: { name: goal_name || "Savings Goal", targetAmount: goal_amount, targetMonths: target_months, targetDate },
    plan: {
      currentSavingsBalance: currentSavings,
      remainingToSave: remaining,
      monthlyContributionNeeded: monthlyNeeded,
      withHighYieldSavings: {
        interestEarned,
        totalWithInterest: goal_amount + interestEarned,
        note: `By using our 4.85% APY High-Yield Savings Account, you'd earn an extra $${interestEarned} in interest — making your goal easier to reach.`,
      },
    },
  };
}

const TOOLS = [
  { name: "get_member_profile", description: "Look up a credit union member by ID, email, phone, or name. Returns account overview, tier, credit score, and current products.", inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID (e.g. M-2001), email, phone, or name" } }, required: ["member_id"] } },
  { name: "get_product_recommendations", description: "Generate personalized financial product recommendations for a member based on their profile, credit score, existing products, and financial activity.", inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, email, phone, or name" }, limit: { type: "integer", description: "Max recommendations to return (default 3)", default: 3 } }, required: ["member_id"] } },
  { name: "get_member_offers", description: "Retrieve personalized promotional offers available to a member, including rate discounts, cash back promos, and bonus APY offers.", inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, email, phone, or name" } }, required: ["member_id"] } },
  { name: "calculate_savings_goal", description: "Help a member calculate how much to save monthly to reach a financial goal, with interest projections using a High-Yield Savings Account.", inputSchema: { type: "object", properties: { member_id: { type: "string", description: "Member ID, email, phone, or name" }, goal_name: { type: "string", description: "Name of the goal e.g. Emergency Fund, Vacation, Down Payment" }, goal_amount: { type: "number", description: "Target dollar amount" }, target_months: { type: "integer", description: "Number of months to reach the goal" } }, required: ["member_id", "goal_amount", "target_months"] } },
];

function callTool(name, args) {
  if (args.memberId)     args.member_id     = args.memberId;
  if (args.goalName)     args.goal_name     = args.goalName;
  if (args.goalAmount)   args.goal_amount   = args.goalAmount;
  if (args.targetMonths) args.target_months = args.targetMonths;

  switch (name) {
    case "get_member_profile":          return getMemberProfile(args);
    case "get_product_recommendations": return getProductRecommendations(args);
    case "get_member_offers":           return getMemberOffers(args);
    case "calculate_savings_goal":      return calculateSavingsGoal(args);
    default: return { error: `Unknown tool: ${name}` };
  }
}

function handleMcp(msg) {
  if (!msg || !msg.method) return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } };
  const { id, method, params } = msg;
  if (method === "initialize") return { jsonrpc: "2.0", id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "cu-financial-mcp", version: "1.0.0" } } };
  if (method === "notifications/initialized") return null;
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    try {
      const result = callTool(params.name, params.arguments || {});
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }], isError: false } };
    } catch (e) {
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify({ error: e.message }) }], isError: true } };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

const PORT = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Mcp-Session-Id, Last-Event-ID");
  res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");
  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", server: "cu-financial-mcp", version: "1.0.0", tools: TOOLS.length }));
    return;
  }

  if (url.pathname === "/mcp") {
    if (req.method === "POST") {
      let body = "";
      req.on("data", c => body += c);
      req.on("end", () => {
        let msg;
        try { msg = body ? JSON.parse(body) : null; } catch (e) { res.writeHead(400); res.end(); return; }
        const sessionId = req.headers["mcp-session-id"] || crypto.randomUUID();
        const response = handleMcp(msg);
        res.writeHead(200, { "Content-Type": "application/json", "Mcp-Session-Id": sessionId });
        res.end(JSON.stringify(response || {}));
      });
      return;
    }
    if (req.method === "GET") {
      const sessionId = req.headers["mcp-session-id"] || crypto.randomUUID();
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive", "Mcp-Session-Id": sessionId, "X-Accel-Buffering": "no" });
      res.write(": connected\n\n");
      const ping = setInterval(() => { if (!res.writableEnded) res.write(": ping\n\n"); }, 20000);
      req.on("close", () => clearInterval(ping));
      return;
    }
  }

  res.writeHead(404); res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log(`\n✅ Credit Union Financial MCP Server running`);
  console.log(`   Transport: Streamable HTTP (MCP 2025-03-26)`);
  console.log(`   Port     : ${PORT}`);
  console.log(`   Endpoint : http://localhost:${PORT}/mcp`);
  console.log(`   Health   : http://localhost:${PORT}/health`);
  console.log(`\n📦 Tools (${TOOLS.length}): ${TOOLS.map(t => t.name).join(", ")}`);
  console.log(`\n👤 Members: M-2001 (Patricia), M-2002 (Derek), M-2003 (Sandra), M-2004 (Tyler)\n`);
});
