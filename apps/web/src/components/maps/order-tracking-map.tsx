'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Coordinates, RoutePreviewData } from '../../lib/location/types';
import {
  searchLandmarks,
  buildRoutePreview,
  SAMARU_CAMPUS_BOUNDS,
  KONGO_CAMPUS_BOUNDS,
} from '../../lib/location/abu-landmarks';
import { InteractiveCampusMap } from './interactive-campus-map';
import {
  Bike,
  Phone,
  MessageSquare,
  Navigation,
  Play,
  Pause,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export interface OrderTrackingMapProps {
  orderId: string;
  service: string;
  status: string;
  deliveryAddress?: string;
  vendorName?: string;
  runner?: {
    name: string;
    verified?: boolean;
    phone?: string;
    eta?: string;
    status?: string;
    conversationId?: string;
  } | null;
  className?: string;
}

export function OrderTrackingMap({
  orderId,
  service,
  status,
  deliveryAddress,
  vendorName,
  runner,
  className = '',
}: OrderTrackingMapProps) {
  // Resolve origin and destination coordinates
  const originLandmark = useMemo(() => {
    if (vendorName) {
      const match = searchLandmarks(vendorName)[0];
      if (match) return match;
    }
    // Default pickup landmark: Samaru Market / Sub Annex or Main Gate
    return searchLandmarks('samaru market')[0] || searchLandmarks('main gate')[0];
  }, [vendorName]);

  const destinationLandmark = useMemo(() => {
    if (deliveryAddress) {
      const match = searchLandmarks(deliveryAddress)[0];
      if (match) return match;
    }
    // Default dropoff landmark: Suleiman Hall
    return searchLandmarks('suleiman hall')[0];
  }, [deliveryAddress]);

  const routePreview: RoutePreviewData = useMemo(() => {
    return buildRoutePreview(
      originLandmark.coordinates,
      destinationLandmark.coordinates,
      originLandmark.name,
      destinationLandmark.name
    );
  }, [originLandmark, destinationLandmark]);

  // Simulated Runner Movement State
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0.45); // 0 to 1

  // Compute interpolated runner coordinate based on simulation progress
  const runnerCoordinates: Coordinates = useMemo(() => {
    const poly = routePreview.polyline;
    if (!poly || poly.length < 2) return originLandmark.coordinates;

    const segmentCount = poly.length - 1;
    const progress = Math.min(1, Math.max(0, simulationProgress));
    const scaledIndex = progress * segmentCount;
    const currIndex = Math.min(Math.floor(scaledIndex), segmentCount - 1);
    const segmentT = scaledIndex - currIndex;

    const p1 = poly[currIndex];
    const p2 = poly[currIndex + 1];

    return {
      lat: Number((p1.lat + (p2.lat - p1.lat) * segmentT).toFixed(5)),
      lng: Number((p1.lng + (p2.lng - p1.lng) * segmentT).toFixed(5)),
    };
  }, [routePreview, simulationProgress, originLandmark]);

  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setSimulationProgress((prev) => {
        if (prev >= 1) {
          setIsSimulating(false);
          return 1;
        }
        return Number((prev + 0.05).toFixed(2));
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [isSimulating]);

  const isCompleted = status === 'completed';
  const hasRunner = Boolean(runner);

  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden ${className}`}
      data-testid="order-tracking-map"
    >
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
            <Navigation className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Live Delivery Route & Map</h3>
            <p className="text-xs text-slate-500">
              {originLandmark.name} → {destinationLandmark.name}
            </p>
          </div>
        </div>

        {/* Simulation Notice Badge */}
        <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-800">
          Simulated tracking preview
        </span>
      </div>

      {/* Interactive Map Canvas */}
      <InteractiveCampusMap
        zone={originLandmark.zone}
        pickupCoords={originLandmark.coordinates}
        dropoffCoords={destinationLandmark.coordinates}
        activeRunnerCoords={hasRunner && !isCompleted ? runnerCoordinates : null}
        route={routePreview.polyline}
        routeInfo={routePreview}
        interactiveMode="none"
        heightClass="h-[300px] sm:h-[340px]"
      />

      {/* Runner Info & Simulation Controls */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 space-y-3">
        {hasRunner ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-sm">
                <Bike className="w-5 h-5" />
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-semibold text-slate-800">{runner?.name}</h4>
                  {runner?.verified && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-700 font-medium bg-emerald-50 px-1.5 py-0.5 rounded">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {runner?.status || 'In transit to dropoff'} · ETA ~
                  {Math.max(
                    2,
                    Math.round(routePreview.estimatedMinutes * (1 - simulationProgress))
                  )}{' '}
                  mins
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={runner?.phone ? `tel:${runner.phone}` : 'tel:0800000000'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-xs"
              >
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>Call</span>
              </a>
              <a
                href={`/messages?conversation=${runner?.conversationId || 'conversation-runner'}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Message</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Matching with nearest verified campus runner...</span>
          </div>
        )}

        {/* Simulation Controls for Frontend Testing */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/60 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 font-medium text-[11px] text-slate-500">
            <span>Simulate runner progress:</span>
            <span className="font-semibold text-slate-700">
              {Math.round(simulationProgress * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsSimulating(!isSimulating)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors"
            >
              {isSimulating ? (
                <>
                  <Pause className="w-3 h-3 text-amber-600" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-emerald-600" /> Play demo
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSimulating(false);
                setSimulationProgress(0);
              }}
              title="Reset progress"
              className="p-1 rounded-md text-xs font-medium bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
