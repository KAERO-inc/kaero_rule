"use client";
import { useEffect, useRef } from "react";

/** チケットを POST で渡す（URLに載せないので、履歴やログに残らない） */
export function AutoPost({ action, ticket, name }: { action: string; ticket: string; name: string }) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    ref.current?.submit();
  }, []);
  return (
    <main>
      <form ref={ref} method="post" action={action}>
        <input type="hidden" name="ticket" value={ticket} />
        <p>{name}を開いています…</p>
        <noscript>
          <button type="submit" className="btn btn-primary">
            {name}を開く
          </button>
        </noscript>
      </form>
    </main>
  );
}
