import { useState, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Calculator, Package, Truck, Plus, Percent, Receipt, ArrowRightLeft, Plane, Ship } from "lucide-react";
import ItemRow, { ItemData } from "./calculator/ItemRow";
import BreakdownItem from "./calculator/BreakdownItem";
import ShippingCalculator, { ShippingMethod, SHIPPING_RATES } from "./calculator/ShippingCalculator";

const SERVICE_CHARGE_RATE = 0.035; // 3.5%
const VAT_RATE = 0.075; // 7.5%

const createNewItem = (): ItemData => ({
  id: crypto.randomUUID(),
  itemPrice: "",
  shippingCost: "",
  additionalCharges: "",
});

const ProcurementCalculator = () => {
  const [items, setItems] = useState<ItemData[]>([createNewItem()]);
  const [exchangeRate, setExchangeRate] = useState<string>("");
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("none");
  const [weight, setWeight] = useState<string>("");
  const [useManualPrice, setUseManualPrice] = useState<boolean>(false);
  const [manualPrice, setManualPrice] = useState<string>("");

  const handleUpdateItem = useCallback((id: string, field: keyof Omit<ItemData, 'id'>, value: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleAddItem = useCallback(() => {
    setItems(prev => [...prev, createNewItem()]);
  }, []);

  const calculations = useMemo(() => {
    let totalItemPrice = 0;
    let totalShipping = 0;
    let totalAdditional = 0;

    items.forEach(item => {
      totalItemPrice += parseFloat(item.itemPrice) || 0;
      totalShipping += parseFloat(item.shippingCost) || 0;
      totalAdditional += parseFloat(item.additionalCharges) || 0;
    });

    // Calculate US to Nigeria shipping
    const weightValue = parseFloat(weight) || 0;
    const manualPriceValue = parseFloat(manualPrice) || 0;
    const usToNigeriaShipping = shippingMethod !== "none" 
      ? (useManualPrice ? manualPriceValue : weightValue * SHIPPING_RATES[shippingMethod])
      : 0;

    // Procurement subtotal (excludes US-Nigeria shipping)
    const procurementSubtotal = totalItemPrice + totalShipping + totalAdditional;
    // Service charge only applies to procurement, not shipping
    const serviceCharge = procurementSubtotal * SERVICE_CHARGE_RATE;
    // VAT on service charge (for procurement)
    const procurementVat = serviceCharge * VAT_RATE;
    // VAT on shipping (no service charge on shipping, but VAT applies)
    const shippingVat = usToNigeriaShipping * VAT_RATE;
    // Total VAT
    const vat = procurementVat + shippingVat;
    // Grand total includes everything
    const subtotal = procurementSubtotal + usToNigeriaShipping;
    const total = subtotal + serviceCharge + vat;
    const rate = parseFloat(exchangeRate) || 0;
    const totalInNaira = total * rate;

    return {
      itemPrice: totalItemPrice,
      shippingCost: totalShipping,
      additionalCharges: totalAdditional,
      usToNigeriaShipping,
      subtotal,
      serviceCharge,
      procurementVat,
      shippingVat,
      vat,
      total,
      totalInNaira,
    };
  }, [items, exchangeRate, shippingMethod, weight, useManualPrice, manualPrice]);

  const handleExchangeRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setExchangeRate(value);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-2xl animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl calculator-gradient mb-4 shadow-lg">
            <Calculator className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
            Procurement Calculator
          </h1>
          <p className="text-muted-foreground mt-2">
            Calculate your total procurement cost with service fees and VAT
          </p>
        </div>

        {/* Calculator Card */}
        <Card className="shadow-lg border-0 bg-card">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Package className="w-5 h-5 text-accent" />
                Enter Items
              </CardTitle>
              <span className="text-sm text-muted-foreground">
                {items.length} item{items.length !== 1 ? 's' : ''}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.map((item, index) => (
              <ItemRow
                key={item.id}
                item={item}
                index={index}
                onUpdate={handleUpdateItem}
                onRemove={handleRemoveItem}
                canRemove={items.length > 1}
              />
            ))}
            
            <Button
              variant="outline"
              onClick={handleAddItem}
              className="w-full border-dashed border-2 hover:border-accent hover:bg-accent/5"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Another Item
            </Button>
          </CardContent>
        </Card>

        {/* US to Nigeria Shipping */}
        <ShippingCalculator
          shippingMethod={shippingMethod}
          weight={weight}
          onMethodChange={setShippingMethod}
          onWeightChange={setWeight}
          shippingCost={calculations.usToNigeriaShipping}
          useManualPrice={useManualPrice}
          manualPrice={manualPrice}
          onUseManualPriceChange={setUseManualPrice}
          onManualPriceChange={setManualPrice}
        />

        {/* Breakdown Card */}
        <Card className="mt-6 shadow-lg border-0 bg-card animate-slide-up">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Receipt className="w-5 h-5 text-accent" />
              Cost Breakdown
              {items.length > 1 && (
                <span className="text-xs font-normal text-muted-foreground ml-2">
                  (Combined totals for {items.length} items)
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {calculations.itemPrice > 0 && (
              <BreakdownItem
                label="Total Item Prices"
                value={calculations.itemPrice}
                icon={<Package className="w-4 h-4" />}
              />
            )}
            {calculations.shippingCost > 0 && (
              <BreakdownItem
                label="Item Shipping Costs"
                value={calculations.shippingCost}
                icon={<Truck className="w-4 h-4" />}
              />
            )}
            {calculations.additionalCharges > 0 && (
              <BreakdownItem
                label="Additional Charges"
                value={calculations.additionalCharges}
                icon={<Plus className="w-4 h-4" />}
              />
            )}
            {calculations.usToNigeriaShipping > 0 && (
              <BreakdownItem
                label={`US to Nigeria (${shippingMethod === 'air' ? 'Air' : 'Sea'})`}
                value={calculations.usToNigeriaShipping}
                icon={shippingMethod === 'air' ? <Plane className="w-4 h-4" /> : <Ship className="w-4 h-4" />}
                subtitle={useManualPrice ? "Custom price" : `${parseFloat(weight)} lbs × $${SHIPPING_RATES[shippingMethod as 'air' | 'sea']}/lb`}
              />
            )}

            <Separator className="my-3" />

            <BreakdownItem
              label="Subtotal"
              value={calculations.subtotal}
              isHighlight
            />

            <BreakdownItem
              label="Service Charge"
              value={calculations.serviceCharge}
              icon={<Percent className="w-4 h-4" />}
              subtitle="3.5% of subtotal"
            />

            {calculations.serviceCharge > 0 && (
              <BreakdownItem
                label="VAT (Procurement)"
                value={calculations.procurementVat}
                icon={<Percent className="w-4 h-4" />}
                subtitle="7.5% on service charge"
              />
            )}
            {calculations.shippingVat > 0 && (
              <BreakdownItem
                label="VAT (Shipping)"
                value={calculations.shippingVat}
                icon={<Percent className="w-4 h-4" />}
                subtitle="7.5% on US-Nigeria shipping"
              />
            )}

            <Separator className="my-3" />

            <BreakdownItem
              label="Total Cost"
              value={calculations.total}
              isTotal
            />
          </CardContent>
        </Card>

        {/* Currency Converter Card */}
        <Card className="mt-6 shadow-lg border-0 bg-card animate-slide-up">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-accent" />
              Convert to Naira
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="exchangeRate" className="text-sm font-medium flex items-center gap-2">
                Exchange Rate (₦ per $1)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₦</span>
                <Input
                  id="exchangeRate"
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 1500"
                  value={exchangeRate}
                  onChange={handleExchangeRateChange}
                  className="pl-8 h-12 text-lg font-mono bg-secondary/50 border-border focus:border-accent focus:ring-accent"
                />
              </div>
            </div>

            {parseFloat(exchangeRate) > 0 && (
              <div className="result-gradient rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-accent-foreground/80">Total in Naira</p>
                    <p className="text-xs text-accent-foreground/60 mt-0.5">
                      ${calculations.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} × ₦{parseFloat(exchangeRate).toLocaleString('en-NG')}
                    </p>
                  </div>
                  <span className="text-2xl font-bold font-mono text-accent-foreground">
                    ₦{calculations.totalInNaira.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          Service charge: 3.5% • VAT: 7.5% on service charge
        </p>
      </div>
    </div>
  );
};

export default ProcurementCalculator;
