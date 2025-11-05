import React from "react";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { API, type Pet, type PetStatus } from "@/services/api";
import InventorySummary from "@/components/InventorySummary";
import PetCard from "@/components/PetCard";
import { PLACEHOLDER_IMG, STATUS_OPTIONS } from "@/lib/constant";
import StatusIndicator from "@/components/StatusIndicator";

const DashboardPage: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loadingPets, setLoadingPets] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<PetStatus | undefined>(
    "available"
  );
  const [tagsInput, setTagsInput] = useState<string>("");

  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);

  const loadPetsByInputTags = React.useCallback(async () => {
    try {
      setLoadingPets(true);
      setError(null);
      const tags = tagsInput.split(",").map((t) => t.trim());
      const data = await API.getPetsByTags(tags);
      setPets(data);

      // No pagination: no need to reset page
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load pets";
      setError(msg);
    } finally {
      setLoadingPets(false);
    }
  }, [tagsInput]);

  const handleApplyTags = () => {
    setStatusFilter(undefined);
    loadPetsByInputTags();
  };

  useEffect(() => {
    async function loadByFilter() {
      try {
        setLoadingPets(true);
        setError(null);
        const data = await API.getPetsByStatus(statusFilter as PetStatus);
        setPets(data);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Failed to load pets";
        setError(msg);
      } finally {
        setLoadingPets(false);
      }
    }
    if (tagsInput.trim().length === 0) {
      loadByFilter();
    }
  }, [statusFilter]);

  const handleView = (pet: Pet) => {
    setSelectedPet(pet);
    setDetailsOpen(true);
  };

  const handleUpdateStatus = async (pet: Pet, status: PetStatus) => {
    // Optimistic UI update
    const previous = [...pets];
    setPets((curr) =>
      curr.map((p) => (p.id === pet.id ? { ...p, status } : p))
    );
    try {
      await API.updatePet({ ...pet, status });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to update status";
      setError(msg);
      setPets(previous);
    }
  };

  const onDeletePet = async (pet: Pet) => {
    // Optimistic UI update
    setPets((curr) => curr.filter((p) => p.id !== pet.id));
    try {
      await API.deletePet(pet.id);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to delete pet";
      setError(msg);
      setPets((curr) => [...curr, pet]);
    }
  };

  return (
    <div className="space-y-8 p-4 sm:p-6">
      <InventorySummary />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v as PetStatus);
              setTagsInput("");
            }}
          >
            <SelectTrigger aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s[0].toUpperCase() + s.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Tags (comma-separated)"
            className="w-56"
          />
          <Button onClick={handleApplyTags}>Apply tags</Button>
          <Button
            variant="ghost"
            onClick={() => {
              setTagsInput("");
              setStatusFilter("available");
            }}
          >
            Clear
          </Button>
          {/* Removed page size control */}
        </div>
      </div>

      {error && <div className="text-destructive text-sm">{error}</div>}

      {loadingPets ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, idx) => (
            <Card key={idx}>
              <CardHeader>
                <Skeleton className="h-5 w-24" />
                <Skeleton className="mt-1 h-3 w-36" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-40 w-full" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-8 w-28" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pets.map((pet) => (
              <PetCard
                key={pet.id}
                pet={pet}
                onView={handleView}
                onUpdateStatus={handleUpdateStatus}
                onDeletePet={onDeletePet}
              />
            ))}
          </div>
          {/* Removed pagination controls */}
        </>
      )}

      <Sheet open={detailsOpen} onOpenChange={setDetailsOpen}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>{selectedPet?.name ?? "Details"}</SheetTitle>
            <SheetDescription>
              {selectedPet?.category?.name ?? "Unknown category"}
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <div className="aspect-video overflow-hidden rounded-md border">
              <img
                src={selectedPet?.photoUrls?.[0] || PLACEHOLDER_IMG}
                alt={selectedPet?.name ?? "Pet"}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Status</span>
                {selectedPet && <StatusIndicator status={selectedPet.status} />}
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedPet?.tags?.map((t) => (
                  <span
                    key={`${selectedPet?.id}-${t.id}-${t.name}`}
                    className="rounded-md border px-2 py-1 text-xs text-muted-foreground"
                  >
                    #{t.name}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <Select
                onValueChange={(v) =>
                  selectedPet && handleUpdateStatus(selectedPet, v as PetStatus)
                }
              >
                <SelectTrigger aria-label="Update status">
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
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default DashboardPage;
