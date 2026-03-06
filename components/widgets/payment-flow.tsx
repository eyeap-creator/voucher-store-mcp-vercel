"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CreditCard,
  Lock,
  CheckCircle2,
  Copy,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { type Voucher, type PurchaseConfirmation, generateVoucherCode, generateTransactionId } from "@/lib/types";

type PaymentStep = "summary" | "payment" | "confirmation";

interface PaymentFlowProps {
  voucher: Voucher;
  onBack?: () => void;
  onComplete?: (confirmation: PurchaseConfirmation) => void;
  className?: string;
}

export function PaymentFlow({ voucher, onBack, onComplete, className }: PaymentFlowProps) {
  const [step, setStep] = useState<PaymentStep>("summary");
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmation, setConfirmation] = useState<PurchaseConfirmation | null>(null);
  const [copied, setCopied] = useState(false);

  // Form state
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardholderName, setCardholderName] = useState("");

  // Form errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    const groups = digits.match(/.{1,4}/g);
    return groups ? groups.join(" ") : digits;
  };

  const formatExpiryDate = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 2) {
      return digits.slice(0, 2) + "/" + digits.slice(2);
    }
    return digits;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    const cleanCardNumber = cardNumber.replace(/\s/g, "");
    if (cleanCardNumber.length !== 16) {
      newErrors.cardNumber = "Enter 16 digits";
    }

    const [month, year] = expiryDate.split("/");
    if (!month || !year || parseInt(month) < 1 || parseInt(month) > 12) {
      newErrors.expiryDate = "Invalid date";
    }

    if (cvv.length < 3 || cvv.length > 4) {
      newErrors.cvv = "3-4 digits";
    }

    if (cardholderName.length < 2) {
      newErrors.cardholderName = "Required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitPayment = async () => {
    if (!validateForm()) return;

    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const now = new Date();
    const expiryDateCalc = new Date(now);
    expiryDateCalc.setDate(expiryDateCalc.getDate() + voucher.validityDays);

    const purchaseConfirmation: PurchaseConfirmation = {
      transactionId: generateTransactionId(),
      voucherCode: generateVoucherCode(),
      purchaseDate: now.toISOString(),
      expiryDate: expiryDateCalc.toISOString(),
      voucher,
    };

    setConfirmation(purchaseConfirmation);
    setIsProcessing(false);
    setStep("confirmation");
    onComplete?.(purchaseConfirmation);
  };

  const copyVoucherCode = () => {
    if (confirmation) {
      navigator.clipboard.writeText(confirmation.voucherCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const savings = voucher.originalPrice - voucher.discountPrice;

  return (
    <div className={`w-full bg-white ${className}`}>
      {/* Step: Summary */}
      {step === "summary" && (
        <div className="p-4">
          {/* Header */}
          <div className="flex items-center gap-2 mb-4">
            {onBack && (
              <button
                onClick={onBack}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ArrowLeft className="h-4 w-4 text-gray-600" />
              </button>
            )}
            <h2 className="font-semibold text-base text-gray-900">Order Summary</h2>
          </div>

          {/* Product Row */}
          <div className="flex gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center shrink-0">
              <span className="text-lg font-bold text-gray-400">
                {voucher.name.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm text-gray-900 truncate">{voucher.name}</h3>
              <p className="text-xs text-gray-500">Valid for {voucher.validityDays} days</p>
            </div>
          </div>

          {/* Price Summary */}
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Original price</span>
              <span className="line-through">${voucher.originalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-${savings.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t">
              <span>Total</span>
              <span>${voucher.discountPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* Continue Button */}
          <Button className="w-full mt-4" onClick={() => setStep("payment")}>
            <CreditCard className="h-4 w-4 mr-2" />
            Continue to Payment
          </Button>
        </div>
      )}

      {/* Step: Payment */}
      {step === "payment" && (
        <div className="p-4">
          {/* Header */}
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={() => setStep("summary")}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ArrowLeft className="h-4 w-4 text-gray-600" />
            </button>
            <h2 className="font-semibold text-base text-gray-900">Payment</h2>
          </div>

          {/* Security Note */}
          <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg mb-4">
            <Shield className="h-4 w-4 text-green-600" />
            <span className="text-xs text-green-700">Secured with 256-bit encryption</span>
          </div>

          {/* Card Form */}
          <div className="space-y-3">
            {/* Card Number */}
            <div>
              <Label className="text-xs text-gray-600">Card Number</Label>
              <div className="relative mt-1">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  className={`pl-10 h-9 text-sm ${errors.cardNumber ? "border-red-400" : ""}`}
                />
              </div>
              {errors.cardNumber && <p className="text-[10px] text-red-500 mt-0.5">{errors.cardNumber}</p>}
            </div>

            {/* Expiry & CVV Row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-gray-600">Expiry</Label>
                <Input
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                  className={`h-9 text-sm mt-1 ${errors.expiryDate ? "border-red-400" : ""}`}
                />
                {errors.expiryDate && <p className="text-[10px] text-red-500 mt-0.5">{errors.expiryDate}</p>}
              </div>
              <div>
                <Label className="text-xs text-gray-600">CVV</Label>
                <div className="relative mt-1">
                  <Input
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    className={`h-9 text-sm pr-8 ${errors.cvv ? "border-red-400" : ""}`}
                  />
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                </div>
                {errors.cvv && <p className="text-[10px] text-red-500 mt-0.5">{errors.cvv}</p>}
              </div>
            </div>

            {/* Cardholder Name */}
            <div>
              <Label className="text-xs text-gray-600">Cardholder Name</Label>
              <Input
                placeholder="John Doe"
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
                className={`h-9 text-sm mt-1 ${errors.cardholderName ? "border-red-400" : ""}`}
              />
              {errors.cardholderName && <p className="text-[10px] text-red-500 mt-0.5">{errors.cardholderName}</p>}
            </div>
          </div>

          {/* Pay Button */}
          <Button
            className="w-full mt-4"
            onClick={handleSubmitPayment}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Processing...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 mr-2" />
                Pay ${voucher.discountPrice.toFixed(2)}
              </>
            )}
          </Button>
        </div>
      )}

      {/* Step: Confirmation */}
      {step === "confirmation" && confirmation && (
        <ConfirmationView
          confirmation={confirmation}
          copied={copied}
          onCopy={copyVoucherCode}
        />
      )}
    </div>
  );
}

interface ConfirmationViewProps {
  confirmation: PurchaseConfirmation;
  copied: boolean;
  onCopy: () => void;
}

function ConfirmationView({ confirmation, copied, onCopy }: ConfirmationViewProps) {
  const [formattedPurchaseDate, setFormattedPurchaseDate] = useState("");
  const [formattedExpiryDate, setFormattedExpiryDate] = useState("");

  useEffect(() => {
    setFormattedPurchaseDate(new Date(confirmation.purchaseDate).toLocaleDateString());
    setFormattedExpiryDate(new Date(confirmation.expiryDate).toLocaleDateString());
  }, [confirmation.purchaseDate, confirmation.expiryDate]);

  return (
    <div className="p-4">
      {/* Success Icon */}
      <div className="text-center mb-4">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-2">
          <CheckCircle2 className="h-6 w-6 text-green-600" />
        </div>
        <h2 className="font-semibold text-base text-gray-900">Payment Successful!</h2>
        <p className="text-xs text-gray-500">Your voucher is ready</p>
      </div>

      {/* Voucher Code Box */}
      <div className="p-4 bg-gray-900 rounded-lg text-center mb-4">
        <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Your Voucher Code</p>
        <div className="flex items-center justify-center gap-2">
          <code className="text-xl font-mono font-bold text-white tracking-widest">
            {confirmation.voucherCode}
          </code>
          <button
            onClick={onCopy}
            className="p-1.5 hover:bg-gray-700 rounded transition-colors"
          >
            {copied ? (
              <CheckCircle2 className="h-4 w-4 text-green-400" />
            ) : (
              <Copy className="h-4 w-4 text-gray-400" />
            )}
          </button>
        </div>
        {copied && <p className="text-[10px] text-green-400 mt-1">Copied!</p>}
      </div>

      {/* Purchase Details */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Product</span>
          <span className="text-gray-900 font-medium truncate ml-4 max-w-[60%] text-right">
            {confirmation.voucher.name}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Amount Paid</span>
          <span className="text-gray-900 font-medium">
            ${confirmation.voucher.discountPrice.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Transaction ID</span>
          <span className="text-gray-600 font-mono text-xs">{confirmation.transactionId}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Purchase Date</span>
          <span className="text-gray-900">{formattedPurchaseDate || "-"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Valid Until</span>
          <span className="text-gray-900">{formattedExpiryDate || "-"}</span>
        </div>
      </div>

      {/* Notice */}
      <div className="mt-4 p-2 bg-amber-50 rounded-lg">
        <p className="text-[10px] text-amber-700 text-center">
          Save your voucher code. A confirmation has been sent to your email.
        </p>
      </div>
    </div>
  );
}

export default PaymentFlow;
