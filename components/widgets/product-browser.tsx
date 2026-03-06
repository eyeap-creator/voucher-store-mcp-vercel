"use client";

import { useState, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { type Voucher, type VoucherCategory, mockVouchers } from "@/lib/types";

interface ProductBrowserProps {
  onSelectProduct?: (voucher: Voucher) => void;
  className?: string;
}

const categories: { value: VoucherCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "streaming", label: "Streaming" },
  { value: "gaming", label: "Gaming" },
  { value: "shopping", label: "Shopping" },
  { value: "music", label: "Music" },
  { value: "food", label: "Food" },
];

const categoryColors: Record<VoucherCategory, string> = {
  streaming: "bg-red-100 text-red-700",
  gaming: "bg-purple-100 text-purple-700",
  shopping: "bg-amber-100 text-amber-700",
  music: "bg-green-100 text-green-700",
  food: "bg-orange-100 text-orange-700",
  travel: "bg-blue-100 text-blue-700",
};

function formatNumber(num: number): string {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "k";
  }
  return num.toString();
}

export function ProductBrowser({ onSelectProduct, className }: ProductBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState<VoucherCategory | "all">("all");
  const scrollRef = useRef<HTMLDivElement>(null);

  const filteredVouchers = mockVouchers.filter((voucher) => {
    return selectedCategory === "all" || voucher.category === selectedCategory;
  });

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 280;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className={`w-full bg-white ${className}`}>
      {/* Header Row */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="font-semibold text-base text-gray-900">Digital Vouchers</h2>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => scroll("left")}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => scroll("right")}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Category Pills - Horizontal Scroll */}
      <div className="flex gap-2 px-4 py-2 overflow-x-auto scrollbar-hide border-b bg-gray-50">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap transition-colors ${
              selectedCategory === cat.value
                ? "bg-gray-900 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Horizontal Product Carousel */}
      <div
        ref={scrollRef}
        className="flex gap-3 px-4 py-4 overflow-x-auto scrollbar-hide"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {filteredVouchers.map((voucher) => (
          <VoucherCard
            key={voucher.id}
            voucher={voucher}
            onSelect={() => onSelectProduct?.(voucher)}
          />
        ))}
      </div>

      {filteredVouchers.length === 0 && (
        <div className="text-center py-8 px-4">
          <p className="text-sm text-gray-500">No vouchers found</p>
        </div>
      )}
    </div>
  );
}

interface VoucherCardProps {
  voucher: Voucher;
  onSelect: () => void;
}

function VoucherCard({ voucher, onSelect }: VoucherCardProps) {
  const competitorSavings = voucher.competitorPrice - voucher.discountPrice;

  return (
    <div
      className="flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
      style={{ scrollSnapAlign: "start" }}
      onClick={onSelect}
    >
      {/* Top Section with Category & Discount */}
      <div className="relative px-3 pt-3 pb-2">
        <div className="flex items-start justify-between">
          <Badge className={`text-[10px] px-2 py-0.5 ${categoryColors[voucher.category]}`}>
            {voucher.category}
          </Badge>
          {voucher.discountPercentage >= 15 && (
            <span className="text-[10px] font-bold text-white bg-red-500 px-2 py-0.5 rounded">
              {voucher.discountPercentage}% OFF
            </span>
          )}
        </div>

        {/* Product Name */}
        <h3 className="font-semibold text-sm text-gray-900 mt-2 line-clamp-2 leading-tight">
          {voucher.name}
        </h3>

        {/* Rating & Sold */}
        <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-500">
          <div className="flex items-center gap-0.5">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span>{voucher.rating}</span>
          </div>
          <span>|</span>
          <span>{formatNumber(voucher.amountSold)} sold</span>
        </div>
      </div>

      {/* Price Section */}
      <div className="px-3 py-2 bg-gray-50 border-t border-gray-100">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-gray-900">
            ${voucher.discountPrice.toFixed(2)}
          </span>
          <span className="text-xs text-gray-400 line-through">
            ${voucher.originalPrice.toFixed(2)}
          </span>
        </div>
        <p className="text-[10px] text-green-600 mt-0.5">
          Save ${competitorSavings.toFixed(2)} vs competitors
        </p>
      </div>

      {/* Buy Button */}
      <div className="px-3 pb-3 pt-2">
        <Button size="sm" className="w-full h-8 text-xs font-medium">
          Buy Now
        </Button>
      </div>
    </div>
  );
}

export default ProductBrowser;
