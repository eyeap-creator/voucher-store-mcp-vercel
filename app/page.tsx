"use client";

import { useState } from "react";
import { ProductBrowser } from "@/components/widgets/product-browser";
import { PaymentFlow } from "@/components/widgets/payment-flow";
import { type Voucher, type PurchaseConfirmation } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingBag, CreditCard, RotateCcw } from "lucide-react";

type DemoView = "browse" | "payment";

export default function Home() {
  const [view, setView] = useState<DemoView>("browse");
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const [purchaseResult, setPurchaseResult] = useState<PurchaseConfirmation | null>(null);

  const handleSelectProduct = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    setView("payment");
    setPurchaseResult(null);
  };

  const handleBack = () => {
    setView("browse");
    setSelectedVoucher(null);
  };

  const handleComplete = (confirmation: PurchaseConfirmation) => {
    setPurchaseResult(confirmation);
  };

  const resetDemo = () => {
    setView("browse");
    setSelectedVoucher(null);
    setPurchaseResult(null);
  };

  return (
    <main className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-bold text-xl text-gray-900">MCP Widget POC</h1>
              <p className="text-sm text-gray-500">OpenAI Apps SDK - ChatGPT iframe widgets</p>
            </div>
            <Button variant="outline" size="sm" onClick={resetDemo}>
              <RotateCcw className="h-3 w-3 mr-2" />
              Reset
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <Tabs defaultValue="demo" className="space-y-6">
          <TabsList>
            <TabsTrigger value="demo">Widget Preview</TabsTrigger>
            <TabsTrigger value="info">Implementation</TabsTrigger>
          </TabsList>

          <TabsContent value="demo" className="space-y-6">
            {/* Widget Label */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              {view === "browse" ? (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>Product Browser Widget</span>
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  <span>Payment Flow Widget</span>
                </>
              )}
              <span className="text-gray-400">|</span>
              <span className="text-gray-400">Simulated ChatGPT iframe</span>
            </div>

            {/* Iframe Simulation Container */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden max-w-xl">
              {view === "browse" && (
                <ProductBrowser onSelectProduct={handleSelectProduct} />
              )}
              {view === "payment" && selectedVoucher && (
                <PaymentFlow
                  voucher={selectedVoucher}
                  onBack={handleBack}
                  onComplete={handleComplete}
                />
              )}
            </div>

            {/* Debug Output */}
            {purchaseResult && (
              <div className="bg-white rounded-xl shadow-sm border border-green-200 overflow-hidden max-w-xl">
                <div className="px-4 py-2 bg-green-50 border-b border-green-200">
                  <span className="text-sm font-medium text-green-700">MCP Response</span>
                </div>
                <pre className="p-4 text-xs bg-gray-50 overflow-auto">
                  {JSON.stringify(purchaseResult, null, 2)}
                </pre>
              </div>
            )}
          </TabsContent>

          <TabsContent value="info" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Browse Widget Info */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 border-b bg-gray-50">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-gray-600" />
                    browse_vouchers
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-sm text-gray-600">
                    Returns a horizontally scrollable product catalog widget.
                  </p>
                  <div className="text-xs space-y-1">
                    <p className="font-medium text-gray-700">Data fields:</p>
                    <ul className="text-gray-500 space-y-0.5 ml-3">
                      <li>- Name, Category</li>
                      <li>- Original price, Discount price</li>
                      <li>- Discount percentage tag</li>
                      <li>- Competitor price</li>
                      <li>- Rating, Amount sold</li>
                    </ul>
                  </div>
                  <div className="p-2 bg-gray-100 rounded text-xs font-mono">
                    browse_vouchers(category?, search?)
                  </div>
                </div>
              </div>

              {/* Payment Widget Info */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 border-b bg-gray-50">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-gray-600" />
                    process_payment
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-sm text-gray-600">
                    Handles complete payment flow within the iframe.
                  </p>
                  <div className="text-xs space-y-1">
                    <p className="font-medium text-gray-700">Flow steps:</p>
                    <ul className="text-gray-500 space-y-0.5 ml-3">
                      <li>1. Order summary</li>
                      <li>2. Credit card input</li>
                      <li>3. Payment processing</li>
                      <li>4. Voucher code display</li>
                    </ul>
                  </div>
                  <div className="p-2 bg-gray-100 rounded text-xs font-mono">
                    process_payment(voucher_id)
                  </div>
                </div>
              </div>
            </div>

            {/* MCP Server */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 border-b bg-gray-50">
                <h3 className="font-semibold text-sm">MCP Server Setup</h3>
              </div>
              <div className="p-4">
                <pre className="text-xs bg-gray-100 p-4 rounded-lg overflow-auto">
{`cd mcp-server
pnpm install
pnpm start

# Server runs on http://localhost:8000/mcp
# SSE endpoint: http://localhost:8000/mcp/sse`}
                </pre>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
