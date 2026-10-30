"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Bell,
  Building2,
  Camera,
  ChevronRight,
  ClipboardList,
  Clock3,
  CreditCard,
  House,
  LockKeyhole,
  LogOut,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  ShieldCheck,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { BuyerPage } from "@/components/layout/buyer-page";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField, TextArea, TextInput } from "@/components/ui/form-field";
import { useBuyerDemo } from "@/features/buyer-state/buyer-demo-provider";
import { formatNaira } from "@/lib/buyer/format";
import { routes } from "@/lib/routes";
import type { SavedPlace } from "@/lib/buyer/types";

type Panel =
  | "payment"
  | "privacy"
  | "account"
  | "help"
  | "support"
  | "safety"
  | "feedback"
  | "runner"
  | "issue";

export function ProfileScreen() {
  const {
    state,
    dispatch,
    addPlace,
    updatePlace,
    removePlace,
    setDefaultPlace,
  } = useBuyerDemo();
  const { profile } = state;
  const [editing, setEditing] = useState(false);
  const [addingPlace, setAddingPlace] = useState(false);
  const [editingPlace, setEditingPlace] = useState<SavedPlace | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [notice, setNotice] = useState("");
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const completedOrders = state.orders.filter(
    (order) => order.status === "completed",
  ).length;
  const activeOrders = state.orders.filter(
    (order) => order.status === "active" || order.status === "scheduled",
  ).length;
  const refundRecords = state.walletActivities.filter(
    (activity) => activity.kind === "refund",
  ).length;

  function changeAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please choose a valid image file.");
      event.target.value = "";
      return;
    }
    if (file.size > 1_500_000) {
      setNotice("Please choose a profile image smaller than 1.5 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      dispatch({ type: "UPDATE_PROFILE", profile: { avatar: reader.result } });
      setNotice("Profile photo updated.");
    };
    reader.onerror = () => setNotice("The selected image could not be loaded.");
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    dispatch({
      type: "UPDATE_PROFILE",
      profile: {
        firstName: String(data.get("firstName")),
        lastName: String(data.get("lastName")),
        email: String(data.get("email")),
        phone: String(data.get("phone")),
      },
    });
    setEditing(false);
    setNotice("Your profile details have been updated.");
  }
  function savePlace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const place = {
      label: String(data.get("label")),
      address: String(data.get("address")),
      landmark: String(data.get("landmark")),
      instructions: String(data.get("instructions")),
    };
    if (editingPlace) {
      updatePlace({ ...editingPlace, ...place });
      setEditingPlace(null);
      setNotice("Saved place updated.");
    } else {
      addPlace({ ...place, isDefault: profile.places.length === 0 });
      setAddingPlace(false);
      setNotice("Saved place added.");
    }
  }

  return (
    <BuyerPage
      eyebrow="Account"
      title="Profile"
      description="Manage your personal details, places, preferences and account settings."
    >
      {notice && (
        <div
          className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-success/20 bg-success-soft px-4 py-3 text-sm text-success"
          role="status"
        >
          <span>{notice}</span>
          <button
            className="rounded p-1 hover:bg-surface"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(330px,.95fr)]">
        <div className="space-y-5">
          <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                <Image
                  className="size-22 rounded-full object-cover ring-4 ring-surface-brand-soft"
                  src={profile.avatar}
                  width={88}
                  height={88}
                  alt={`${profile.firstName} ${profile.lastName}`}
                  unoptimized={profile.avatar.startsWith("data:")}
                />
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={changeAvatar}
                />
                <button
                  type="button"
                  className="absolute -bottom-1 -right-1 grid size-11 place-items-center rounded-full border-2 border-surface bg-surface-brand-soft text-action hover:bg-surface-subtle"
                  onClick={() => avatarInputRef.current?.click()}
                  aria-label="Change profile photo"
                  title="Change profile photo"
                >
                  <Camera className="size-4" />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-semibold tracking-[-0.01em]">
                  {profile.firstName} {profile.lastName}
                </h2>
                <div className="mt-2 space-y-1.5 text-sm text-text-muted">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{profile.email}</span>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{profile.phone}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="size-4" />
                    {profile.campus}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="rounded-full bg-surface-brand-soft px-2.5 py-1 text-xs font-medium text-action">
                      Buyer
                    </span>
                    <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-xs font-medium text-text-muted">
                      {state.isSignedIn ? "Demo account" : "Guest access"}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                variant="secondary"
                className="shrink-0"
                onClick={() => setEditing(true)}
              >
                <Pencil className="size-4" />
                Edit profile
              </Button>
            </div>
          </section>

          <section
            className="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-card border border-border bg-surface"
            aria-label="Buyer activity summary"
          >
            {[
              [
                "Completed",
                completedOrders,
                <ClipboardList key="completed" className="size-4" />,
              ],
              [
                "Active",
                activeOrders,
                <Clock3 key="active" className="size-4" />,
              ],
              [
                "Refunds",
                refundRecords,
                <WalletCards key="refunds" className="size-4" />,
              ],
            ].map(([label, value, icon]) => (
              <div
                key={String(label)}
                className="min-w-0 px-2 py-4 text-center sm:px-4"
              >
                <span
                  className="mx-auto grid size-8 place-items-center rounded-lg bg-surface-brand-soft text-action"
                  aria-hidden="true"
                >
                  {icon}
                </span>
                <strong className="mt-2 block text-lg font-medium tabular-nums">
                  {value}
                </strong>
                <span className="block truncate text-xs text-text-muted">
                  {label}
                </span>
              </div>
            ))}
          </section>

          <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold">Saved places</h2>
                <p className="mt-1 text-sm text-text-muted">
                  Use a familiar location at checkout for faster ordering.
                </p>
              </div>
              <Button className="shrink-0" onClick={() => setAddingPlace(true)}>
                <Plus className="size-4" />
                Add location
              </Button>
            </div>
            <div className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border">
              {profile.places.map((place) => (
                <article
                  key={place.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-brand-soft text-action">
                    {place.label.toLowerCase().includes("department") ? (
                      <Building2 className="size-5" />
                    ) : (
                      <House className="size-5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-medium">{place.label}</h3>
                      {place.isDefault && (
                        <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-text-muted">
                      {place.address}
                    </p>
                    {(place.landmark || place.instructions) && (
                      <p className="mt-1 text-xs leading-5 text-text-muted">
                        {[place.landmark, place.instructions]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    <button
                      className="min-h-11 rounded-lg px-2.5 text-xs font-medium text-action hover:bg-surface-brand-soft disabled:text-text-muted"
                      onClick={() => setDefaultPlace(place.id)}
                      disabled={place.isDefault}
                    >
                      Set default
                    </button>
                    <button
                      className="min-h-11 rounded-lg border border-border px-3 text-sm hover:bg-surface-subtle"
                      onClick={() => setEditingPlace(place)}
                    >
                      Edit
                    </button>
                    {profile.places.length > 1 && (
                      <button
                        className="min-h-11 rounded-lg px-2 text-sm text-danger hover:bg-danger-soft disabled:cursor-not-allowed disabled:text-text-muted disabled:hover:bg-transparent"
                        disabled={place.isDefault}
                        title={
                          place.isDefault
                            ? "Set another location as default before deleting this one"
                            : `Delete ${place.label}`
                        }
                        onClick={() => {
                          removePlace(place.id);
                          setNotice(
                            `${place.label} removed from saved places.`,
                          );
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-surface-brand-soft text-action">
                  <UserRound className="size-5" />
                </span>
                <div>
                  <h2 className="font-semibold">Earn as a Runner</h2>
                  <p className="mt-1 text-sm text-text-muted">
                    Complete errands around campus and earn money.
                  </p>
                </div>
              </div>
              {profile.isRunner ? (
                <ButtonLink variant="secondary" href={routes.runner.dashboard}>
                  Switch to Runner <ChevronRight className="size-4" />
                </ButtonLink>
              ) : (
                <Button variant="secondary" onClick={() => setPanel("runner")}>
                  Become a Runner <ChevronRight className="size-4" />
                </Button>
              )}
            </div>
          </section>

          <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Recent activity</h2>
                <p className="mt-1 text-sm text-text-muted">
                  Your latest orders and errand requests.
                </p>
              </div>
              <Link
                href={routes.orders}
                className="text-sm font-medium text-action hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="mt-4 divide-y divide-border">
              {state.orders.slice(0, 3).map((order) => (
                <Link
                  key={order.id}
                  href={routes.order(order.id)}
                  className="flex items-center gap-3 py-3 first:pt-0 hover:bg-surface-subtle"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-surface-brand-soft text-action">
                    <WalletCards className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {order.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-text-muted">
                      {order.id} ·{" "}
                      {new Intl.DateTimeFormat("en-NG", {
                        day: "numeric",
                        month: "short",
                      }).format(new Date(order.placedAt))}
                    </span>
                  </span>
                  <span className="hidden text-xs text-text-muted sm:inline">
                    {formatNaira(order.totalMinor)}
                  </span>
                  <StatusLabel status={order.status} />
                  <ChevronRight className="size-4 text-text-muted" />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <SettingsGroup title="Account">
            <div className="flex min-h-17 flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center">
              <span className="flex min-w-0 flex-1 items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-brand-soft text-action">
                  <MapPin className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-medium">
                    Campus location
                  </span>
                  <span className="mt-0.5 block text-xs text-text-muted">
                    Select your current service area
                  </span>
                </span>
              </span>
              <label className="sr-only" htmlFor="profile-campus">
                Campus location
              </label>
              <select
                id="profile-campus"
                value={profile.campus}
                onChange={(event) => {
                  dispatch({
                    type: "UPDATE_PROFILE",
                    profile: { campus: event.target.value },
                  });
                  setNotice("Campus service area updated.");
                }}
                className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm"
              >
                <option value="ABU Samaru, Zaria">ABU Samaru, Zaria</option>
                <option value="Outside service zone (preview)">
                  Outside service zone (preview)
                </option>
              </select>
            </div>
            <SettingsRow
              icon={<UserRound className="size-5" />}
              title="Personal information"
              description="Name, phone number, email and campus"
              onClick={() => setEditing(true)}
            />
            <SettingsRow
              icon={<Bell className="size-5" />}
              title="Notifications"
              description={
                profile.notificationsEnabled
                  ? "Order updates, messages and promotions are on"
                  : "Notifications are paused"
              }
              pressed={profile.notificationsEnabled}
              onClick={() => {
                dispatch({
                  type: "UPDATE_PROFILE",
                  profile: {
                    notificationsEnabled: !profile.notificationsEnabled,
                  },
                });
                setNotice(
                  `Notifications turned ${profile.notificationsEnabled ? "off" : "on"}.`,
                );
              }}
            />
            <SettingsRow
              icon={<LockKeyhole className="size-5" />}
              title="Privacy & security"
              description="Password, connected accounts and data"
              onClick={() => setPanel("privacy")}
            />
            <SettingsRow
              icon={<ShieldCheck className="size-5" />}
              title="Account details"
              description="View and manage your account"
              onClick={() => setPanel("account")}
            />
          </SettingsGroup>
          <SettingsGroup title="Activity & payments">
            <SettingsLink
              icon={<ClipboardList className="size-5" />}
              title="Orders"
              description="Track current and past requests"
              href={routes.orders}
            />
            <SettingsLink
              icon={<WalletCards className="size-5" />}
              title="Wallet"
              description="Refund history and payment activity"
              href={routes.wallet}
            />
            <SettingsRow
              icon={<CreditCard className="size-5" />}
              title="Payment preferences"
              description="Manage your payment methods"
              onClick={() => setPanel("payment")}
            />
          </SettingsGroup>
          <SettingsGroup
            title="Help & support"
            subtitle="Assistance, safety & incident reporting"
          >
            <SettingsLink
              icon={<MessageCircle className="size-5" />}
              iconContainerClassName="grid size-10 shrink-0 place-items-center rounded-xl bg-[#edf7ef] text-[#168347]"
              title="Messages"
              description="Buyer & vendor conversations"
              href={routes.messages}
            />
            <SettingsRow
              icon={<AlertCircle className="size-5" />}
              iconContainerClassName="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fef2f2] text-[#dc2626]"
              title="Report an Issue"
              description="Safety, payment or delivery problem"
              onClick={() => setPanel("issue")}
            />
          </SettingsGroup>
          <button
            className="flex min-h-14 w-full items-center gap-3 rounded-card border border-border bg-surface px-5 text-left text-danger hover:bg-danger-soft"
            onClick={() => {
              dispatch({ type: "SIGN_OUT" });
              setNotice("You have been signed out of this demo.");
            }}
          >
            <LogOut className="size-5" />
            <span>
              <span className="block text-sm font-medium">Log out</span>
              <span className="mt-0.5 block text-xs text-text-muted">
                Sign out of your account
              </span>
            </span>
            <ChevronRight className="ml-auto size-4" />
          </button>
        </div>
      </div>
      {editing && (
        <ProfileDialog title="Edit profile" close={() => setEditing(false)}>
          <form className="grid gap-4" onSubmit={saveProfile}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="First name">
                <TextInput
                  name="firstName"
                  defaultValue={profile.firstName}
                  required
                />
              </FormField>
              <FormField label="Last name">
                <TextInput
                  name="lastName"
                  defaultValue={profile.lastName}
                  required
                />
              </FormField>
            </div>
            <FormField label="Phone number">
              <TextInput
                name="phone"
                type="tel"
                defaultValue={profile.phone}
                required
              />
            </FormField>
            <FormField label="Email address">
              <TextInput
                name="email"
                type="email"
                defaultValue={profile.email}
                required
              />
            </FormField>
            <DialogActions
              close={() => setEditing(false)}
              label="Save changes"
            />
          </form>
        </ProfileDialog>
      )}
      {(addingPlace || editingPlace) && (
        <ProfileDialog
          title={editingPlace ? "Edit saved place" : "Add saved place"}
          close={() => {
            setAddingPlace(false);
            setEditingPlace(null);
          }}
        >
          <form className="grid gap-4" onSubmit={savePlace}>
            <FormField label="Label">
              <TextInput
                name="label"
                defaultValue={editingPlace?.label}
                placeholder="e.g. Hostel"
                required
              />
            </FormField>
            <FormField label="Address">
              <TextInput
                name="address"
                defaultValue={editingPlace?.address}
                placeholder="Campus location and building"
                required
              />
            </FormField>
            <FormField label="Landmark">
              <TextInput
                name="landmark"
                defaultValue={editingPlace?.landmark}
                placeholder="e.g. Near main gate"
              />
            </FormField>
            <FormField label="Delivery instructions">
              <TextArea
                name="instructions"
                defaultValue={editingPlace?.instructions}
                placeholder="e.g. Call when you arrive"
              />
            </FormField>
            <DialogActions
              close={() => {
                setAddingPlace(false);
                setEditingPlace(null);
              }}
              label={editingPlace ? "Save place" : "Add place"}
            />
          </form>
        </ProfileDialog>
      )}
      {panel === "issue" && (
        <ProfileDialog title="Report an Issue" close={() => setPanel(null)}>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setPanel(null);
              setNotice(
                "Your issue report has been submitted to QuickErrand operations. Support will follow up via Messages.",
              );
            }}
          >
            <p className="text-sm leading-relaxed text-text-muted">
              Safety, custody, payment, or delivery problems are handled with
              priority by campus operations.
            </p>

            <FormField label="Issue category">
              <select
                name="category"
                className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-action"
                defaultValue="Safety, payment or delivery problem"
              >
                <option value="Safety, payment or delivery problem">
                  Safety, payment or delivery problem
                </option>
                <option value="Safety or Harassment Incident">
                  Safety or Harassment Incident
                </option>
                <option value="Payment or Refund Problem">
                  Payment or Refund Problem
                </option>
                <option value="Late or Missing Delivery">
                  Late or Missing Delivery
                </option>
                <option value="Wrong Item or Damaged Order">
                  Wrong Item or Damaged Order
                </option>
                <option value="Vendor Delay or Handover Problem">
                  Vendor Delay or Handover Problem
                </option>
                <option value="Other Concern">Other Concern</option>
              </select>
            </FormField>

            <FormField label="Related order ID (optional)">
              <TextInput name="orderId" placeholder="e.g. QE-24021" />
            </FormField>

            <FormField label="Explain what happened">
              <TextArea
                name="description"
                placeholder="Describe the incident clearly so campus operations can intervene..."
                required
              />
            </FormField>

            <div className="mt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPanel(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Submit report</Button>
            </div>
          </form>
        </ProfileDialog>
      )}
      {panel && panel !== "issue" && (
        <InfoDialog
          panel={panel}
          close={() => setPanel(null)}
          onRunner={() => {
            dispatch({ type: "UPDATE_PROFILE", profile: { isRunner: true } });
            setPanel(null);
            setNotice(
              "Runner application submitted in this demo. Your account is now ready to switch.",
            );
          }}
        />
      )}
    </BuyerPage>
  );
}

function StatusLabel({ status }: { status: string }) {
  const labels: Record<string, string> = {
    active: "On the way",
    scheduled: "Scheduled",
    completed: "Completed",
    cancelled: "Cancelled",
  };
  return (
    <span className="shrink-0 rounded-full bg-surface-subtle px-2 py-1 text-[11px] text-text-muted">
      {labels[status] ?? status}
    </span>
  );
}
function SettingsGroup({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-card border border-border bg-surface">
      <div className="px-5 pb-3 pt-5">
        <h2 className="font-semibold text-text">{title}</h2>
        {subtitle && (
          <p className="mt-0.5 text-xs text-text-muted">{subtitle}</p>
        )}
      </div>
      <div className="divide-y divide-border border-t border-border">
        {children}
      </div>
    </section>
  );
}
function SettingsRow({
  icon,
  title,
  description,
  onClick,
  pressed,
  iconContainerClassName,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  pressed?: boolean;
  iconContainerClassName?: string;
}) {
  return (
    <button
      className="flex min-h-17 w-full items-center gap-3 px-5 py-3 text-left hover:bg-surface-subtle"
      onClick={onClick}
      aria-pressed={pressed}
    >
      <span
        className={
          iconContainerClassName ??
          "grid size-10 shrink-0 place-items-center rounded-xl bg-surface-brand-soft text-action"
        }
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="mt-0.5 block truncate text-xs text-text-muted">
          {description}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-text-muted" />
    </button>
  );
}

function SettingsLink({
  icon,
  title,
  description,
  href,
  iconContainerClassName,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  href: string;
  iconContainerClassName?: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-17 w-full items-center gap-3 px-5 py-3 text-left hover:bg-surface-subtle"
    >
      <span
        className={
          iconContainerClassName ??
          "grid size-10 shrink-0 place-items-center rounded-xl bg-surface-brand-soft text-action"
        }
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="mt-0.5 block text-xs text-text-muted sm:truncate">
          {description}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-text-muted" />
    </Link>
  );
}
function DialogActions({ close, label }: { close: () => void; label: string }) {
  return (
    <div className="mt-2 flex justify-end gap-2">
      <Button type="button" variant="secondary" onClick={close}>
        Cancel
      </Button>
      <Button>{label}</Button>
    </div>
  );
}
function ProfileDialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "true");
      }
    }
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={close}
      onClose={close}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-text shadow-card backdrop:bg-text/30"
    >
      <section className="p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 id={id} className="text-lg font-semibold">
            {title}
          </h2>
          <button
            className="rounded-lg p-2 text-text-muted hover:bg-surface-subtle"
            onClick={close}
            aria-label="Close dialog"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function InfoDialog({
  panel,
  close,
  onRunner,
}: {
  panel: Exclude<Panel, "issue">;
  close: () => void;
  onRunner: () => void;
}) {
  const copy: Record<
    Exclude<Panel, "issue">,
    { title: string; body: string }
  > = {
    payment: {
      title: "Payment preferences",
      body: "Payment methods will be securely managed here when payment integration is enabled.",
    },
    privacy: {
      title: "Privacy & security",
      body: "Password, connected-account and data controls will be available here.",
    },
    account: {
      title: "Account details",
      body: "Your verified customer account details are managed by QuickErrand.",
    },
    help: {
      title: "Help centre",
      body: "Browse answers about orders, payments, deliveries and account help.",
    },
    support: {
      title: "Contact support",
      body: "A support conversation can be started from Messages. Our team will respond there.",
    },
    safety: {
      title: "Safety & reporting",
      body: "For an unsafe experience or issue, contact support with the related order details.",
    },
    feedback: {
      title: "Share feedback",
      body: "Thank you for helping make QuickErrand better. Feedback is recorded for the product team.",
    },
    runner: {
      title: "Become a Runner",
      body: "Start your application to complete approved errands around campus. Verification is required before you can accept jobs.",
    },
  };
  const item = copy[panel];
  return (
    <ProfileDialog title={item.title} close={close}>
      <p className="text-sm leading-6 text-text-muted">{item.body}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={close}>
          Close
        </Button>
        {panel === "runner" && (
          <Button onClick={onRunner}>Start application</Button>
        )}
        {panel === "support" && (
          <ButtonLink href={routes.messages}>Open messages</ButtonLink>
        )}
      </div>
    </ProfileDialog>
  );
}
