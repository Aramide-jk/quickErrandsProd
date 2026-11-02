"use client";

import Image from "next/image";
import {
  Bike,
  CalendarClock,
  Check,
  Clock3,
  CreditCard,
  Heart,
  Info,
  Map as MapIcon,
  MapPin,
  PackageCheck,
  Pencil,
  Phone,
  Plus,
  ShieldCheck,
  Store,
  TriangleAlert,
  UserRound,
  Zap,
} from "lucide-react";
import { InteractiveCampusMap } from "@/components/maps/interactive-campus-map";
import {
  searchLandmarks,
  buildRoutePreview,
  formatDistance,
} from "@/lib/location/abu-landmarks";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { BuyerPage } from "@/components/layout/buyer-page";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";
import {
  FormField,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/ui/form-field";
import { useBuyerDemo } from "@/features/buyer-state/buyer-demo-provider";
import { formatNaira } from "@/lib/buyer/format";
import type { SavedPlace } from "@/lib/buyer/types";
import { routes } from "@/lib/routes";
import { findVendor } from "./catalog";
import { determineCheckoutMode } from "./checkout-eligibility";

type Fulfillment = "delivery" | "pickup";
type Assignment = "automatic" | "chosen";
type Timing = "asap" | "scheduled";
type TipChoice = "none" | "200" | "500" | "1000" | "custom";

const SERVICE_FEE_MINOR = 15000;
const URGENCY_FEE_MINOR = 30000;
const runners = [
  {
    id: "sulaiman",
    name: "Sulaiman A.",
    detail: "Bike · 0.8 km away · 4.8 rating",
    available: true,
    pharmacyEligible: true,
  },
  {
    id: "habib",
    name: "Habib K.",
    detail: "Bike · 1.2 km away · 4.7 rating",
    available: true,
    pharmacyEligible: false,
  },
  {
    id: "daniel",
    name: "Daniel O.",
    detail: "Bike · 1.5 km away · currently on a job",
    available: false,
    pharmacyEligible: true,
  },
];
const blankPlace = { label: "", address: "", landmark: "", instructions: "" };

function getLagosDateAndTime() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return {
    date: `${part("year")}-${part("month")}-${part("day")}`,
    time: `${part("hour")}:${part("minute")}`,
  };
}

export function CheckoutScreen() {
  const router = useRouter();
  const { state, cartSubtotalMinor, createOrder, addPlace, updatePlace } =
    useBuyerDemo();
  const defaultPlace =
    state.profile.places.find((place) => place.isDefault) ??
    state.profile.places[0];
  const [fulfillment, setFulfillment] = useState<Fulfillment>("delivery");
  const [selectedPlaceOverride, setSelectedPlaceId] = useState<string | null>(
    null,
  );
  const [placeEditor, setPlaceEditor] = useState<"new" | SavedPlace | null>(
    null,
  );
  const [placeDraft, setPlaceDraft] = useState(blankPlace);
  const [assignment, setAssignment] = useState<Assignment>("automatic");
  const [preferredRunner, setPreferredRunner] = useState("");
  const [runnerCapacity, setRunnerCapacity] = useState(true);
  const [urgent, setUrgent] = useState(false);
  const [tipChoice, setTipChoice] = useState<TipChoice>("none");
  const [customTip, setCustomTip] = useState("");
  const [timing, setTiming] = useState<Timing>("asap");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [phoneOverride, setPhone] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const vendor = state.cart[0] ? findVendor(state.cart[0].vendorId) : undefined;
  const isPharmacy = state.cart[0]?.service === "pharmacy";
  const hasRegulatedItems = state.cart.some((item) => item.regulated === true);
  const pharmacyItemsDeliveryEligible = state.cart.every(
    (item) => item.deliveryEligible === true,
  );
  const automaticRunner = runners.find(
    (runner) => runner.available && (!isPharmacy || runner.pharmacyEligible),
  );
  const selectedRunner = runners.find(
    (runner) => runner.id === preferredRunner,
  );
  const activeRunner =
    assignment === "automatic"
      ? (selectedRunner ?? automaticRunner)
      : selectedRunner;
  const pharmacyRunnerEligible = Boolean(
    activeRunner?.available && activeRunner.pharmacyEligible,
  );
  const deliveryAvailable =
    runnerCapacity &&
    (!isPharmacy || (pharmacyItemsDeliveryEligible && pharmacyRunnerEligible));
  const isDelivery = fulfillment === "delivery";
  const checkoutEligibility = useMemo(() => {
    return determineCheckoutMode({
      vendor,
      items: state.cart,
      fulfillment,
      runnerCapacity,
      isPharmacy,
    });
  }, [vendor, state.cart, fulfillment, runnerCapacity, isPharmacy]);
  const isExpress = checkoutEligibility.isExpress;
  const selectedPlaceId = state.profile.places.some(
    (place) => place.id === selectedPlaceOverride,
  )
    ? (selectedPlaceOverride ?? "")
    : (defaultPlace?.id ?? "");
  const [showDeliveryMap, setShowDeliveryMap] = useState(false);
  const currentDeliveryPlace = state.profile.places.find(
    (place) => place.id === selectedPlaceId,
  );
  const vendorCoords = useMemo(() => {
    if (!vendor) return searchLandmarks("samaru market")[0]?.coordinates;
    const match =
      searchLandmarks(vendor.name)[0] || searchLandmarks(vendor.category)[0];
    return match?.coordinates || searchLandmarks("samaru market")[0]?.coordinates;
  }, [vendor]);
  const deliveryCoords = useMemo(() => {
    if (!currentDeliveryPlace)
      return searchLandmarks("suleiman hall")[0]?.coordinates;
    const match =
      (currentDeliveryPlace.landmark &&
        searchLandmarks(currentDeliveryPlace.landmark)[0]) ||
      searchLandmarks(currentDeliveryPlace.address)[0];
    return (
      match?.coordinates || searchLandmarks("suleiman hall")[0]?.coordinates
    );
  }, [currentDeliveryPlace]);
  const checkoutRoute = useMemo(() => {
    if (!vendorCoords || !deliveryCoords) return null;
    return buildRoutePreview(
      vendorCoords,
      deliveryCoords,
      vendor?.name || "Vendor Store",
      currentDeliveryPlace?.label || "Delivery Point",
    );
  }, [vendorCoords, deliveryCoords, vendor, currentDeliveryPlace]);
  const phone = phoneOverride ?? state.profile.phone;
  const deliveryMinor = isDelivery ? (vendor?.deliveryMinor ?? 0) : 0;
  const urgencyMinor = isDelivery && urgent ? URGENCY_FEE_MINOR : 0;
  const tipMinor = useMemo(() => {
    if (!isDelivery) return 0;
    if (tipChoice === "custom") {
      const naira = Number(customTip);
      return Number.isFinite(naira) && naira > 0 ? Math.round(naira * 100) : 0;
    }
    return Number(tipChoice) * 100 || 0;
  }, [customTip, isDelivery, tipChoice]);
  const total =
    cartSubtotalMinor +
    deliveryMinor +
    urgencyMinor +
    tipMinor +
    SERVICE_FEE_MINOR;

  function chooseFulfillment(value: Fulfillment) {
    setFulfillment(value);
    if (value === "pickup") {
      setUrgent(false);
      setTipChoice("none");
      setPreferredRunner("");
    }
  }

  function openPlaceEditor(place?: SavedPlace) {
    if (place) {
      setPlaceEditor(place);
      setPlaceDraft({
        label: place.label,
        address: place.address,
        landmark: place.landmark ?? "",
        instructions: place.instructions ?? "",
      });
    } else {
      setPlaceEditor("new");
      setPlaceDraft(blankPlace);
    }
  }

  function savePlace() {
    const clean = {
      label: placeDraft.label.trim(),
      address: placeDraft.address.trim(),
      landmark: placeDraft.landmark.trim(),
      instructions: placeDraft.instructions.trim(),
    };
    if (!clean.label || !clean.address) {
      setNotice("Add a location label and address before saving.");
      return;
    }
    if (placeEditor && placeEditor !== "new") {
      updatePlace({ ...placeEditor, ...clean });
      setSelectedPlaceId(placeEditor.id);
      setNotice("Delivery location updated.");
    } else {
      addPlace({ ...clean, isDefault: state.profile.places.length === 0 });
      setNotice("Delivery location saved. Select it from the list to use it.");
    }
    setPlaceEditor(null);
  }

  function showNoCapacity() {
    setRunnerCapacity(false);
    setUrgent(false);
    setTipChoice("none");
    setPreferredRunner("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!state.cart.length) return;
    if (hasRegulatedItems) {
      setNotice(
        "Regulated medicine ordering is disabled pending compliance approval.",
      );
      return;
    }
    if (!phone.trim()) {
      setNotice("Enter a phone number for order and handover updates.");
      return;
    }
    if (isDelivery && !deliveryAvailable) {
      setNotice(
        "Delivery is unavailable right now. Choose Pickup to continue.",
      );
      return;
    }
    if (
      isDelivery &&
      !state.profile.places.some((place) => place.id === selectedPlaceId)
    ) {
      setNotice("Choose or add a delivery location before continuing.");
      return;
    }
    if (assignment === "chosen" && isDelivery && !preferredRunner) {
      setNotice("Choose an available runner, or use automatic matching.");
      return;
    }
    if (tipChoice === "custom" && tipMinor <= 0) {
      setNotice("Enter a valid custom tip amount, or choose No tip.");
      return;
    }
    if (timing === "scheduled" && (!scheduledDate || !scheduledTime)) {
      setNotice("Choose both a date and time for your scheduled order.");
      return;
    }
    if (timing === "scheduled") {
      const now = getLagosDateAndTime();
      if (
        scheduledDate < now.date ||
        (scheduledDate === now.date && scheduledTime <= now.time)
      ) {
        setNotice("Choose a future date and time in West Africa Time.");
        return;
      }
      if (scheduledTime < "08:00" || scheduledTime > "20:00") {
        setNotice("Choose a time within the vendor's 8:00 AM–8:00 PM hours.");
        return;
      }
    }
    setSubmitting(true);
    const scheduledWindow =
      timing === "scheduled"
        ? `${scheduledDate} · ${scheduledTime} WAT (requested window)`
        : undefined;
    const selectedPlace = state.profile.places.find(
      (place) => place.id === selectedPlaceId,
    );
    const checkoutMode = checkoutEligibility.mode;
    const id = createOrder(
      {
        service: isPharmacy
          ? "pharmacy"
          : vendor?.kind === "grocery"
            ? "grocery"
            : "food",
        title: `${state.cart.length} item${state.cart.length === 1 ? "" : "s"} from ${state.cart[0].vendorName}`,
        vendor: state.cart[0].vendorName,
        totalMinor: total,
        scheduledWindow,
        checkoutMode,
        recordPaymentActivity: isExpress,
        lifecycleStage: isExpress ? "payment_confirmed" : "request_submitted",
        paymentStatus: isExpress ? "confirmed" : "not_required",
        fulfillment,
        items: state.cart.map((item) => ({
          id: item.id,
          name: item.name,
          image: item.image,
          quantity: item.quantity,
          unitPriceMinor: item.unitPriceMinor,
          options: item.options,
        })),
        deliveryAddress: isDelivery ? selectedPlace?.address : undefined,
        deliveryInstructions: isDelivery
          ? [selectedPlace?.landmark, selectedPlace?.instructions]
              .filter(Boolean)
              .join(" · ") || undefined
          : undefined,
        runnerPreference: isDelivery
          ? (activeRunner?.name ?? "Automatic matching")
          : undefined,
        urgent,
        subtotalMinor: cartSubtotalMinor,
        deliveryFeeMinor: deliveryMinor,
        serviceFeeMinor: SERVICE_FEE_MINOR,
        urgencyFeeMinor: urgencyMinor,
        tipMinor,
        vendorConversationId:
          vendor?.id === "mamat"
            ? "conversation-mamat"
            : vendor?.id === "shawarma"
              ? "conversation-shawarma"
              : "conversation-store",
      },
      true,
    );
    router.push(routes.order(id));
  }

  if (!state.cart.length)
    return (
      <BuyerPage
        title="Checkout"
        description="Complete your order details."
        backHref={routes.cart}
        backLabel="Cart"
      >
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
          <p className="font-medium">There is nothing to check out yet.</p>
          <ButtonLink href={routes.food} className="mt-4">
            Browse vendors
          </ButtonLink>
        </div>
      </BuyerPage>
    );

  if (hasRegulatedItems)
    return (
      <BuyerPage
        eyebrow="Pharmacy safety"
        title="Checkout unavailable"
        description="Regulated medicine ordering is not available pending licensing and operational approval."
        backHref={routes.cart}
        backLabel="Back to cart"
      >
        <div
          role="alert"
          className="rounded-2xl border border-warning/25 bg-warning-soft p-5"
        >
          <h2 className="font-semibold">This cart needs pharmacist review</h2>
          <p className="mt-2 text-sm leading-6 text-text-muted">
            Prescription upload and pharmacist verification are being prepared
            for future use. No regulated medicine request can be submitted in
            this demo.
          </p>
          <ButtonLink href={routes.cart} className="mt-4">
            Review cart
          </ButtonLink>
        </div>
      </BuyerPage>
    );

  return (
    <BuyerPage
      title="Checkout"
      description="Review your order and choose how you want to receive it."
      backHref={routes.cart}
      backLabel="Back to cart"
    >
      {notice && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-action/20 bg-surface-brand-soft px-4 py-3 text-sm text-text"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-action" />
          <span>{notice}</span>
        </div>
      )}
      <form
        onSubmit={submit}
        className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_390px]"
      >
        <div className="space-y-4">
          <CheckoutSection
            number="1"
            icon={<PackageCheck />}
            title="Fulfillment method"
            description="Choose how you want to receive your order."
          >
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Fulfillment method</legend>
              {(!isPharmacy || deliveryAvailable) && (
                <ChoiceCard
                  name="fulfillment"
                  value="delivery"
                  checked={fulfillment === "delivery"}
                  onChange={() => chooseFulfillment("delivery")}
                  icon={<Bike />}
                  title="Delivery"
                  description="By a QuickErrand runner"
                  disabled={!runnerCapacity}
                />
              )}
              <ChoiceCard
                name="fulfillment"
                value="pickup"
                checked={fulfillment === "pickup"}
                onChange={() => chooseFulfillment("pickup")}
                icon={<Store />}
                title="Pickup"
                description="Collect it yourself"
              />
            </fieldset>
            {!deliveryAvailable && (
              <div className="mt-3 flex flex-col gap-3 rounded-xl border border-warning/25 bg-warning-soft p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
                  <p>
                    {isPharmacy && !pharmacyItemsDeliveryEligible
                      ? "One or more pharmacy products are not eligible for runner delivery. Pickup remains available."
                      : "No eligible runner capacity is available. Pickup is the only option for this request."}
                  </p>
                </div>
                <Button
                  type="button"
                  className="shrink-0"
                  onClick={() => chooseFulfillment("pickup")}
                >
                  Use pickup
                </Button>
              </div>
            )}
          </CheckoutSection>

          {isDelivery && deliveryAvailable && (
            <CheckoutSection
              number="2"
              icon={<MapPin />}
              title="Delivery location"
              description="Choose a saved place or add a delivery address."
              action={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDeliveryMap(!showDeliveryMap)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-action hover:bg-surface-brand-soft transition-colors"
                  >
                    <MapIcon className="size-3.5" />
                    <span>{showDeliveryMap ? "Hide Map" : "View Route Map"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPlaceEditor()}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-action hover:bg-surface-brand-soft transition-colors"
                  >
                    <Plus className="size-3.5" /> Add location
                  </button>
                </div>
              }
            >
              <fieldset className="space-y-2">
                <legend className="sr-only">Saved delivery locations</legend>
                {state.profile.places.map((place) => (
                  <div
                    key={place.id}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 transition-colors has-checked:border-action has-checked:bg-surface-brand-soft"
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                      <input
                        type="radio"
                        name="delivery-location"
                        className="mt-1 size-4 accent-action"
                        checked={selectedPlaceId === place.id}
                        onChange={() => setSelectedPlaceId(place.id)}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                          {place.label}
                          {place.isDefault && (
                            <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
                              Default
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs text-text-muted">
                          {place.address}
                        </span>
                        {(place.landmark || place.instructions) && (
                          <span className="mt-1 block text-xs leading-5 text-text-muted">
                            {[place.landmark, place.instructions]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                      </span>
                    </label>
                    <button
                      type="button"
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface hover:text-action"
                      onClick={(event) => {
                        event.preventDefault();
                        openPlaceEditor(place);
                      }}
                      aria-label={`Edit ${place.label}`}
                    >
                      <Pencil className="size-4" />
                    </button>
                  </div>
                ))}
              </fieldset>

              {showDeliveryMap && (
                <div className="mt-4 space-y-2">
                  <InteractiveCampusMap
                    pickupCoords={vendorCoords}
                    dropoffCoords={deliveryCoords}
                    route={checkoutRoute?.polyline}
                    routeInfo={checkoutRoute}
                    interactiveMode="none"
                    heightClass="h-[280px] sm:h-[320px]"
                  />
                  <div className="flex items-center justify-between px-1 text-xs text-text-muted">
                    <span>
                      Vendor: <strong className="text-text">{vendor?.name || "Campus Store"}</strong>
                    </span>
                    {checkoutRoute && (
                      <span>
                        Route: <strong className="text-action">{formatDistance(checkoutRoute.distanceMeters)}</strong> (~{checkoutRoute.estimatedMinutes} mins)
                      </span>
                    )}
                  </div>
                </div>
              )}
              {placeEditor && (
                <PlaceEditor
                  draft={placeDraft}
                  setDraft={setPlaceDraft}
                  editing={placeEditor !== "new"}
                  cancel={() => setPlaceEditor(null)}
                  save={savePlace}
                />
              )}
            </CheckoutSection>
          )}

          {isDelivery &&
            runnerCapacity &&
            (!isPharmacy || pharmacyItemsDeliveryEligible) && (
              <CheckoutSection
                number="3"
                icon={<UserRound />}
                title="Runner assignment"
                description="QuickErrand manages matching. A runner request is subject to eligibility, availability and acceptance."
              >
                <fieldset className="grid gap-3 sm:grid-cols-2">
                  <legend className="sr-only">Runner assignment method</legend>
                  <ChoiceCard
                    name="assignment"
                    value="automatic"
                    checked={assignment === "automatic"}
                    onChange={() => setAssignment("automatic")}
                    icon={<Bike />}
                    title="Automatic matching"
                    description="Fastest eligible available runner"
                    badge="Recommended"
                  />
                  <ChoiceCard
                    name="assignment"
                    value="chosen"
                    checked={assignment === "chosen"}
                    onChange={() => setAssignment("chosen")}
                    icon={<UserRound />}
                    title="Choose my runner"
                    description="Request a specific eligible runner"
                  />
                </fieldset>
                <div className="mt-4">
                  <FormField
                    label={
                      assignment === "chosen"
                        ? "Requested runner"
                        : "Preferred runner (optional)"
                    }
                    htmlFor="preferred-runner"
                    hint="Selection is a preference, not a guaranteed assignment. The runner must still be eligible, available and accept."
                  >
                    <SelectInput
                      id="preferred-runner"
                      value={preferredRunner}
                      required={assignment === "chosen"}
                      onChange={(event) =>
                        setPreferredRunner(event.target.value)
                      }
                    >
                      <option value="">
                        {assignment === "chosen"
                          ? "Choose an available runner"
                          : "No preference — fastest available"}
                      </option>
                      {runners.map((runner) => (
                        <option
                          key={runner.id}
                          value={runner.id}
                          disabled={
                            !runner.available ||
                            (isPharmacy && !runner.pharmacyEligible)
                          }
                        >
                          {runner.name} · {runner.detail}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                </div>
                <button
                  type="button"
                  onClick={showNoCapacity}
                  className="mt-3 text-xs font-medium text-text-muted underline decoration-border underline-offset-4 hover:text-action"
                >
                  Preview no-runner-capacity state
                </button>
              </CheckoutSection>
            )}

          {isDelivery && deliveryAvailable && (
            <CheckoutSection
              number="4"
              icon={<Zap />}
              title="Priority handling (optional)"
              description="Ask us to check whether the vendor and an eligible runner can prioritize this request."
              action={
                <Toggle
                  checked={urgent}
                  onChange={setUrgent}
                  label="Request priority handling"
                />
              }
            >
              <div className="rounded-xl border border-warning/25 bg-warning-soft p-3 text-xs leading-5 text-text-muted">
                Priority depends on live availability and does not guarantee
                faster delivery. If selected, a disclosed{" "}
                {formatNaira(URGENCY_FEE_MINOR)} fee is included in this request
                and remains reviewable before payment.
              </div>
            </CheckoutSection>
          )}

          {isDelivery && deliveryAvailable && (
            <CheckoutSection
              number="5"
              icon={<Heart />}
              title="Tip your runner (optional)"
              description="The full tip is attributed to the runner who completes the delivery."
            >
              <fieldset>
                <legend className="sr-only">Runner tip</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {(
                    [
                      ["none", "No tip"],
                      ["200", "₦200"],
                      ["500", "₦500"],
                      ["1000", "₦1,000"],
                      ["custom", "Custom"],
                    ] as const
                  ).map(([value, label]) => (
                    <label
                      key={value}
                      className="cursor-pointer rounded-xl border border-border px-3 py-2.5 text-center text-sm font-medium transition-colors has-checked:border-action has-checked:bg-surface-brand-soft has-checked:text-action has-focus-visible:outline has-focus-visible:outline-offset-2 has-focus-visible:outline-action"
                    >
                      <input
                        type="radio"
                        name="tip"
                        value={value}
                        checked={tipChoice === value}
                        onChange={() => setTipChoice(value)}
                        className="sr-only"
                      />
                      {label}
                    </label>
                  ))}
                </div>
                {tipChoice === "custom" && (
                  <div className="mt-3 max-w-xs">
                    <FormField
                      label="Custom tip amount"
                      htmlFor="custom-tip"
                      hint="Enter an amount in naira."
                    >
                      <TextInput
                        id="custom-tip"
                        type="number"
                        inputMode="numeric"
                        min="1"
                        step="1"
                        value={customTip}
                        onChange={(event) => setCustomTip(event.target.value)}
                        placeholder="e.g. 750"
                        required
                      />
                    </FormField>
                  </div>
                )}
              </fieldset>
            </CheckoutSection>
          )}

          <CheckoutSection
            number={isDelivery ? "6" : "2"}
            icon={<CalendarClock />}
            title="When do you need it?"
            description="ASAP is subject to vendor readiness. Scheduled requests use a service window."
          >
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Order timing</legend>
              <ChoiceCard
                name="timing"
                value="asap"
                checked={timing === "asap"}
                onChange={() => setTiming("asap")}
                icon={<Clock3 />}
                title="ASAP"
                description={`Estimated ${vendor?.eta ?? "after confirmation"}`}
              />
              <ChoiceCard
                name="timing"
                value="scheduled"
                checked={timing === "scheduled"}
                onChange={() => setTiming("scheduled")}
                icon={<CalendarClock />}
                title="Schedule for later"
                description="Choose a requested service window"
              />
            </fieldset>
            {timing === "scheduled" && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <FormField label="Date" htmlFor="schedule-date">
                  <TextInput
                    id="schedule-date"
                    type="date"
                    min={getLagosDateAndTime().date}
                    value={scheduledDate}
                    onChange={(event) => setScheduledDate(event.target.value)}
                    required
                  />
                </FormField>
                <FormField label="Preferred time" htmlFor="schedule-time">
                  <TextInput
                    id="schedule-time"
                    type="time"
                    min="08:00"
                    max="20:00"
                    value={scheduledTime}
                    onChange={(event) => setScheduledTime(event.target.value)}
                    required
                  />
                </FormField>
                <p className="text-xs leading-5 text-text-muted sm:col-span-2">
                  Demo vendor hours are 8:00 AM–8:00 PM. The vendor confirms the
                  window, and runner capacity is rechecked near dispatch.
                </p>
              </div>
            )}
          </CheckoutSection>

          <CheckoutSection
            number={isDelivery ? "7" : "3"}
            icon={<Phone />}
            title="Contact details"
            description="We use this number for important order and handover updates."
          >
            <div className="max-w-md">
              <FormField label="Phone number" htmlFor="checkout-phone">
                <TextInput
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                />
              </FormField>
            </div>
          </CheckoutSection>
          <DemoNotice>
            This checkout uses simulated data. It does not contact a vendor,
            runner, bank or payment provider.
          </DemoNotice>
        </div>

        <aside className="rounded-2xl border border-border bg-surface p-4 shadow-(--shadow-card) sm:p-5 xl:sticky xl:top-24">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <PackageCheck className="size-5 text-action" />
              <h2 className="text-base font-semibold">Order summary</h2>
            </div>
            <ButtonLink
              href={routes.cart}
              variant="ghost"
              className="min-h-9 px-2 text-xs"
            >
              Edit cart
            </ButtonLink>
          </div>
          {vendor && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-border p-3">
              <Image
                src={vendor.image}
                alt=""
                width={72}
                height={56}
                className="h-14 w-18 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{vendor.name}</p>
                <p className="mt-0.5 truncate text-xs text-text-muted">
                  {vendor.description}
                </p>
                <span className="mt-1 inline-flex rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
                  {isExpress ? "Express checkout" : vendor.status}
                </span>
              </div>
            </div>
          )}
          <ul className="mt-4 divide-y divide-border">
            {state.cart.map((item) => (
              <li key={item.id} className="flex gap-3 py-3 first:pt-0">
                <Image
                  src={item.image}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3 text-sm">
                    <p className="font-medium">
                      {item.quantity} × {item.name}
                    </p>
                    <p className="shrink-0 font-medium">
                      {formatNaira(item.unitPriceMinor * item.quantity)}
                    </p>
                  </div>
                  {item.options.length > 0 && (
                    <p className="mt-1 text-xs leading-5 text-text-muted">
                      {item.options.join(" · ")}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
            <SummaryLine label="Subtotal" value={cartSubtotalMinor} />
            {isDelivery && (
              <SummaryLine label="Delivery fee" value={deliveryMinor} />
            )}
            <SummaryLine label="Service fee" value={SERVICE_FEE_MINOR} />
            {urgencyMinor > 0 && (
              <SummaryLine label="Priority handling" value={urgencyMinor} />
            )}
            {isDelivery && <SummaryLine label="Runner tip" value={tipMinor} />}
            <div className="flex items-center justify-between border-t border-border pt-3 text-base font-semibold">
              <dt>{isExpress ? "Total" : "Estimated total"}</dt>
              <dd className="text-action">{formatNaira(total)}</dd>
            </div>
          </dl>
          <div className="mt-4 rounded-xl bg-surface-brand-soft p-3">
            <div className="flex items-start gap-2">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-action" />
              <div>
                <p className="text-sm font-medium">
                  {timing === "scheduled"
                    ? "Requested service window"
                    : isDelivery
                      ? `Estimated delivery ${vendor?.eta ?? "after confirmation"}`
                      : "Pickup after vendor confirmation"}
                </p>
                <p className="mt-1 text-xs leading-5 text-text-muted">
                  Timing may change after availability and final pricing are
                  confirmed.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <CreditCard className="size-4 text-action" /> Payment workflow
            </h3>
            {isExpress ? (
              <ol className="mt-3 space-y-2">
                <WorkflowStep number="1" title={`Pay ${formatNaira(total)} securely`}>
                  Payment is verified online before the kitchen begins cooking.
                </WorkflowStep>
                <WorkflowStep number="2" title="Kitchen auto-accepts & prepares">
                  Order confirmed immediately with no waiting screens.
                </WorkflowStep>
                <WorkflowStep number="3" title={isDelivery ? "Fast runner delivery" : "Self-collection"}>
                  {isDelivery
                    ? "QuickErrand assigns an eligible runner near pickup readiness."
                    : "Collect your order from the kitchen once ready."}
                </WorkflowStep>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2">
                <WorkflowStep number="1" title="Submit order request">
                  No money is collected at this stage.
                </WorkflowStep>
                <WorkflowStep number="2" title="Vendor confirms or revises">
                  You approve any change to availability or final price.
                </WorkflowStep>
                <WorkflowStep number="3" title="Complete payment">
                  Payment becomes available only after confirmation.
                </WorkflowStep>
              </ol>
            )}
          </div>
          <Button
            type="submit"
            className="mt-5 w-full"
            disabled={submitting || (isDelivery && !deliveryAvailable)}
          >
            {submitting
              ? isExpress
                ? "Verifying payment…"
                : "Submitting request…"
              : isExpress
                ? `Pay ${formatNaira(total)}`
                : "Submit order request"}
          </Button>
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
            {isExpress
              ? `Auto-accepted by ${vendor?.name}. Full refund if unfulfilled.`
              : "You will review the confirmed total before any demo payment step."}
          </p>
        </aside>
      </form>
    </BuyerPage>
  );
}

function CheckoutSection({
  number,
  icon,
  title,
  description,
  action,
  children,
}: {
  number: string;
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-brand-soft text-action [&_svg]:size-4">
            {icon}
          </span>
          <div>
            <h2 className="text-base font-semibold">
              {number}. {title}
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-text-muted">
              {description}
            </p>
          </div>
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  icon,
  title,
  description,
  badge,
  disabled,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  icon: ReactNode;
  title: string;
  description: string;
  badge?: string;
  disabled?: boolean;
}) {
  return (
    <label className="relative flex min-h-20 cursor-pointer items-center gap-3 rounded-xl border border-border p-3 transition-colors has-[:checked]:border-action has-checked:bg-surface-brand-soft has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-focus-visible:outline-offset-2 has-[:focus-visible]:outline-action">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="sr-only"
      />
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-subtle text-action [&_svg]:size-5">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          {title}
          {badge && (
            <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-medium text-success">
              {badge}
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-xs leading-5 text-text-muted">
          {description}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`grid size-5 shrink-0 place-items-center rounded-full border ${checked ? "border-action bg-action text-on-action" : "border-border text-transparent"}`}
      >
        <Check className="size-3" />
      </span>
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
      <span>{checked ? "On" : "Off"}</span>
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={label}
      />
      <span className="relative h-6 w-11 rounded-full bg-border transition-colors after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-surface after:transition-transform peer-checked:bg-action peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action" />
    </label>
  );
}

function PlaceEditor({
  draft,
  setDraft,
  editing,
  cancel,
  save,
}: {
  draft: typeof blankPlace;
  setDraft: React.Dispatch<React.SetStateAction<typeof blankPlace>>;
  editing: boolean;
  cancel: () => void;
  save: () => void;
}) {
  return (
    <div className="mt-4 grid gap-3 rounded-xl border border-border bg-surface-subtle p-4 sm:grid-cols-2">
      <FormField label="Location label" htmlFor="place-label">
        <TextInput
          id="place-label"
          value={draft.label}
          onChange={(event) =>
            setDraft((current) => ({ ...current, label: event.target.value }))
          }
          placeholder="e.g. Hostel"
          required
        />
      </FormField>
      <FormField label="Address" htmlFor="place-address">
        <TextInput
          id="place-address"
          value={draft.address}
          onChange={(event) =>
            setDraft((current) => ({ ...current, address: event.target.value }))
          }
          placeholder="Building and campus"
          required
        />
      </FormField>
      <div className="sm:col-span-2">
        <label className="mb-1 block text-xs font-medium text-text-muted">
          Quick Campus Landmarks
        </label>
        <div className="flex flex-wrap gap-1.5">
          {[
            "Suleiman Hall",
            "Danfodio Hall",
            "Queen Amina Hall",
            "Ribadu Hall",
            "Kashim Ibrahim Library (KIL)",
            "Samaru Main Gate",
            "Faculty of Science",
          ].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                setDraft((current) => ({
                  ...current,
                  landmark: name,
                  address: current.address || `${name}, Samaru Campus`,
                }));
              }}
              className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-text hover:border-action hover:text-action transition-colors"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <FormField label="Landmark (optional)" htmlFor="place-landmark">
        <TextInput
          id="place-landmark"
          value={draft.landmark}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              landmark: event.target.value,
            }))
          }
          placeholder="e.g. Beside the library"
        />
      </FormField>
      <FormField
        label="Delivery instructions (optional)"
        htmlFor="place-instructions"
      >
        <TextArea
          id="place-instructions"
          className="min-h-20"
          value={draft.instructions}
          onChange={(event) =>
            setDraft((current) => ({
              ...current,
              instructions: event.target.value,
            }))
          }
          placeholder="e.g. Call at the gate"
        />
      </FormField>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button type="button" variant="secondary" onClick={cancel}>
          Cancel
        </Button>
        <Button type="button" onClick={save}>
          {editing ? "Save changes" : "Save location"}
        </Button>
      </div>
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-text-muted">{label}</dt>
      <dd>{formatNaira(value)}</dd>
    </div>
  );
}

function WorkflowStep({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start gap-2 text-xs">
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-surface-brand-soft font-semibold text-action">
        {number}
      </span>
      <span>
        <span className="block font-medium text-text">{title}</span>
        <span className="mt-0.5 block leading-5 text-text-muted">
          {children}
        </span>
      </span>
    </li>
  );
}
