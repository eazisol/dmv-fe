import { useState } from "react";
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

type ManageFormTab = "elt" | "shortcut";

export function ManageFormsPage() {
  const [tab, setTab] = useState<ManageFormTab>("elt");

  return (
    <RequirePermission route={MANAGE_FORMS_ROUTE} action="read">
      <div>
        <PageHeader title="Manage Form" />

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as ManageFormTab)}
          className="mt-1"
        >
          <TabsList className={cn(underlineTabListClass, "mb-4 w-full border-b border-border")}>
            <TabsTrigger value="elt" className={underlineTabTriggerClass}>
              ELT #
            </TabsTrigger>
            <TabsTrigger value="shortcut" className={underlineTabTriggerClass}>
              Shortcut
            </TabsTrigger>
          </TabsList>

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
