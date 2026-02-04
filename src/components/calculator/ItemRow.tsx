import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Package, Truck, Plus, Trash2 } from "lucide-react";

export interface ItemData {
  id: string;
  itemPrice: string;
  shippingCost: string;
  additionalCharges: string;
}

interface ItemRowProps {
  item: ItemData;
  index: number;
  onUpdate: (id: string, field: keyof Omit<ItemData, 'id'>, value: string) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}

const ItemRow = ({ item, index, onUpdate, onRemove, canRemove }: ItemRowProps) => {
  const handleInputChange = (field: keyof Omit<ItemData, 'id'>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      onUpdate(item.id, field, value);
    }
  };

  return (
    <div className="p-4 rounded-lg bg-secondary/30 border border-border/50 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-accent">Item {index + 1}</span>
        {canRemove && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(item.id)}
            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Item Price */}
        <div className="space-y-2">
          <Label htmlFor={`itemPrice-${item.id}`} className="text-xs font-medium flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-accent" />
            Price <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm">$</span>
            <Input
              id={`itemPrice-${item.id}`}
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={item.itemPrice}
              onChange={handleInputChange('itemPrice')}
              className="pl-7 h-10 text-sm font-mono bg-secondary/50 border-border focus:border-accent focus:ring-accent"
            />
          </div>
        </div>

        {/* Shipping Cost */}
        <div className="space-y-2">
          <Label htmlFor={`shippingCost-${item.id}`} className="text-xs font-medium flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-accent" />
            Shipping
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm">$</span>
            <Input
              id={`shippingCost-${item.id}`}
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={item.shippingCost}
              onChange={handleInputChange('shippingCost')}
              className="pl-7 h-10 text-sm font-mono bg-secondary/50 border-border focus:border-accent focus:ring-accent"
            />
          </div>
        </div>

        {/* Additional Charges */}
        <div className="space-y-2">
          <Label htmlFor={`additionalCharges-${item.id}`} className="text-xs font-medium flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-accent" />
            Additional
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-sm">$</span>
            <Input
              id={`additionalCharges-${item.id}`}
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={item.additionalCharges}
              onChange={handleInputChange('additionalCharges')}
              className="pl-7 h-10 text-sm font-mono bg-secondary/50 border-border focus:border-accent focus:ring-accent"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemRow;
