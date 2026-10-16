"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useApi } from "@/hooks/use-api";
import type { Table } from "@/types/table";
import { TableManager } from "./TableManager";

export function TablesView() {
  const { data, error, loading, reload } = useApi<Table[]>("/admin/tables");
  if (loading) return <Skeleton className="h-64" />;
  if (error || !data) {
    return (
      <StateMessage title="Couldn't load tables" description={error ?? undefined}>
        <Button onClick={reload}>Try again</Button>
      </StateMessage>
    );
  }
  return <TableManager initialTables={data} />;
}
