/**
 * MCP Server for Voucher Shop POC
 * 
 * This server exposes two tools for the OpenAI Apps SDK:
 * 1. browse_vouchers - Returns an interactive product browser iframe
 * 2. process_payment - Handles payment flow in an iframe
 * 
 * Run with: pnpm start
 */

import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// ============================================================================
// Mock Data
// ============================================================================

interface Voucher {
  id: string;
  name: string;
  category: string;
  originalPrice: number;
  discountPrice: number;
  discountPercentage: number;
  competitorPrice: number;
  rating: number;
  amountSold: number;
  description: string;
  validityDays: number;
}

const vouchers: Voucher[] = [
  {
    id: "v001",
    name: "Netflix Premium 1 Month",
    category: "streaming",
    originalPrice: 22.99,
    discountPrice: 18.99,
    discountPercentage: 17,
    competitorPrice: 21.50,
    rating: 4.8,
    amountSold: 15420,
    description: "Access to Netflix Premium plan with 4K streaming",
    validityDays: 30,
  },
  {
    id: "v002",
    name: "Spotify Premium 3 Months",
    category: "music",
    originalPrice: 32.97,
    discountPrice: 24.99,
    discountPercentage: 24,
    competitorPrice: 29.99,
    rating: 4.9,
    amountSold: 23150,
    description: "Ad-free music streaming with offline downloads",
    validityDays: 90,
  },
  {
    id: "v003",
    name: "PlayStation Store $50",
    category: "gaming",
    originalPrice: 50.00,
    discountPrice: 42.50,
    discountPercentage: 15,
    competitorPrice: 47.00,
    rating: 4.7,
    amountSold: 8920,
    description: "Digital credit for PlayStation Store purchases",
    validityDays: 365,
  },
  {
    id: "v004",
    name: "Amazon Gift Card $100",
    category: "shopping",
    originalPrice: 100.00,
    discountPrice: 92.00,
    discountPercentage: 8,
    competitorPrice: 97.00,
    rating: 4.6,
    amountSold: 45200,
    description: "Redeemable for millions of items on Amazon",
    validityDays: 365,
  },
  {
    id: "v005",
    name: "Disney+ Annual Plan",
    category: "streaming",
    originalPrice: 139.99,
    discountPrice: 109.99,
    discountPercentage: 21,
    competitorPrice: 129.99,
    rating: 4.5,
    amountSold: 12300,
    description: "12 months of Disney+ streaming service",
    validityDays: 365,
  },
  {
    id: "v006",
    name: "Steam Wallet $20",
    category: "gaming",
    originalPrice: 20.00,
    discountPrice: 17.50,
    discountPercentage: 13,
    competitorPrice: 19.00,
    rating: 4.8,
    amountSold: 31500,
    description: "Digital funds for Steam game purchases",
    validityDays: 365,
  },
  {
    id: "v007",
    name: "Uber Eats $25 Credit",
    category: "food",
    originalPrice: 25.00,
    discountPrice: 21.25,
    discountPercentage: 15,
    competitorPrice: 24.00,
    rating: 4.4,
    amountSold: 18700,
    description: "Food delivery credit for Uber Eats orders",
    validityDays: 180,
  },
  {
    id: "v008",
    name: "Xbox Game Pass Ultimate 1 Month",
    category: "gaming",
    originalPrice: 16.99,
    discountPrice: 12.99,
    discountPercentage: 24,
    competitorPrice: 15.50,
    rating: 4.9,
    amountSold: 27800,
    description: "Access to 100+ games on console and PC",
    validityDays: 30,
  },
];

// ============================================================================
// Utility Functions
// ============================================================================

function generateVoucherCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) code += "-";
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function generateTransactionId(): string {
  return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

// ============================================================================
// MCP Protocol Implementation
// ============================================================================

// MCP Protocol constants
const MCP_VERSION = "2024-11-05";

// Tool definitions
const tools = [
  {
    name: "browse_vouchers",
    description: "Browse available digital vouchers. Returns an interactive product browser where users can view vouchers with pricing, discounts, ratings, and competitor comparisons.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["streaming", "gaming", "shopping", "music", "food"],
          description: "Filter vouchers by category",
        },
        search: {
          type: "string",
          description: "Search vouchers by name",
        },
      },
    },
  },
  {
    name: "process_payment",
    description: "Process payment for a selected voucher. Displays a payment form where users can enter credit card details and complete the purchase.",
    inputSchema: {
      type: "object",
      properties: {
        voucher_id: {
          type: "string",
          description: "The ID of the voucher to purchase",
        },
      },
      required: ["voucher_id"],
    },
  },
];

// Server capabilities
const serverCapabilities = {
  tools: {},
};

// ============================================================================
// MCP Message Handlers
// ============================================================================

interface MCPRequest {
  jsonrpc: "2.0";
  id: string | number;
  method: string;
  params?: Record<string, unknown>;
}

function handleInitialize(request: MCPRequest) {
  return {
    jsonrpc: "2.0",
    id: request.id,
    result: {
      protocolVersion: MCP_VERSION,
      capabilities: serverCapabilities,
      serverInfo: {
        name: "voucher-shop-mcp",
        version: "1.0.0",
      },
    },
  };
}

function handleListTools(request: MCPRequest) {
  return {
    jsonrpc: "2.0",
    id: request.id,
    result: {
      tools,
    },
  };
}

function handleCallTool(request: MCPRequest) {
  const params = request.params as { name: string; arguments?: Record<string, unknown> };
  const toolName = params.name;
  const args = params.arguments || {};

  switch (toolName) {
    case "browse_vouchers": {
      const category = args.category as string | undefined;
      const search = args.search as string | undefined;

      let filteredVouchers = vouchers;

      if (category) {
        filteredVouchers = filteredVouchers.filter((v) => v.category === category);
      }

      if (search) {
        const searchLower = search.toLowerCase();
        filteredVouchers = filteredVouchers.filter((v) =>
          v.name.toLowerCase().includes(searchLower)
        );
      }

      // Return widget metadata for ChatGPT to render
      return {
        jsonrpc: "2.0",
        id: request.id,
        result: {
          content: [
            {
              type: "text",
              text: `Found ${filteredVouchers.length} vouchers${category ? ` in ${category}` : ""}${search ? ` matching "${search}"` : ""}`,
            },
            {
              type: "resource",
              resource: {
                uri: "widget://product-browser",
                mimeType: "application/vnd.openai.widget+json",
                text: JSON.stringify({
                  type: "product-browser",
                  vouchers: filteredVouchers,
                  filters: { category, search },
                }),
              },
            },
          ],
          // OpenAI Apps SDK metadata
          "openai/outputTemplate": "widget",
          "openai/widgetAccessible": true,
          "openai/widgetUrl": "${WIDGET_BASE_URL}/widgets/product-browser",
        },
      };
    }

    case "process_payment": {
      const voucherId = args.voucher_id as string;
      const voucher = vouchers.find((v) => v.id === voucherId);

      if (!voucher) {
        return {
          jsonrpc: "2.0",
          id: request.id,
          result: {
            content: [
              {
                type: "text",
                text: `Error: Voucher with ID "${voucherId}" not found`,
              },
            ],
            isError: true,
          },
        };
      }

      // Return widget metadata for payment flow
      return {
        jsonrpc: "2.0",
        id: request.id,
        result: {
          content: [
            {
              type: "text",
              text: `Starting payment for ${voucher.name} - $${voucher.discountPrice.toFixed(2)}`,
            },
            {
              type: "resource",
              resource: {
                uri: "widget://payment-flow",
                mimeType: "application/vnd.openai.widget+json",
                text: JSON.stringify({
                  type: "payment-flow",
                  voucher,
                }),
              },
            },
          ],
          "openai/outputTemplate": "widget",
          "openai/widgetAccessible": true,
          "openai/widgetUrl": "${WIDGET_BASE_URL}/widgets/payment-flow",
        },
      };
    }

    default:
      return {
        jsonrpc: "2.0",
        id: request.id,
        error: {
          code: -32601,
          message: `Unknown tool: ${toolName}`,
        },
      };
  }
}

// ============================================================================
// Express Routes
// ============================================================================

// Health check
app.get("/", (req, res) => {
  res.json({
    name: "voucher-shop-mcp",
    version: "1.0.0",
    description: "MCP Server for Voucher Shop POC",
    endpoints: {
      mcp: "/mcp",
      sse: "/mcp/sse",
    },
  });
});

// SSE endpoint for MCP (Server-Sent Events transport)
app.get("/mcp/sse", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // Send initial connection event
  res.write(`event: endpoint\ndata: /mcp\n\n`);

  // Keep connection alive
  const keepAlive = setInterval(() => {
    res.write(`: ping\n\n`);
  }, 30000);

  req.on("close", () => {
    clearInterval(keepAlive);
  });
});

// Main MCP endpoint (JSON-RPC)
app.post("/mcp", (req, res) => {
  const request = req.body as MCPRequest;

  console.log(`[MCP] Received: ${request.method}`);

  let response;

  switch (request.method) {
    case "initialize":
      response = handleInitialize(request);
      break;
    case "tools/list":
      response = handleListTools(request);
      break;
    case "tools/call":
      response = handleCallTool(request);
      break;
    case "notifications/initialized":
      // Acknowledgment, no response needed
      res.status(204).end();
      return;
    default:
      response = {
        jsonrpc: "2.0",
        id: request.id,
        error: {
          code: -32601,
          message: `Method not found: ${request.method}`,
        },
      };
  }

  console.log(`[MCP] Response:`, JSON.stringify(response, null, 2));
  res.json(response);
});

// API endpoint for direct voucher listing (for widgets)
app.get("/api/vouchers", (req, res) => {
  const { category, search } = req.query;

  let filteredVouchers = vouchers;

  if (category && typeof category === "string") {
    filteredVouchers = filteredVouchers.filter((v) => v.category === category);
  }

  if (search && typeof search === "string") {
    const searchLower = search.toLowerCase();
    filteredVouchers = filteredVouchers.filter((v) =>
      v.name.toLowerCase().includes(searchLower)
    );
  }

  res.json(filteredVouchers);
});

// API endpoint for single voucher
app.get("/api/vouchers/:id", (req, res) => {
  const voucher = vouchers.find((v) => v.id === req.params.id);

  if (!voucher) {
    res.status(404).json({ error: "Voucher not found" });
    return;
  }

  res.json(voucher);
});

// API endpoint for simulated payment processing
app.post("/api/payment", (req, res) => {
  const { voucher_id, card_last_four } = req.body;

  const voucher = vouchers.find((v) => v.id === voucher_id);

  if (!voucher) {
    res.status(404).json({ error: "Voucher not found" });
    return;
  }

  // Simulate payment processing delay
  setTimeout(() => {
    const now = new Date();
    const expiryDate = new Date(now);
    expiryDate.setDate(expiryDate.getDate() + voucher.validityDays);

    res.json({
      success: true,
      transactionId: generateTransactionId(),
      voucherCode: generateVoucherCode(),
      purchaseDate: now.toISOString(),
      expiryDate: expiryDate.toISOString(),
      voucher,
    });
  }, 1000);
});

// ============================================================================
// Start Server
// ============================================================================

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   Voucher Shop MCP Server                                     ║
║                                                               ║
║   Server running on: http://localhost:${PORT}                   ║
║   MCP endpoint: http://localhost:${PORT}/mcp                    ║
║   SSE endpoint: http://localhost:${PORT}/mcp/sse                ║
║                                                               ║
║   Available Tools:                                            ║
║   - browse_vouchers: Browse digital vouchers                  ║
║   - process_payment: Process voucher payment                  ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});

export default app;
