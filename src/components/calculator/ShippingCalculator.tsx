import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plane, Ship, Scale } from "lucide-react";

export type ShippingMethod = "air" | "sea" | "none";

export const SHIPPING_RATES = {
  air: 6.5,
  sea: 2.5,
} as const;

interface ShippingCalculatorProps {
  shippingMethod: ShippingMethod;
  weight: string;
  onMethodChange: (method: ShippingMethod) => void;
  onWeightChange: (weight: string) => void;
  shippingCost: number;
  useManualPrice: boolean;
  manualPrice: string;
  onUseManualPriceChange: (value: boolean) => void;
  onManualPriceChange: (value: string) => void;
}

const ShippingCalculator = ({
  shippingMethod,
  weight,
  onMethodChange,
  onWeightChange,
  shippingCost,
  useManualPrice,
  manualPrice,
  onUseManualPriceChange,
  onManualPriceChange,
}: ShippingCalculatorProps) => {
  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      onWeightChange(value);
    }
  };

  const handleManualPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      onManualPriceChange(value);
    }
  };

  return (
    <Card className="shadow-lg border-0 bg-card mt-6">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Scale className="w-5 h-5 text-accent" />
          US to Nigeria Shipping
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Calculate shipping cost based on weight or enter a custom price
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Shipping Method */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Shipping Method</Label>
          <Select
            value={shippingMethod}
            onValueChange={(value: ShippingMethod) => onMethodChange(value)}
          >
            <SelectTrigger className="h-12 bg-secondary/50 border-border focus:border-accent focus:ring-accent">
              <SelectValue placeholder="Select method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">
                <span className="flex items-center gap-2">
                  No Shipping
                </span>
              </SelectItem>
              <SelectItem value="air">
                <span className="flex items-center gap-2">
                  <Plane className="w-4 h-4" />
                  Air Freight - $6.5/lb
                </span>
              </SelectItem>
              <SelectItem value="sea">
                <span className="flex items-center gap-2">
                  <Ship className="w-4 h-4" />
                  Sea Freight - $2.5/lb
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {shippingMethod !== "none" && (
          <>
            {/* Manual Price Toggle */}
            <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/30">
              <div className="space-y-0.5">
                <Label htmlFor="manual-price-toggle" className="text-sm font-medium cursor-pointer">
                  Use Custom Price
                </Label>
                <p className="text-xs text-muted-foreground">
                  Enter a fixed price instead of rate calculation
                </p>
              </div>
              <Switch
                id="manual-price-toggle"
                checked={useManualPrice}
                onCheckedChange={onUseManualPriceChange}
              />
            </div>

            {useManualPrice ? (
              /* Manual Price Input */
              <div className="space-y-2">
                <Label htmlFor="manualPrice" className="text-sm font-medium flex items-center gap-1.5">
                  Custom Shipping Price
                  <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                  <Input
                    id="manualPrice"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={manualPrice}
                    onChange={handleManualPriceChange}
                    className="pl-8 h-12 text-lg font-mono bg-secondary/50 border-border focus:border-accent focus:ring-accent"
                  />
                </div>
              </div>
            ) : (
              /* Weight Input */
              <div className="space-y-2">
                <Label htmlFor="weight" className="text-sm font-medium flex items-center gap-1.5">
                  Weight (lbs)
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="weight"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={weight}
                  onChange={handleWeightChange}
                  className="h-12 text-lg font-mono bg-secondary/50 border-border focus:border-accent focus:ring-accent"
                />
              </div>
            )}
          </>
        )}

        {/* Shipping Cost Display */}
        {shippingMethod !== "none" && shippingCost > 0 && (
          <div className="rounded-lg p-4 bg-accent/10 border border-accent/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {shippingMethod === "air" ? (
                  <Plane className="w-5 h-5 text-accent" />
                ) : (
                  <Ship className="w-5 h-5 text-accent" />
                )}
                <div>
                  <p className="text-sm font-medium">
                    {shippingMethod === "air" ? "Air Freight" : "Sea Freight"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {useManualPrice 
                      ? "Custom price" 
                      : `${parseFloat(weight).toLocaleString()} lbs × $${SHIPPING_RATES[shippingMethod]}/lb`
                    }
                  </p>
                </div>
              </div>
              <span className="text-xl font-bold font-mono text-accent">
                ${shippingCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ShippingCalculator;
