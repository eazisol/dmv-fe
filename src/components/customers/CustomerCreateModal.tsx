import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/ui/button";
import { Form, SwitchField, SubmitButton } from "@/components/form";
import { CustomerFormFields } from "@/components/customers/CustomerFormFields";
import {
  customersService,
  type ApiCustomer,
} from "@/lib/api/services/customers";
import { notifyApiError } from "@/lib/api/axios";
import { customerModuleConfig as cfg } from "@/lib/customer-module";
import {
  customerFormSchema,
  emptyCustomerFormValues,
  toCreateCustomerPayload,
  type CustomerFormValues,
} from "@/lib/customer-form";

export function CustomerCreateModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (customer: ApiCustomer) => void;
}) {
  const queryClient = useQueryClient();

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: emptyCustomerFormValues,
  });

  const mutation = useMutation({
    mutationFn: (values: CustomerFormValues) =>
      customersService.create(toCreateCustomerPayload(values)),
    onSuccess: (res) => {
      toast.success(
        res.message ||
          `${[res.data?.firstName, res.data?.lastName].filter(Boolean).join(" ") || cfg.labels.entityTitle} created`,
      );
      void queryClient.invalidateQueries({ queryKey: cfg.queryKey });
      if (res.data) onCreated?.(res.data);
      form.reset(emptyCustomerFormValues);
      onClose();
    },
    onError: (err) => notifyApiError(err, `Failed to create ${cfg.labels.entity}`),
  });

  async function submit(values: CustomerFormValues) {
    await mutation.mutateAsync(values);
  }

  if (!open) return null;

  return (
    <Form form={form} onSubmit={submit} className="contents">
      <Modal
        open={open}
        onClose={() => {
          if (mutation.isPending) return;
          onClose();
        }}
        title={cfg.labels.addTitle}
        size="lg"
        headerActions={<SwitchField<CustomerFormValues> name="isActive" label="Active" />}
      >
        <div className="space-y-3">
          <fieldset disabled={mutation.isPending} className="space-y-3">
            <CustomerFormFields
              embedded
              disabled={mutation.isPending}
              autoFocusFirstName
            />
          </fieldset>
          <div className="flex justify-end gap-2 border-t pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <SubmitButton size="sm" loadingText="Saving…">
              {mutation.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
              {cfg.labels.createButton}
            </SubmitButton>
          </div>
        </div>
      </Modal>
    </Form>
  );
}
