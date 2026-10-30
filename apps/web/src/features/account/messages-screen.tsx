"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Search, Send, ShoppingCart } from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { BuyerPage } from "@/components/layout/buyer-page";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/form-field";
import { StatusPill } from "@/components/ui/status-pill";
import { useBuyerDemo } from "@/features/buyer-state/buyer-demo-provider";
import { formatNaira } from "@/lib/buyer/format";
import type { Conversation } from "@/lib/buyer/types";
import { routes } from "@/lib/routes";

type ChatFilter = "all" | Conversation["type"];
export function MessagesScreen() {
  const { state, dispatch, sendMessage } = useBuyerDemo();
  const requestedConversation = useSyncExternalStore(
    () => () => undefined,
    () => new URLSearchParams(window.location.search).get("conversation") ?? "",
    () => "",
  );
  const normalizedRequest =
    requestedConversation === "support"
      ? "conversation-support"
      : requestedConversation;
  const validRequest = state.conversations.some(
    (item) => item.id === normalizedRequest,
  )
    ? normalizedRequest
    : "";
  const [selectedId, setSelectedId] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ChatFilter>("all");
  const [draft, setDraft] = useState("");
  const [mobileChat, setMobileChat] = useState(false);
  const [dismissedDeepLink, setDismissedDeepLink] = useState(false);
  const [notice, setNotice] = useState("");
  const chatHeadingRef = useRef<HTMLHeadingElement>(null);
  const lastConversationTrigger = useRef<HTMLButtonElement>(null);
  const conversations = useMemo(
    () =>
      state.conversations.filter(
        (item) =>
          (filter === "all" || item.type === filter) &&
          `${item.title} ${item.subtitle}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [state.conversations, filter, query],
  );
  const active =
    state.conversations.find(
      (item) => item.id === (selectedId || validRequest),
    ) ?? conversations[0];
  const showMobileChat =
    mobileChat || (Boolean(validRequest) && !dismissedDeepLink);
  useEffect(() => {
    if (showMobileChat) chatHeadingRef.current?.focus();
  }, [showMobileChat, selectedId, validRequest]);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    sendMessage(active.id, draft.trim());
    setNotice("Message sent.");
    setDraft("");
  }
  function approve() {
    if (!active?.quote) return;
    dispatch({
      type: "APPROVE_QUOTE",
      conversationId: active.id,
      cartItem: {
        id: `quote-${active.quote.id}`,
        productId: active.quote.id,
        vendorId: active.quote.vendorId,
        vendorName: active.quote.vendorName,
        name: active.quote.itemName,
        image: active.quote.image,
        unitPriceMinor: active.quote.unitPriceMinor,
        quantity: active.quote.quantity,
        options: ["Vendor quote"],
      },
    });
    setNotice(`${active.quote.itemName} quote approved and added to cart.`);
  }
  return (
    <BuyerPage
      eyebrow="Conversations"
      title="Messages"
      description="Speak with stores, assigned runners and QuickErrand Support."
    >
      <p className="sr-only" role="status" aria-live="polite">
        {notice}
      </p>
      <div className="grid min-h-[620px] overflow-hidden rounded-card border border-border bg-surface shadow-card md:grid-cols-[340px_minmax(0,1fr)]">
        <aside
          className={`${showMobileChat ? "hidden" : "flex"} min-h-0 flex-col border-r border-border md:flex`}
        >
          <div className="border-b border-border p-4">
            <label className="relative block">
              <span className="sr-only">Search conversations</span>
              <Search
                className="absolute top-3 left-3 text-text-muted"
                size={18}
              />
              <TextInput
                className="w-full pl-10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search conversations"
              />
            </label>
            <div className="mt-3 flex gap-1 overflow-x-auto">
              {(["all", "vendor", "runner", "support"] as const).map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium ${filter === item ? "bg-surface-brand-soft text-action" : "text-text-muted hover:bg-surface-subtle"}`}
                >
                  {item[0].toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-y-auto">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                className={`flex w-full items-start gap-3 border-b border-border p-4 text-left hover:bg-surface-subtle ${active?.id === conversation.id ? "bg-surface-brand-soft" : ""}`}
                onClick={(event) => {
                  lastConversationTrigger.current = event.currentTarget;
                  setSelectedId(conversation.id);
                  setDismissedDeepLink(false);
                  setMobileChat(true);
                }}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-subtle text-sm font-semibold text-action">
                  {conversation.title[0]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">
                      {conversation.title}
                    </span>
                    {conversation.unread && (
                      <span
                        className="size-2 rounded-full bg-action"
                        aria-label="Unread"
                      />
                    )}
                  </span>
                  <span className="mt-1 block truncate text-xs text-text-muted">
                    {conversation.subtitle}
                  </span>
                </span>
              </button>
            ))}
            {!conversations.length && (
              <p className="p-8 text-center text-sm text-text-muted">
                No conversations found.
              </p>
            )}
          </div>
        </aside>
        {active ? (
          <section
            className={`${showMobileChat ? "flex" : "hidden"} min-w-0 flex-col md:flex`}
            aria-label={`Conversation with ${active.title}`}
          >
            <header className="flex items-center gap-3 border-b border-border p-4">
              <button
                className="grid size-10 place-items-center rounded-xl hover:bg-surface-subtle md:hidden"
                onClick={() => {
                  setMobileChat(false);
                  setDismissedDeepLink(true);
                  requestAnimationFrame(() =>
                    lastConversationTrigger.current?.focus(),
                  );
                }}
                aria-label="Back to conversations"
              >
                <ArrowLeft size={19} />
              </button>
              <div>
                <h2
                  ref={chatHeadingRef}
                  tabIndex={-1}
                  className="text-sm font-semibold"
                >
                  {active.title}
                </h2>
                <p className="text-xs text-text-muted">{active.subtitle}</p>
              </div>
              {active.type === "support" && (
                <StatusPill tone="success">Official support</StatusPill>
              )}
            </header>
            <div className="flex-1 space-y-4 overflow-y-auto bg-canvas p-4 sm:p-6">
              {active.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === "buyer" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm ${message.sender === "buyer" ? "bg-action text-on-action" : "border border-border bg-surface text-text"}`}
                  >
                    <p>{message.body}</p>
                    <time
                      className={`mt-1 block text-[11px] ${message.sender === "buyer" ? "text-white/80" : "text-text-muted"}`}
                    >
                      {new Date(message.sentAt).toLocaleTimeString("en-NG", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                </div>
              ))}
              {active.quote && (
                <article className="max-w-sm rounded-card border border-border bg-surface p-4 shadow-card">
                  <div className="flex gap-3">
                    <Image
                      className="size-16 rounded-xl object-cover"
                      src={active.quote.image}
                      width={64}
                      height={64}
                      alt=""
                    />
                    <div>
                      <p className="text-xs font-medium text-action">
                        Structured quote
                      </p>
                      <h3 className="mt-1 text-sm font-semibold">
                        {active.quote.itemName}
                      </h3>
                      <p className="mt-1 text-sm">
                        {formatNaira(active.quote.unitPriceMinor)} · Qty{" "}
                        {active.quote.quantity}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    {active.quote.status === "pending" ? (
                      <Button onClick={approve} className="flex-1">
                        <ShoppingCart size={16} /> Approve & add
                      </Button>
                    ) : (
                      <StatusPill tone="success">Quote approved</StatusPill>
                    )}
                    <Link className="text-sm text-action" href={routes.cart}>
                      View cart
                    </Link>
                  </div>
                </article>
              )}
            </div>
            <form
              className="flex gap-2 border-t border-border p-3"
              onSubmit={submit}
            >
              <label className="sr-only" htmlFor="message">
                Write a message
              </label>
              <TextInput
                id="message"
                className="min-w-0 flex-1"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message…"
              />
              <Button className="px-4" aria-label="Send message">
                <Send size={17} />
              </Button>
            </form>
          </section>
        ) : (
          <div className="hidden place-items-center text-sm text-text-muted md:grid">
            Choose a conversation
          </div>
        )}
      </div>
    </BuyerPage>
  );
}
