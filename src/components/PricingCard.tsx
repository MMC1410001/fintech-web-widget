import { useState } from "react";
import { ChevronDown, ChevronUp, Wallet, TrendingUp, Shield, Calculator, CreditCard, FileText } from "lucide-react";

const planningItems = [
  {
    icon: Wallet,
    title: "Income and Expense Planning",
    features: [
      "Create budget and track expense",
      "Analyse and improve your cash flow",
      "Grow and diversify your income sources",
    ],
  },
  {
    icon: TrendingUp,
    title: "Investment Planning",
    features: [
      "Smart asset allocation & diversification",
      "Planning for every life goal",
      "Rebalancing regularly",
    ],
  },
  {
    icon: Shield,
    title: "Insurance Planning",
    features: [
      "Policy evaluation",
      "Right coverage recommendations",
      "Full execution assistance",
    ],
  },
  {
    icon: Calculator,
    title: "Tax Planning",
    features: [
      "Year-round tax strategy",
      "Salary restructuring",
      "ITR filing by CAs",
    ],
  },
  {
    icon: CreditCard,
    title: "Loan Planning",
    features: [
      "Check if you can afford a new loan",
      "Smart ways to repay loans faster",
      "Fix and improve your credit score",
    ],
  },
  {
    icon: FileText,
    title: "Will & Estate Planning",
    features: [
      "Create your Will and Trust",
      "Store all important documents in one place",
      "Decide who gets what",
    ],
  },
];

export function PricingCard() {
  const [expandedItem, setExpandedItem] = useState(0);

  return (
    <div className="bg-secondary rounded-2xl p-4 lg:p-5 shadow-card border-2 border-primary">
      {/* Header */}
      <div className="text-center mb-4">
        <h3 className="font-serif text-2xl lg:text-3xl text-foreground mb-2">
          What do you get in{" "}
          <span className="line-through text-muted-foreground">₹2499</span>
        </h3>
        <div className="flex items-center justify-center gap-2">
          <span className="bg-accent text-accent-foreground px-3 py-1 rounded-md font-bold text-lg">
            FREE
          </span>
          <span className="font-serif text-2xl text-foreground">financial plan?</span>
        </div>
      </div>

      {/* Accordion Items */}
      <div className="space-y-1.5">
        {planningItems.map((item, index) => {
          const Icon = item.icon;
          const isExpanded = expandedItem === index;
          
          return (
            <div
              key={index}
              className="border border-border rounded-lg overflow-hidden bg-card"
            >
              <button
                onClick={() => setExpandedItem(index)}
                className="w-full flex items-center justify-between p-3 text-left hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-primary" />
                  <span className="font-medium text-foreground">{item.title}</span>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </button>
              
              {isExpanded && (
                <div className="px-4 pb-4 pt-0">
                  <ul className="space-y-1.5 pl-6">
                    {item.features.map((feature, featureIndex) => (
                      <li
                        key={featureIndex}
                        className="text-sm text-muted-foreground flex items-start gap-2"
                      >
                        <span className="text-primary mt-1">◆</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
