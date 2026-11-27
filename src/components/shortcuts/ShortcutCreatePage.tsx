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
import { ShortcutFormFields } from "@/components/shortcuts/ShortcutFormFields";
import { shortcutsService } from "@/lib/api/services/shortcuts";
import { notifyApiError } from "@/lib/api/axios";
import { shortcutModuleConfig as cfg } from "@/lib/shortcut-module";
import {
  emptyShortcutFormValues,
  shortcutFormSchema,
  toCreateShortcutPayload,
  type ShortcutFormValues,
} from "@/lib/shortcut-form";

export function ShortcutCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const form = useForm<ShortcutFormValues>({
    resolver: zodResolver(shortcutFormSchema),
    defaultValues: emptyShortcutFormValues,
  });

  const createMutation = useMutation({
    mutationFn: (values: ShortcutFormValues) =>
      shortcutsService.create(toCreateShortcutPayload(values)),
    onSuccess: (res) => {
      toast.success(res.message || `${res.data?.code || cfg.labels.entityTitle} created`);
      queryClient.invalidateQueries({ queryKey: cfg.queryKey });
      const id = res.data?.id;
      if (id) {
        navigate({ to: "/shortcuts/$id", params: { id } });
      } else {
        navigate({ to: cfg.listPath, search: cfg.listSearch });
      }
    },
  });

  async function submit(values: ShortcutFormValues) {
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
          headerActions={<SwitchField<ShortcutFormValues> name="isActive" label="Active" />}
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
          <ShortcutFormFields
            embedded
            disabled={createMutation.isPending}
            autoFocusCode
          />
        </FormPageCard>
      </Form>
    </RequirePermission>
  );
}
