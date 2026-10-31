'use client';

import { useState, useMemo } from "react";
import {
  Construction,
  Flame,
  ShieldCheck,
  Shirt,
  MapPin,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { BuyerPage } from "@/components/layout/buyer-page";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { InteractiveCampusMap } from "@/components/maps/interactive-campus-map";
import {
  ABU_LANDMARKS,
  buildRoutePreview,
  formatDistance,
} from "@/lib/location/abu-landmarks";

const GAS_PROVIDERS = [
  {
    id: "abu-gas-depot-samaru",
    name: "ABU Energy & Cooking Gas Refill Station",
    campus: "Samaru Campus",
    zone: "Samaru" as const,
    location: "Beside Samaru Main Gate / Energy Services",
    coordinates: { lat: 11.1435, lng: 7.6470 },
    verified: true,
    safetyStatus: "Certified Depository",
  },
  {
    id: "kongo-gas-depot",
    name: "Zaria Gas Depot",
    campus: "Kongo Campus",
    zone: "Kongo" as const,
    location: "Tudun Wada / Kongo Axis",
    coordinates: { lat: 11.0800, lng: 7.7150 },
    verified: true,
    safetyStatus: "Certified Depository",
  },
];

export function GatedServicePage({ service }: { service: "gas" | "laundry" }) {
  const isGas = service === "gas";
  const Icon = isGas ? Flame : Shirt;

  const [selectedStationId, setSelectedStationId] = useState(GAS_PROVIDERS[0].id);
  const [selectedHostel, setSelectedHostel] = useState("Suleiman Hall");

  const selectedStation =
    GAS_PROVIDERS.find((s) => s.id === selectedStationId) || GAS_PROVIDERS[0];

  const hostelLandmark = useMemo(() => {
    return (
      ABU_LANDMARKS.find((lm) => lm.name.toLowerCase().includes(selectedHostel.toLowerCase())) ||
      ABU_LANDMARKS.find((lm) => lm.id === "suleiman-hall")!
    );
  }, [selectedHostel]);

  const gasRoute = useMemo(() => {
    return buildRoutePreview(
      hostelLandmark.coordinates,
      selectedStation.coordinates,
      `Cylinder Pickup (${hostelLandmark.name})`,
      selectedStation.name
    );
  }, [hostelLandmark, selectedStation]);

  return (
    <BuyerPage
      eyebrow={isGas ? "Safety-gated service" : "Later phase"}
      title={isGas ? "Cooking gas refill" : "Laundry & dry cleaning"}
      description={
        isGas
          ? "Cylinder collection and refill will open only after specialist eligibility, provider approval and safety operations are verified."
          : "Collection, cleaning and return delivery are planned after the core campus services are proven."
      }
    >
      <section className="mx-auto mt-6 max-w-3xl rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
        <div className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-surface-brand-soft text-action">
            <Icon className="size-7" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-medium">
            {isGas
              ? "Activation checks in progress"
              : "Coming after the public MVP"}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-text-muted">
            {isGas
              ? "Gas work is never assigned to ordinary runners by default. Specialist qualification is required, and only approved refill depots participate."
              : "The future workflow will support provider selection, collection, cleaning status and return delivery without changing the shared order infrastructure."}
          </p>
        </div>

        {isGas && (
          <div className="mt-6 border-t border-border pt-6 space-y-5 text-left">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <MapPin className="size-4 text-action" />
                Select Authorized Refill Provider
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {GAS_PROVIDERS.map((station) => (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => setSelectedStationId(station.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedStationId === station.id
                        ? "border-action bg-surface-brand-soft shadow-xs"
                        : "border-border bg-surface hover:bg-surface-subtle"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-text">{station.name}</span>
                      <span className="text-[10px] bg-success-soft text-success px-2 py-0.5 rounded-full font-medium">
                        {station.safetyStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-text-muted">{station.location} · {station.campus}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="cylinder-hostel" className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                Cylinder Collection & Return Location
              </label>
              <select
                id="cylinder-hostel"
                value={selectedHostel}
                onChange={(e) => setSelectedHostel(e.target.value)}
                className="w-full sm:w-72 px-3 py-2 text-sm bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-action/20"
              >
                <option value="Suleiman Hall">Suleiman Hall (Male Hostel)</option>
                <option value="Danfodio Hall">Danfodio Hall (Postgraduate)</option>
                <option value="Queen Amina Hall">Queen Amina Hall (Female Hostel)</option>
                <option value="Ribadu Hall">Ribadu Hall (Female Hostel)</option>
                <option value="ICSA / Ramat Hall">ICSA / Ramat Hall</option>
                <option value="Aliko Dangote Hall">Aliko Dangote Hall</option>
                <option value="Kongo Campus Hostels">Kongo Campus Hostels</option>
              </select>
            </div>

            <div className="space-y-2">
              <InteractiveCampusMap
                zone={selectedStation.zone}
                pickupCoords={hostelLandmark.coordinates}
                dropoffCoords={selectedStation.coordinates}
                route={gasRoute.polyline}
                routeInfo={gasRoute}
                interactiveMode="none"
                heightClass="h-[280px]"
              />
              <div className="flex flex-wrap items-center justify-between px-1 text-xs text-text-muted">
                <span>
                  Hostel: <strong className="text-text">{hostelLandmark.name}</strong>
                </span>
                <span>
                  Refill Station: <strong className="text-text">{selectedStation.name}</strong>
                </span>
                <span>
                  Distance: <strong className="text-action">{formatDistance(gasRoute.distanceMeters)}</strong> (~{gasRoute.estimatedMinutes} mins)
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-warning/20 bg-warning-soft p-3 text-xs text-text-muted flex items-start gap-2">
              <AlertTriangle className="size-4 text-warning shrink-0 mt-0.5" />
              <span>
                Orders are disabled until safety review gates are approved. Specialist gas runners are certified separately from standard package couriers.
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-3 rounded-xl bg-surface-subtle p-4 text-left text-sm sm:grid-cols-2">
          <p className="flex gap-2">
            {isGas ? (
              <ShieldCheck className="size-5 shrink-0 text-action" />
            ) : (
              <Construction className="size-5 shrink-0 text-action" />
            )}
            {isGas
              ? "Specialist runner approval required"
              : "Provider workflow is being designed"}
          </p>
          <p className="flex gap-2">
            <ShieldCheck className="size-5 shrink-0 text-action" />
            {isGas
              ? "Approved station confirmation required"
              : "Shared payments and tracking later"}
          </p>
        </div>
        <div className="mt-7 text-center">
          <ButtonLink href={routes.home} variant="secondary">
            Return home
          </ButtonLink>
        </div>
      </section>
    </BuyerPage>
  );
}
