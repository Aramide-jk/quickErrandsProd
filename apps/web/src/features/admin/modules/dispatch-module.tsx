"use client";

import React, { useState } from "react";
import {
  SendHorizontal,
  Bike,
  Clock,
  AlertTriangle,
  RotateCcw,
  CheckCircle,
  Sliders,
  Users,
  Compass,
  ArrowRight,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useAdmin } from "../admin-context";
import { AdminStatsCard } from "../components/admin-stats-card";
import { AdminStatusBadge } from "../components/admin-status-badge";
import { AdminModal } from "../components/admin-modal";
import { formatNaira } from "@/lib/buyer/format";
import type { DispatchJob, Runner } from "../types";

export function DispatchModule() {
  const {
    dispatchJobs,
    runners,
    orders,
    reassignOrderRunner,
    notify,
    addAuditLog,
    selectedCampus,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<"queue" | "runners" | "settings">("queue");
  const [selectedJob, setSelectedJob] = useState<DispatchJob | null>(null);
  const [matchingModalOpen, setMatchingModalOpen] = useState(false);

  // Dispatch Settings state
  const [settings, setSettings] = useState({
    matchingRadiusMeters: 600,
    offerTimeoutSeconds: 45,
    maxConcurrentJobsPerRunner: 2,
    retryAttempts: 3,
    delayAlertThresholdMinutes: 15,
  });

  const onlineRunners = runners.filter((r) => r.isOnline && r.status === "verified");
  const availableRunners = onlineRunners.filter((r) => !r.isBusy);
  const busyRunners = onlineRunners.filter((r) => r.isBusy);
  const offlineRunners = runners.filter((r) => !r.isOnline && r.status === "verified");

  const unassignedJobs = dispatchJobs.filter((j) => j.matchingStatus !== "assigned");
  const delayedJobs = dispatchJobs.filter((j) => j.delayMinutes > 10);

  const handleRetryMatching = (job: DispatchJob) => {
    notify(`Triggered automatic runner matching retry for ${job.orderId}.`);
    addAuditLog({
      actorName: "Super Admin",
      actorRole: "Dispatch Controller",
      action: "Initiated dispatch matching retry",
      targetRecord: job.orderId,
      targetType: "Dispatch Job",
      reason: "Prior offer window expired without acceptance",
      outcome: "success",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text sm:text-2xl tracking-tight">
            Dispatch Centre & Fleet Coordination
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Runner assignment engine, dispatch queues, delay escalations, and matching rule parameters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("settings")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-text hover:bg-surface-subtle"
          >
            <Sliders className="size-3.5" />
            Dispatch Settings
          </button>
        </div>
      </div>

      {/* Fleet & Queue Metrics Grid */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatsCard
          label="Available Runners"
          value={availableRunners.length}
          subtitle={`${onlineRunners.length} total online now`}
          icon={Bike}
        />
        <AdminStatsCard
          label="Active Jobs in Flight"
          value={busyRunners.length}
          subtitle="Runners with assigned errands"
          icon={Zap}
        />
        <AdminStatsCard
          label="Unassigned Queue"
          value={unassignedJobs.length}
          subtitle="Awaiting acceptance"
          icon={Clock}
          badge={unassignedJobs.length > 0 ? "Pending" : undefined}
        />
        <AdminStatsCard
          label="Delayed Pickups"
          value={delayedJobs.length}
          subtitle="Exceeded delay threshold"
          icon={AlertTriangle}
          trend={delayedJobs.length > 0 ? "down" : "neutral"}
          change={delayedJobs.length > 0 ? `${delayedJobs.length} flagged` : "Optimal"}
        />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {[
          { id: "queue", label: `Dispatch Queue (${dispatchJobs.length})` },
          { id: "runners", label: `Fleet Status (${onlineRunners.length} Online)` },
          { id: "settings", label: "Matching & Policy Rules" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? "border-action text-action font-semibold"
                : "border-transparent text-text-muted hover:text-text"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Dispatch Queue */}
      {activeTab === "queue" && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-subtle text-text-muted font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3.5">Job Ref / Order</th>
                    <th className="px-4 py-3.5">Service</th>
                    <th className="px-4 py-3.5">Corridor Route</th>
                    <th className="px-4 py-3.5">Assignment Mode</th>
                    <th className="px-4 py-3.5">Assigned Runner</th>
                    <th className="px-4 py-3.5">Runner Earnings</th>
                    <th className="px-4 py-3.5">Status / Delay</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {dispatchJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-surface-subtle/60 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-text">
                        <div>{job.orderId}</div>
                        <div className="text-[11px] font-normal text-text-muted">{job.id}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-[10px] font-semibold uppercase text-text-muted">
                          {job.service}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-text-muted">
                        <div className="truncate max-w-[170px] text-text font-medium">
                          {job.pickupLocation}
                        </div>
                        <div className="truncate max-w-[170px] text-[11px]">
                          → {job.dropoffLocation}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 capitalize text-text-muted">
                        {job.mode.replace(/_/g, " ")}
                      </td>
                      <td className="px-4 py-3.5">
                        {job.assignedRunnerName ? (
                          <div className="font-medium text-text">{job.assignedRunnerName}</div>
                        ) : (
                          <span className="text-[11px] text-text-muted italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-text">
                        {formatNaira(job.runnerEarnings)}
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminStatusBadge
                          tone={
                            job.matchingStatus === "assigned"
                              ? "success"
                              : job.matchingStatus === "delayed"
                                ? "danger"
                                : "warning"
                          }
                        >
                          {job.matchingStatus}
                        </AdminStatusBadge>
                        {job.delayMinutes > 5 && (
                          <div className="text-[10px] text-danger mt-0.5 font-medium">
                            +{job.delayMinutes}m delay
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {job.matchingStatus !== "assigned" && (
                            <button
                              onClick={() => handleRetryMatching(job)}
                              title="Retry Auto Matching"
                              className="rounded-lg border border-border p-1.5 text-text-muted hover:bg-surface-subtle hover:text-text"
                            >
                              <RotateCcw className="size-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedJob(job)}
                            className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text hover:bg-surface-subtle"
                          >
                            Inspect
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Fleet Status */}
      {activeTab === "runners" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {runners
            .filter((r) => r.status === "verified")
            .map((runner) => (
              <div
                key={runner.id}
                className="rounded-card border border-border bg-surface p-4 shadow-xs space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-text">{runner.name}</span>
                    <span className="text-text-muted capitalize">({runner.transportMethod})</span>
                  </div>
                  <AdminStatusBadge
                    tone={
                      runner.isBusy
                        ? "warning"
                        : runner.isOnline
                          ? "success"
                          : "neutral"
                    }
                  >
                    {runner.isBusy ? "Busy on job" : runner.isOnline ? "Available" : "Offline"}
                  </AdminStatusBadge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-text-muted pt-2 border-t border-border">
                  <div>
                    <span>Active Errands: </span>
                    <span className="font-semibold text-text">{runner.activeJobId || "None"}</span>
                  </div>
                  <div>
                    <span>Jobs Today: </span>
                    <span className="font-semibold text-text">{runner.completedJobs}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {runner.eligibleServices.map((s) => (
                    <span
                      key={s}
                      className="rounded bg-surface-subtle border border-border px-1.5 py-0.5 text-[10px] text-text-muted uppercase"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Tab: Settings */}
      {activeTab === "settings" && (
        <div className="max-w-2xl rounded-card border border-border bg-surface p-6 shadow-sm space-y-5 text-xs">
          <div>
            <h2 className="text-sm font-semibold text-text">Dispatch Matching Engine Parameters</h2>
            <p className="mt-1 text-text-muted">
              Configure automated runner broadcast radius, offer timeouts, and delayed job threshold alerts.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="font-medium text-text block">
                Matching Search Radius (Meters)
              </label>
              <input
                type="number"
                value={settings.matchingRadiusMeters}
                onChange={(e) =>
                  setSettings({ ...settings, matchingRadiusMeters: Number(e.target.value) })
                }
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:border-action focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-text-muted">
                Initial radius for matching verified runners around ABU Samaru corridors.
              </p>
            </div>

            <div>
              <label className="font-medium text-text block">
                Runner Offer Acceptance Timeout (Seconds)
              </label>
              <input
                type="number"
                value={settings.offerTimeoutSeconds}
                onChange={(e) =>
                  setSettings({ ...settings, offerTimeoutSeconds: Number(e.target.value) })
                }
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:border-action focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-text-muted">
                Window allowed for a candidate runner to accept before rotating to fallback.
              </p>
            </div>

            <div>
              <label className="font-medium text-text block">
                Maximum Concurrent Active Jobs per Runner
              </label>
              <input
                type="number"
                value={settings.maxConcurrentJobsPerRunner}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    maxConcurrentJobsPerRunner: Number(e.target.value),
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:border-action focus:outline-none"
              />
            </div>

            <div>
              <label className="font-medium text-text block">
                Pickup Delay Escalation Threshold (Minutes)
              </label>
              <input
                type="number"
                value={settings.delayAlertThresholdMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    delayAlertThresholdMinutes: Number(e.target.value),
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-text focus:border-action focus:outline-none"
              />
            </div>
          </div>

          <button
            onClick={() => notify("Dispatch engine policy parameters saved.")}
            className="rounded-lg bg-action px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-action-hover"
          >
            Save Engine Configuration
          </button>
        </div>
      )}

      {/* Inspect Job Drawer */}
      {selectedJob && (
        <AdminModal
          isOpen={Boolean(selectedJob)}
          onClose={() => setSelectedJob(null)}
          title={`Dispatch Coordination: ${selectedJob.orderId}`}
          description={`Job ID: ${selectedJob.id} · Service: ${selectedJob.service.toUpperCase()}`}
          size="md"
          footer={
            <div className="flex justify-between w-full">
              <button
                onClick={() => handleRetryMatching(selectedJob)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-subtle"
              >
                Retry Broadcast
              </button>
              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-lg bg-action px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-action-hover"
              >
                Close
              </button>
            </div>
          }
        >
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-border p-3.5 space-y-2 bg-surface-subtle">
              <div className="flex justify-between">
                <span className="text-text-muted">Matching Status:</span>
                <span className="font-semibold text-text uppercase">{selectedJob.matchingStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Runner Earnings:</span>
                <span className="font-semibold text-text">{formatNaira(selectedJob.runnerEarnings)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Assigned Runner:</span>
                <span className="font-semibold text-text">{selectedJob.assignedRunnerName || "Unassigned"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Retry Attempts:</span>
                <span className="font-semibold text-text">{selectedJob.retryCount}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-text-muted block">Pickup Address:</span>
              <p className="font-medium text-text bg-surface p-2.5 rounded-lg border border-border">
                {selectedJob.pickupLocation}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-text-muted block">Delivery Destination:</span>
              <p className="font-medium text-text bg-surface p-2.5 rounded-lg border border-border">
                {selectedJob.dropoffLocation}
              </p>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
