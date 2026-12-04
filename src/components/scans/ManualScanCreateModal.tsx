import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { FilePlus2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePermission } from "@/components/Permission";
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/form";
import { CustomerCreateModal } from "@/components/customers/CustomerCreateModal";
import { DOCUMENT_SCAN_TYPE_OPTIONS } from "@/lib/api/services/document-scans";
import {
  customersService,
  customerDisplayName,
} from "@/lib/api/services/customers";
import { customerModuleConfig } from "@/lib/customer-module";
import { DROPDOWN_FETCH_SIZE } from "@/lib/dropdown-fetch";
import { createManualScanSchema } from "@/lib/scan-form-validation";
import { cn } from "@/lib/utils";

async function fetchCustomerOptions(search: string): Promise<SearchableSelectOption[]> {
  const res = await customersService.list({
    page: 1,
    pageSize: DROPDOWN_FETCH_SIZE,
    search,
  });
  return (res.data?.items ?? []).map((row) => ({
    value: row.id,
    label: `${customerDisplayName(row)} (${row.customerNumber})`,
  }));
}

export type ManualScanCreateModalProps = {
  open: boolean;
  onClose: () => void;
  /** When provided, locks creation to this customer and hides the customer selector. */
  customerId?: string;
};

export function ManualScanCreateModal({
  open,
  onClose,
  customerId: lockedCustomerId,
}: ManualScanCreateModalProps) {
  const navigate = useNavigate();
  const canAddCustomer = usePermission({
    route: customerModuleConfig.permissionRoute,
    action: "modify",
  });
  const [documentType, setDocumentType] = useState<string>(
    DOCUMENT_SCAN_TYPE_OPTIONS[0]?.value ?? "",
  );
  const [documentTypeInvalid, setDocumentTypeInvalid] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedCustomerLabel, setSelectedCustomerLabel] = useState<string | null>(
    null,
  );
  const [customerModalOpen, setCustomerModalOpen] = useState(false);

  const customerLocked = Boolean(lockedCustomerId);

  useEffect(() => {
    if (!open) return;
    setDocumentType(DOCUMENT_SCAN_TYPE_OPTIONS[0]?.value ?? "");
    setDocumentTypeInvalid(false);
    if (!customerLocked) {
      setSelectedCustomerId("");
      setSelectedCustomerLabel(null);
    }
  }, [open, customerLocked]);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md rounded-lg border bg-card p-6"
          onClick={(event) => event.stopPropagation()}
        >
          <h3 className="font-display text-lg font-semibold">Create form manually</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose a document type to open an empty form. Nothing is saved until you click
            Save.
          </p>
          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="manual-document-type">
                Document type
                <span className="ml-0.5 text-destructive" aria-hidden>
                  *
                </span>
              </label>
              <Select
                value={documentType}
                onValueChange={(value) => {
                  setDocumentType(value);
                  setDocumentTypeInvalid(false);
                }}
              >
                <SelectTrigger
                  id="manual-document-type"
                  aria-invalid={documentTypeInvalid || undefined}
                  className={cn(
                    "h-9 w-full",
                    documentTypeInvalid && "border-destructive focus:ring-destructive",
                  )}
                >
                  <SelectValue placeholder="Select form type" />
                </SelectTrigger>
                <SelectContent>
                  {DOCUMENT_SCAN_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {!customerLocked ? (
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Customer (optional)</label>
                <SearchableSelect
                  value={selectedCustomerId}
                  onValueChange={(value) => {
                    if (!value) {
                      setSelectedCustomerId("");
                      setSelectedCustomerLabel(null);
                    }
                  }}
                  onSelect={(option) => {
                    setSelectedCustomerId(option.value);
                    setSelectedCustomerLabel(option.label);
                  }}
                  queryKey={["customers", "scan-manual-create"]}
                  fetchOptions={fetchCustomerOptions}
                  selectedLabel={selectedCustomerLabel}
                  emptyOption={{ value: "", label: "No customer" }}
                  placeholder="No customer"
                  searchPlaceholder="Search customers…"
                  aria-label="Optional customer"
                  className="w-full"
                  clearable={Boolean(selectedCustomerId)}
                  clearLabel="No customer"
                  onAddNew={canAddCustomer ? () => setCustomerModalOpen(true) : undefined}
                  addNewLabel={customerModuleConfig.labels.addButton}
                />
              </div>
            ) : null}
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                const parsed = createManualScanSchema.safeParse({
                  documentType,
                  customerId:
                    lockedCustomerId ?? (selectedCustomerId || undefined),
                });
                if (!parsed.success) {
                  setDocumentTypeInvalid(true);
                  toast.error(
                    parsed.error.issues[0]?.message || "Select a document type",
                    { id: "form-validation" },
                  );
                  return;
                }
                onClose();
                if (!customerLocked) {
                  setSelectedCustomerId("");
                  setSelectedCustomerLabel(null);
                }
                void navigate({
                  to: "/scans/new",
                  search: {
                    documentType: parsed.data.documentType,
                    ...(parsed.data.customerId
                      ? { customerId: parsed.data.customerId }
                      : {}),
                  },
                });
              }}
            >
              <FilePlus2 className="mr-1 h-4 w-4" />
              Open form
            </Button>
          </div>
        </div>
      </div>

      {!customerLocked && canAddCustomer ? (
        <CustomerCreateModal
          open={customerModalOpen}
          onClose={() => setCustomerModalOpen(false)}
          onCreated={(customer) => {
            setSelectedCustomerId(customer.id);
            setSelectedCustomerLabel(
              `${customerDisplayName(customer)} (${customer.customerNumber})`,
            );
          }}
        />
      ) : null}
    </>
  );
}
