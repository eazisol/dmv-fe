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
import { EltFormFields } from "@/components/elts/EltFormFields";
import { eltsService } from "@/lib/api/services/elts";
import { notifyApiError } from "@/lib/api/axios";
import { eltModuleConfig as cfg } from "@/lib/elt-module";
import {
  emptyEltFormValues,
  eltFormSchema,
  toCreateEltPayload,
  type EltFormValues,
} from "@/lib/elt-form";

export function EltCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const form = useForm<EltFormValues>({
    resolver: zodResolver(eltFormSchema),
    defaultValues: emptyEltFormValues,
  });

  const createMutation = useMutation({
    mutationFn: (values: EltFormValues) =>
      eltsService.create(toCreateEltPayload(values)),
    onSuccess: (res) => {
      toast.success(res.message || `${res.data?.code || cfg.labels.entityTitle} created`);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
      const id = res.data?.id;
      if (id) {
        navigate({ to: "/elts/$id", params: { id } });
      } else {
        navigate({ to: cfg.listPath, search: cfg.listSearch });
      }
    },
  });

  async function submit(values: EltFormValues) {
    try {
      await createMutation.mutateAsync(values);
    } catch (err) {
      notifyApiError(err, `Failed to create ${cfg.labels.entity}`);
    }
  }

  return (
    <RequirePermission route={cfg.permissionRoute} action="modify">
      <Form form={form} onSubmit={submit} className="w-full max-w-2xl">
        <FormPageCard
          title={cfg.labels.addTitle}
          back={{ to: cfg.listPath, search: { ...cfg.listSearch }, label: cfg.labels.backLabel }}
          headerActions={<SwitchField<EltFormValues> name="isActive" label="Active" />}
          maxWidth="w-full max-w-2xl"
          footer={
            <div className="flex w-full flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigate({ to: cfg.listPath, search: cfg.listSearch })}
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
          <EltFormFields embedded disabled={createMutation.isPending} autoFocusCode />
        </FormPageCard>
      </Form>
    </RequirePermission>
  );
}
