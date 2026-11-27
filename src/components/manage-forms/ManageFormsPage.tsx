import { useNavigate, useSearch } from "@tanstack/react-router";
import { PageHeader } from "@/components/AppShell";
import { RequirePermission } from "@/components/Permission";
import { EltsListPage } from "@/components/elts/EltsListPage";
import { ShortcutsListPage } from "@/components/shortcuts/ShortcutsListPage";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  underlineTabListClass,
  underlineTabTriggerClass,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const MANAGE_FORMS_ROUTE = "/manage-forms";

/** Portal target for Import / Add actions beside ELT & Shortcut tabs. */
export const MANAGE_FORM_TAB_ACTIONS_ID = "manage-form-tab-actions";

type ManageFormTab = "elt" | "shortcut";

export function ManageFormsPage() {
  const navigate = useNavigate({ from: "/manage-forms" });
  const { tab: tabFromSearch } = useSearch({ from: "/manage-forms" });
  const tab: ManageFormTab = tabFromSearch === "shortcut" ? "shortcut" : "elt";

  return (
    <RequirePermission route={MANAGE_FORMS_ROUTE} action="read">
      <div>
        <PageHeader title="Manage Form" />

        <Tabs
          value={tab}
          onValueChange={(value) => {
            const next = value as ManageFormTab;
            void navigate({
              search: { tab: next },
              replace: true,
            });
          }}
          className="mt-1"
        >
          <div className="mb-2 flex flex-wrap items-end justify-between gap-x-3 gap-y-2 border-b border-border">
            <TabsList className={cn(underlineTabListClass, "mb-0 min-w-0 flex-1 border-b-0")}>
              <TabsTrigger value="elt" className={underlineTabTriggerClass}>
                ELT
              </TabsTrigger>
              <TabsTrigger value="shortcut" className={underlineTabTriggerClass}>
                Shortcut
              </TabsTrigger>
            </TabsList>
            <div
              id={MANAGE_FORM_TAB_ACTIONS_ID}
              className="flex shrink-0 flex-wrap items-center justify-end gap-2 pb-1.5"
            />
          </div>

          <TabsContent value="elt" className="mt-0">
            <EltsListPage embedded />
          </TabsContent>
          <TabsContent value="shortcut" className="mt-0">
            <ShortcutsListPage embedded />
          </TabsContent>
        </Tabs>
      </div>
    </RequirePermission>
  );
}
