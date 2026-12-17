"use client";

import { Maximize } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const IDLE_MS = 3000;

export function FullscreenButton() {
  const [visible, setVisible] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function wake() {
      setVisible(true);
      document.body.style.cursor = "";
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setVisible(false);
        document.body.style.cursor = "none";
      }, IDLE_MS);
    }
    window.addEventListener("mousemove", wake);
    window.addEventListener("keydown", wake);
    timer.current = setTimeout(() => setVisible(false), IDLE_MS);
    return () => {
      window.removeEventListener("mousemove", wake);
      window.removeEventListener("keydown", wake);
      clearTimeout(timer.current);
      document.body.style.cursor = "";
    };
  }, []);

  function toggle() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen();
  }

  return (
    <Button
      variant="secondary"
      className={`fixed top-4 right-4 z-10 h-11 transition-opacity duration-300 ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
      onClick={toggle}
      tabIndex={visible ? 0 : -1}
    >
      <Maximize aria-hidden />
      Full screen
    </Button>
  );
}
