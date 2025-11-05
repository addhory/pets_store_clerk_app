import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { type Pet, type PetStatus } from "@/services/api";
import { STATUS_OPTIONS } from "@/lib/constant";
import StatusIndicator from "./StatusIndicator";

export default function PetCard({
  pet,
  onView,
  onUpdateStatus,
  onDeletePet,
}: {
  pet: Pet;
  onView: (pet: Pet) => void;
  onUpdateStatus: (pet: Pet, status: PetStatus) => void;
  onDeletePet: (pet: Pet) => void;
}) {
  const mainPhoto = pet.photoUrls?.[0] || "";

  return (
    <Card className="overflow-hidden">
      <CardHeader className="gap-3">
        <CardTitle className="text-base">{pet.name}</CardTitle>
        <CardDescription>{pet.category?.name ?? "Unknown"}</CardDescription>
        <div className="mt-2 flex flex-wrap gap-2">
          {pet.tags?.map((t) => (
            <span
              key={`${pet.id}-${t.id}-${t.name}`}
              className="rounded-md border px-2 py-1 text-xs text-muted-foreground"
            >
              #{t.name}
            </span>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="aspect-video overflow-hidden rounded-md border">
          <img
            src={mainPhoto}
            alt={pet.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <StatusIndicator status={pet.status} />
          <div className="flex items-center flex-wrap gap-2">
            <Select onValueChange={(v) => onUpdateStatus(pet, v as PetStatus)}>
              <SelectTrigger size="sm" aria-label="Update status">
                <SelectValue placeholder="Update status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={() => onView(pet)}>
              View
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onDeletePet(pet)}
            >
              Delete
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
