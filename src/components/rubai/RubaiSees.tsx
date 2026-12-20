"use client";

import { useEffect } from "react";
import { type RubaiItem, setRubaiItem } from "@/lib/rubai";

export default function RubaiSees({ item }: { item: RubaiItem }) {
  useEffect(() => {
    setRubaiItem(item);
    return () => setRubaiItem(null);
  }, [item]);
  return null;
}
