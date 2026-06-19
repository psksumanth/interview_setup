"use client";

import { Tldraw } from "@tldraw/tldraw";
import "@tldraw/tldraw/tldraw.css";

export default function Whiteboard() {
  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <Tldraw />
    </div>
  );
}
