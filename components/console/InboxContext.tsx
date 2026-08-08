"use client";

import { CHANNEL_LABEL, type Conversation } from "@/lib/seed/conversations";

export function InboxContext({ conversation }: { conversation: Conversation }) {
  return (
    <aside className="shrink-0 border-t border-line xl:h-full xl:w-72 xl:overflow-y-auto xl:border-l xl:border-t-0">
      <ContextBlock title="Customer">
        <Row k="name" v={conversation.customer.name} />
        <Row k="reached us on" v={CHANNEL_LABEL[conversation.channel]} />
        <Row k="contact" v={conversation.customer.handle} />
        <Row k="plan" v={conversation.customer.tier} />
        <Row k="spent so far" v={`$${conversation.customer.ltv.toFixed(2)}`} />
      </ContextBlock>

      <ContextBlock title="Orders">
        {conversation.context.orders.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-muted-dim">No orders yet</p>
        ) : (
          conversation.context.orders.map((o) => (
            <Row key={o.id} k={o.id} v={`${o.status} · ${o.total}`} />
          ))
        )}
      </ContextBlock>

      <ContextBlock title="Subscription">
        {conversation.context.subscription ? (
          <>
            <Row k="plan" v={conversation.context.subscription.plan} />
            <Row k="status" v={conversation.context.subscription.status} />
            <Row k="renews" v={conversation.context.subscription.renews} />
          </>
        ) : (
          <p className="px-4 py-3 text-[13px] text-muted-dim">Not subscribed</p>
        )}
      </ContextBlock>

      <ContextBlock title="Refunds">
        {conversation.context.refunds.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-muted-dim">Nothing outstanding</p>
        ) : (
          conversation.context.refunds.map((r) => (
            <Row key={r.id} k={r.id} v={`${r.status} · ${r.amount}`} />
          ))
        )}
      </ContextBlock>
    </aside>
  );
}

function ContextBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-line">
      <h2 className="label-mono px-4 py-2.5">{title}</h2>
      <div className="divide-y divide-line-soft border-t border-line-soft">{children}</div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-4 py-2.5">
      <span className="label-mono shrink-0">{k}</span>
      <span className="truncate text-right text-[13px] text-paper">{v}</span>
    </div>
  );
}
