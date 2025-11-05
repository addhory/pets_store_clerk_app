import React from "react";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { API, type Inventory } from "@/services/api";

export default function InventorySummary() {
  const [inventory, setInventory] = useState<Inventory | null>(null);

  const [loadingInventory, setLoadingInventory] = useState<boolean>(true);

  // Real-time inventory polling
  useEffect(() => {
    const loadInventory = async () => {
      try {
        setLoadingInventory(true);
        const data = await API.getInventory();
        setInventory(data);
      } catch (e: unknown) {
        console.error(e);
      } finally {
        setLoadingInventory(false);
      }
    };
    loadInventory();
  }, []);

  if (loadingInventory) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle>
                <Skeleton className="h-5 w-24" />
              </CardTitle>
              <CardDescription>
                <Skeleton className="h-3 w-36" />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-6 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Approved</CardTitle>
          <CardDescription>Orders approved</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">
            {inventory?.approved ?? 0}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Placed</CardTitle>
          <CardDescription>Orders placed</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">{inventory?.placed ?? 0}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Delivered</CardTitle>
          <CardDescription>Orders delivered</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-semibold">
            {inventory?.delivered ?? 0}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
