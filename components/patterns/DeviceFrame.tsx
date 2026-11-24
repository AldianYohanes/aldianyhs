import type { ReactNode } from "react";

/** A plain CSS laptop or phone frame. The screenshot inside is a real capture of the app. */
export default function DeviceFrame({ kind = "laptop", children }: { kind?: "laptop" | "phone"; children: ReactNode }) {
  return (
    <div className={`device ${kind}`}>
      <div className="device-screen">{children}</div>
      {kind === "laptop" && <div className="device-base" aria-hidden="true" />}
    </div>
  );
}
