import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormPageCard } from "@/components/FormPageCard";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, SubmitButton, SwitchField } from "@/components/form";
import { RequirePermission } from "@/components/Permission";
import { CustomerFormFields } from "@/components/customers/CustomerFormFields";
import { customersService } from "@/lib/api/services/customers";
import { notifyApiError } from "@/lib/api/axios";
import { customerModuleConfig as cfg } from "@/lib/customer-module";
import {
  customerFormSchema,
  emptyCustomerFormValues,
  toCreateCustomerPayload,
  type CustomerFormValues,
} from "@/lib/customer-form";

export function CustomerCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: emptyCustomerFormValues,
  });

  const createMutation = useMutation({
    mutationFn: (values: CustomerFormValues) =>
      customersService.create(toCreateCustomerPayload(values)),
    onSuccess: (res) => {
      toast.success(
        res.message ||
          `${[res.data?.firstName, res.data?.lastName].filter(Boolean).join(" ") || cfg.labels.entityTitle} created`,
      );
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
      const id = res.data?.id;
      if (id) {
        navigate({ to: "/customers/$id", params: { id } });
      } else {
        navigate({ to: "/customers" });
      }
    },
  });

  async function submit(values: CustomerFormValues) {
    try {
      await createMutation.mutateAsync(values);
    } catch (err) {
      notifyApiError(err, `Failed to create ${cfg.labels.entity}`);
    }
  }

  return (
    <RequirePermission route={cfg.permissionRoute} action="modify">
      <Form form={form} onSubmit={submit} className="w-full max-w-3xl">
        <FormPageCard
          title={cfg.labels.addTitle}
          back={{ to: cfg.listPath, label: cfg.labels.backLabel }}
          headerActions={<SwitchField<CustomerFormValues> name="isActive" label="Active" />}
          maxWidth="w-full max-w-3xl"
          footer={
            <div className="flex w-full flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigate({ to: "/customers" })}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <SubmitButton size="sm" loadingText="Saving…">
                {createMutation.isPending ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : null}
                {cfg.labels.createButton}
              </SubmitButton>
            </div>
          }
        >
          <CustomerFormFields
            embedded
            disabled={createMutation.isPending}
            autoFocusFirstName
          />
        </FormPageCard>
      </Form>
    </RequirePermission>
  );
}
